import { useEffect, useRef, useState } from 'react';
import { faPen, faPlus } from '@fortawesome/free-solid-svg-icons';
import Alerta from '../../components/ui/Alerta.jsx';
import Botao from '../../components/ui/Botao.jsx';
import { podeGerir } from '../../services/dados.js';
import { listarMedidas, registarMedida } from '../../services/ocorrencias.js';

const entrada = 'w-full rounded-xl border border-borda bg-campo px-4 py-3 text-sm focus:border-ouro focus:outline-none focus:ring-4 focus:ring-ouro/25';
const formatar = (d) => !d ? '—' : new Date(`${String(d).slice(0, 10)}T12:00:00`).toLocaleDateString('pt-PT');

export default function Medidas({ ocorrencia, ocorrenciaId, lista }) {
  const inicio = String(ocorrencia.data).slice(0, 10);
  const hoje = new Date().toLocaleDateString('en-CA');
  const vazio = { aluno_id: '', descricao: '', data: hoje };
  const [medidas, setMedidas] = useState(null);
  const [valores, setValores] = useState(vazio);
  const [erros, setErros] = useState({});
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const janela = useRef(null);
  const envolvidos = (ocorrencia.aluno_ids || []).map(String);
  const nome = (id) => lista.find((a) => a.id === String(id))?.nome_completo || 'Aluno desativado ou removido';

  useEffect(() => { listarMedidas(ocorrenciaId).then(setMedidas).catch((e) => setErro(e.message)); }, [ocorrenciaId]);

  const campo = (id) => ({
    id, value: valores[id], className: entrada,
    'aria-invalid': Boolean(erros[id]), 'aria-describedby': erros[id] ? `${id}-erro` : undefined,
    onChange: (e) => setValores((v) => ({ ...v, [id]: e.target.value })),
  });
  const aviso = (id) => erros[id] && <p id={`${id}-erro`} role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{erros[id]}</p>;

  async function submeter(e) {
    e.preventDefault();
    const novos = {};
    if (!valores.aluno_id) novos.aluno_id = 'Escolha o aluno.';
    if (!valores.descricao.trim()) novos.descricao = 'Descreva a medida.';
    if (!valores.data) novos.data = 'Indique a data.';
    else if (valores.data < inicio) novos.data = 'A medida não pode ser anterior à ocorrência.';
    setErros(novos);
    setSucesso('');
    const primeiro = Object.keys(novos)[0];
    if (primeiro) return document.getElementById(primeiro)?.focus();
    setOcupado(true);
    setErro('');
    try {
      await registarMedida(ocorrenciaId, { ...valores, descricao: valores.descricao.trim() });
      setValores(vazio);
      janela.current.close();
      setSucesso('Medida registada com sucesso.');
      setMedidas(await listarMedidas(ocorrenciaId));
    } catch (x) { setErro(x.message); }
    setOcupado(false);
  }

  return (
    <section className="mt-6 border-t border-borda pt-5">
      {sucesso && <Alerta tipo="sucesso" className="mb-4">{sucesso}</Alerta>}
      <h2 className="mb-3 text-sm font-semibold text-texto-suave">Medidas aplicadas</h2>
      {!medidas ? (!erro && <p role="status">A carregar…</p>) : !medidas.length ? (
        <p className="text-sm text-texto-suave">Ainda não há medidas registadas.</p>
      ) : (
        <ul className="space-y-3">
          {medidas.map((m) => (
            <li key={m.id} className="rounded-xl border border-borda border-l-4 border-l-ouro p-4">
              <p className="text-sm font-bold">{nome(m.aluno_id)}</p>
              <p className="text-xs text-texto-suave">{formatar(m.data)}</p>
              <p className="mt-1 whitespace-pre-wrap break-words text-sm">{m.descricao}</p>
            </li>
          ))}
        </ul>
      )}
      {podeGerir() && (
        <div className="mt-6 flex flex-wrap gap-3">
          <Botao to={`/ocorrencias/${ocorrenciaId}/editar`} variante="secundario" icone={faPen}>Editar</Botao>
          {envolvidos.length > 0 && <Botao icone={faPlus} onClick={() => { setValores(vazio); setErros({}); setErro(''); setSucesso(''); janela.current.showModal(); }}>Adicionar medida</Botao>}
        </div>
      )}
      {podeGerir() && !envolvidos.length && <p className="mt-3 text-sm text-texto-suave">Para adicionar medidas, edite a ocorrência e associe um aluno.</p>}
      <dialog ref={janela} aria-labelledby="titulo-medida" className="m-auto w-[min(28rem,92vw)] rounded-2xl border border-borda border-t-4 border-t-ouro bg-superficie p-6 text-texto shadow-2xl open:animate-pop">
        <form onSubmit={submeter} noValidate className="space-y-4">
          <h3 id="titulo-medida" className="text-xl font-extrabold">Nova medida</h3>
          {erro && <Alerta>{erro}</Alerta>}
          <div>
            <label htmlFor="aluno_id" className="mb-1 block text-sm font-semibold">Aluno *</label>
            <select {...campo('aluno_id')}>
              <option value="">Seleccione o aluno</option>
              {envolvidos.map((id) => <option key={id} value={id}>{nome(id)}</option>)}
            </select>
            {aviso('aluno_id')}
          </div>
          <div>
            <label htmlFor="descricao" className="mb-1 block text-sm font-semibold">Descrição *</label>
            <textarea rows={3} {...campo('descricao')} />
            {aviso('descricao')}
          </div>
          <div>
            <label htmlFor="data" className="mb-1 block text-sm font-semibold">Data *</label>
            <input type="date" min={inicio} {...campo('data')} />
            {aviso('data')}
          </div>
          <div className="flex gap-3">
            <Botao type="submit" aCarregar={ocupado}>Guardar</Botao>
            <Botao type="button" variante="secundario" onClick={() => janela.current.close()}>Cancelar</Botao>
          </div>
        </form>
      </dialog>
    </section>
  );
}
