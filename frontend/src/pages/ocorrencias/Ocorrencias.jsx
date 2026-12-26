import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { faArrowLeft, faPlus } from '@fortawesome/free-solid-svg-icons';
import Alerta from '../../components/ui/Alerta.jsx';
import Botao from '../../components/ui/Botao.jsx';
import useTitulo from '../../hooks/useTitulo.js';
import { podeGerir } from '../../services/dados.js';
import { listar, obter, registar } from '../../services/ocorrencias.js';

// A data vem como AAAA-MM-DD; o meio-dia evita mudar de dia com o fuso horário
const formatar = (d) => new Date(`${String(d).slice(0, 10)}T12:00:00`).toLocaleDateString('pt-PT');
const cartao = 'rounded-2xl border border-borda bg-superficie shadow-sm';
const entrada = 'w-full rounded-xl border border-borda bg-campo px-4 py-3 text-sm focus:border-ouro focus:outline-none focus:ring-4 focus:ring-ouro/25';

export function ListaOcorrencias() {
  useTitulo('Ocorrências');
  const { state } = useLocation();
  const [linhas, setLinhas] = useState(null);
  const [busca, setBusca] = useState('');
  const [erro, setErro] = useState('');
  useEffect(() => { listar().then(setLinhas).catch((e) => setErro(e.message)); }, []);

  const visiveis = (linhas || [])
    .filter((o) => `${o.descricao} ${formatar(o.data)}`.toLowerCase().includes(busca.trim().toLowerCase()))
    .sort((a, b) => String(b.data).localeCompare(String(a.data)));

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight">Ocorrências</h1>
        {podeGerir() && <Botao to="/ocorrencias/nova" icone={faPlus}>Nova ocorrência</Botao>}
      </div>
      {state?.mensagem && <Alerta tipo="sucesso" className="mb-4">{state.mensagem}</Alerta>}
      {erro && <Alerta className="mb-4">{erro}</Alerta>}
      <input type="search" aria-label="Pesquisar ocorrências" placeholder="Pesquisar por descrição ou data…"
        value={busca} onChange={(e) => setBusca(e.target.value)} className={`${entrada} mb-5`} />
      {!linhas ? (!erro && <p role="status">A carregar…</p>) : !visiveis.length ? (
        <p className="rounded-2xl border-2 border-dashed border-borda p-10 text-center text-texto-suave">
          {linhas.length ? 'Nenhum resultado.' : 'Ainda não há ocorrências registadas.'}
        </p>
      ) : (
        <ul className="space-y-3">
          {visiveis.map((o) => (
            <li key={o.id} className="subir">
              <Link to={`/ocorrencias/${o.id}`} className={`${cartao} block border-l-4 border-l-ouro p-5 transition hover:-translate-y-0.5 hover:shadow-xl`}>
                <p className="text-xs font-bold text-ouro-texto">{formatar(o.data)}</p>
                <p className="mt-1 line-clamp-2 break-words text-sm">{o.descricao}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function FormOcorrencia() {
  useTitulo('Registar ocorrência');
  const navigate = useNavigate();
  const hoje = new Date().toLocaleDateString('en-CA');
  const [valores, setValores] = useState({ data: hoje, descricao: '' });
  const [erros, setErros] = useState({});
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);
  if (!podeGerir()) return <Navigate to="/ocorrencias" replace />;

  const mudar = (e) => setValores((v) => ({ ...v, [e.target.name]: e.target.value }));
  async function submeter(e) {
    e.preventDefault();
    const novos = {};
    if (!valores.data) novos.data = 'Indique a data da ocorrência.';
    else if (valores.data > hoje) novos.data = 'A data não pode ser posterior a hoje.';
    if (!valores.descricao.trim()) novos.descricao = 'Descreva o que aconteceu.';
    setErros(novos);
    const primeiro = Object.keys(novos)[0];
    if (primeiro) return document.getElementById(primeiro)?.focus();
    setOcupado(true);
    setErro('');
    try {
      await registar({ data: valores.data, descricao: valores.descricao.trim() });
      navigate('/ocorrencias', { state: { mensagem: 'Ocorrência registada com sucesso.' } });
    } catch (x) {
      setErro(x.message);
      setOcupado(false);
    }
  }
  const aviso = (id) => erros[id] && <p id={`${id}-erro`} role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{erros[id]}</p>;
  const acessivel = (id) => ({ id, name: id, value: valores[id], onChange: mudar, 'aria-invalid': Boolean(erros[id]), 'aria-describedby': erros[id] ? `${id}-erro` : undefined });

  return (
    <form onSubmit={submeter} noValidate className={`${cartao} mx-auto max-w-2xl space-y-5 border-t-4 border-t-ouro p-6 sm:p-8`}>
      <h1 className="text-2xl font-extrabold">Registar ocorrência</h1>
      {erro && <Alerta>{erro}</Alerta>}
      <div>
        <label htmlFor="data" className="mb-1 block text-sm font-semibold">Data *</label>
        <input type="date" max={hoje} className={entrada} {...acessivel('data')} />
        {aviso('data')}
      </div>
      <div>
        <label htmlFor="descricao" className="mb-1 block text-sm font-semibold">Descrição *</label>
        <textarea rows={7} placeholder="O que aconteceu, onde e quem assistiu" className={entrada} {...acessivel('descricao')} />
        {aviso('descricao')}
      </div>
      <div className="flex gap-3">
        <Botao type="submit" aCarregar={ocupado}>Guardar</Botao>
        <Botao to="/ocorrencias" variante="secundario">Cancelar</Botao>
      </div>
    </form>
  );
}

export function DetalheOcorrencia() {
  useTitulo('Detalhes da ocorrência');
  const { id } = useParams();
  const [o, setO] = useState(null);
  const [erro, setErro] = useState('');
  useEffect(() => { obter(id).then(setO).catch((e) => setErro(e.message)); }, [id]);

  return (
    <div className="mx-auto max-w-2xl">
      <Botao to="/ocorrencias" variante="secundario" icone={faArrowLeft}>Voltar</Botao>
      {erro && <Alerta className="mt-4">{erro}</Alerta>}
      {!o ? (!erro && <p role="status" className="mt-4">A carregar…</p>) : (
        <article className={`${cartao} mt-4 border-t-4 border-t-ouro p-6 sm:p-8`}>
          <h1 className="text-2xl font-extrabold">Ocorrência de {formatar(o.data)}</h1>
          <h2 className="mt-5 text-sm font-semibold text-texto-suave">Descrição</h2>
          <p className="mt-1 whitespace-pre-wrap break-words">{o.descricao}</p>
        </article>
      )}
    </div>
  );
}
