import { useEffect, useRef, useState } from 'react';
import { faUserPlus } from '@fortawesome/free-solid-svg-icons';
import Alerta from '../../components/ui/Alerta.jsx';
import Botao from '../../components/ui/Botao.jsx';
import { podeGerir } from '../../services/dados.js';
import { listarIntervenientes, listarUtilizadores, registarInterveniente } from '../../services/intervenientes.js';

const entrada = 'w-full rounded-xl border border-borda bg-campo px-4 py-3 text-sm focus:border-ouro focus:outline-none focus:ring-4 focus:ring-ouro/25';
const TIPOS = { aluno: 'Aluno', utilizador: 'Utilizador', externo: 'Pessoa externa' };
const PARTICIPACOES = { testemunha: 'Testemunha', participante: 'Participante', vitima: 'Vítima', outro: 'Outro' };
const vazio = { tipo_pessoa: 'aluno', participacao: '', pessoa: null, nome_externo: '' };

export default function Intervenientes({ ocorrenciaId, lista }) {
  const janela = useRef(null);
  const [itens, setItens] = useState(null);
  const [utilizadores, setUtilizadores] = useState([]);
  const [v, setV] = useState(vazio);
  const [busca, setBusca] = useState('');
  const [erros, setErros] = useState({});
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  useEffect(() => {
    listarIntervenientes(ocorrenciaId).then(setItens).catch((e) => setErro(e.message));
    listarUtilizadores().then(setUtilizadores).catch((e) => setErro(e.message));
  }, [ocorrenciaId]);

  const pessoas = v.tipo_pessoa === 'aluno' ? lista.map((a) => ({ id: a.id, nome: a.nome_completo })) : utilizadores;
  const termo = busca.trim().toLowerCase();
  const resultados = termo ? pessoas.filter((p) => p.nome.toLowerCase().includes(termo)).slice(0, 6) : [];
  const aviso = (c) => erros[c] && <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{erros[c]}</p>;

  async function submeter(e) {
    e.preventDefault();
    const externo = v.tipo_pessoa === 'externo';
    const novos = {};
    if (externo ? !v.nome_externo.trim() : !v.pessoa) novos.pessoa = externo ? 'Escreva o nome da pessoa.' : 'Pesquise e escolha uma pessoa.';
    if (!v.participacao) novos.participacao = 'Escolha o tipo de participação.';
    setErros(novos);
    setErro('');
    if (Object.keys(novos).length) return;
    try {
      await registarInterveniente(ocorrenciaId, {
        tipo_pessoa: v.tipo_pessoa,
        participacao: v.participacao,
        ...(externo ? { nome_externo: v.nome_externo.trim() } : { [`${v.tipo_pessoa}_id`]: v.pessoa.id }),
      });
      setItens(await listarIntervenientes(ocorrenciaId));
      setSucesso('Interveniente adicionado com sucesso.');
      janela.current.close();
    } catch (x) { setErro(x.message); }
  }

  return (
    <section className="mt-6 border-t border-borda pt-5">
      <h2 className="mb-3 text-sm font-semibold text-texto-suave">Testemunhas e intervenientes</h2>
      {sucesso && <Alerta tipo="sucesso" className="mb-4">{sucesso}</Alerta>}
      {!itens ? <p role="status">A carregar…</p> : !itens.length ? (
        <p className="text-sm text-texto-suave">Ainda não há intervenientes registados.</p>
      ) : (
        <ul className="space-y-2">
          {itens.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-borda p-3 text-sm">
              <span className="font-semibold">{i.nome}</span>
              <span className="rounded-full bg-ouro/20 px-3 py-1 text-xs font-bold text-ouro-texto">{TIPOS[i.tipo_pessoa]} · {PARTICIPACOES[i.participacao]}</span>
            </li>
          ))}
        </ul>
      )}
      {podeGerir() && (
        <div className="mt-4">
          <Botao type="button" icone={faUserPlus} onClick={() => { setV(vazio); setBusca(''); setErros({}); setErro(''); setSucesso(''); janela.current.showModal(); }}>Adicionar interveniente</Botao>
        </div>
      )}
      <dialog ref={janela} aria-labelledby="titulo-interveniente" className="m-auto w-[min(28rem,92vw)] rounded-2xl border border-borda border-t-4 border-t-ouro bg-superficie p-6 text-texto shadow-2xl open:animate-pop">
        <form onSubmit={submeter} noValidate className="space-y-4">
          <h3 id="titulo-interveniente" className="text-xl font-extrabold">Novo interveniente</h3>
          {erro && <Alerta>{erro}</Alerta>}
          <label className="block text-sm font-semibold">Tipo de pessoa *
            <select value={v.tipo_pessoa} className={`${entrada} mt-1`} onChange={(e) => { setV({ ...v, tipo_pessoa: e.target.value, pessoa: null }); setBusca(''); setErros({}); }}>
              {Object.entries(TIPOS).map(([k, t]) => <option key={k} value={k}>{t}</option>)}
            </select>
          </label>
          {v.tipo_pessoa === 'externo' ? (
            <label className="block text-sm font-semibold">Nome *
              <input value={v.nome_externo} maxLength={150} className={`${entrada} mt-1`} onChange={(e) => setV({ ...v, nome_externo: e.target.value })} />
            </label>
          ) : v.pessoa ? (
            <p className="flex items-center justify-between gap-3 rounded-xl border border-ouro p-3 text-sm font-semibold">
              {v.pessoa.nome}
              <button type="button" className="text-ouro-texto underline" onClick={() => setV({ ...v, pessoa: null })}>Trocar</button>
            </p>
          ) : (
            <div>
              <label className="block text-sm font-semibold">Pesquisar *
                <input type="search" value={busca} placeholder="Escreva o nome" className={`${entrada} mt-1`} onChange={(e) => setBusca(e.target.value)} />
              </label>
              {resultados.map((p) => (
                <button key={p.id} type="button" className="block w-full rounded-lg px-4 py-2 text-left text-sm hover:bg-ouro/15" onClick={() => { setV({ ...v, pessoa: p }); setBusca(''); }}>{p.nome}</button>
              ))}
              {termo && !resultados.length && <p className="mt-2 text-sm text-texto-suave">Ninguém encontrado.</p>}
            </div>
          )}
          {aviso('pessoa')}
          <label className="block text-sm font-semibold">Participação *
            <select value={v.participacao} className={`${entrada} mt-1`} onChange={(e) => setV({ ...v, participacao: e.target.value })}>
              <option value="">Seleccione</option>
              {Object.entries(PARTICIPACOES).map(([k, t]) => <option key={k} value={k}>{t}</option>)}
            </select>
          </label>
          {aviso('participacao')}
          <div className="flex gap-3">
            <Botao type="submit">Guardar</Botao>
            <Botao type="button" variante="secundario" onClick={() => janela.current.close()}>Cancelar</Botao>
          </div>
        </form>
      </dialog>
    </section>
  );
}
