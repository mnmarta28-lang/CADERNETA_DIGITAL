import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import Alerta from '../ui/Alerta.jsx';
import Botao from '../ui/Botao.jsx';
import Campo from '../ui/Campo.jsx';
import useTitulo from '../../hooks/useTitulo.js';
import { podeGerir } from '../../services/dados.js';

export default function Formulario({ nome, base, campos, servico, aviso, topo, aoCarregar, aoGuardar }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const titulo = `${id ? 'Editar' : 'Registar'} ${nome}`;
  useTitulo(titulo);
  const [valores, setValores] = useState(Object.fromEntries(campos.map((c) => [c.id, ''])));
  const [erros, setErros] = useState({});
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(Boolean(id));

  useEffect(() => {
    if (!id) return;
    servico.obter(id).then((d) => {
      aoCarregar?.(d);
      setValores(Object.fromEntries(campos.map((c) => {
        let v = d?.[c.id] ?? '';
        if (v && c.tipo === 'date') v = new Date(v).toLocaleDateString('en-CA');
        return [c.id, String(v)];
      })));
      setOcupado(false);
    }).catch((e) => setErro(e.message));
  }, [id]);

  if (!podeGerir()) return <Navigate to={base} replace />;

  async function submeter(ev) {
    ev.preventDefault();
    const novos = {};
    campos.forEach((c) => {
      if (c.obrigatorio && !valores[c.id].trim()) novos[c.id] = `Preencha o campo «${c.label}».`;
    });
    setErros(novos);
    const primeiro = Object.keys(novos)[0];
    if (primeiro) return document.getElementById(primeiro)?.focus();
    setOcupado(true);
    setErro('');
    try {
      await servico.guardar(id, valores);
      aoGuardar?.(valores);
      navigate(base, { state: { mensagem: 'Dados guardados com sucesso.' } });
    } catch (e) {
      setErro(e.message);
      setOcupado(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-borda border-t-4 border-t-ouro bg-superficie p-6 shadow-xl sm:p-8">
      <h1 className="mb-2 text-2xl font-semibold">{titulo}</h1>
      <p className="mb-6 text-sm text-texto-suave">Os campos com * são obrigatórios.</p>
      {aviso && <Alerta className="mb-4">{aviso}</Alerta>}
      {erro && <Alerta className="mb-4">{erro}</Alerta>}
      <form onSubmit={submeter} noValidate className="grid gap-5 sm:grid-cols-2">
        {topo && <div className="sm:col-span-2">{topo(valores)}</div>}
        {campos.map(({ obrigatorio, label, ...c }) => (
          <Campo key={c.id} {...c} label={obrigatorio ? `${label} *` : label} value={valores[c.id]} erro={erros[c.id]}
            onChange={(e) => setValores((v) => ({ ...v, [c.id]: e.target.value }))} />
        ))}
        <div className="flex gap-3 sm:col-span-2">
          <Botao type="submit" aCarregar={ocupado}>Guardar</Botao>
          <Botao to={base} variante="secundario">Cancelar</Botao>
        </div>
      </form>
    </div>
  );
}
