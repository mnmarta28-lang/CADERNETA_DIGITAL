import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faList, faPen, faPlus, faTableCellsLarge, faTrash, faXmark } from '@fortawesome/free-solid-svg-icons';
import Formulario from '../../components/layout/Formulario.jsx';
import Alerta from '../../components/ui/Alerta.jsx';
import Avatar from '../../components/ui/Avatar.jsx';
import Botao from '../../components/ui/Botao.jsx';
import useTitulo from '../../hooks/useTitulo.js';
import { alunos, turmas, podeGerir } from '../../services/dados.js';
import { guardarFoto, lerFoto, reduzir } from '../../services/foto.js';

const rotulo = (t) => (t ? `${t.nome} · ${t.classe} (${t.ano_letivo})` : '');
const curto = (t) => (t ? `${t.nome} · ${t.classe}` : 'Sem turma');
const data = (v) => (v ? new Date(v).toLocaleDateString('pt-PT') : '—');
const icone = 'inline-flex h-9 w-9 items-center justify-center rounded-lg text-texto-suave transition hover:scale-110 hover:bg-ouro/20 hover:text-texto';
const campo = 'rounded-xl border border-borda bg-campo px-4 py-3 text-sm focus:border-ouro focus:outline-none focus:ring-4 focus:ring-ouro/25';

export function ListaAlunos() {
  useTitulo('Alunos');
  const { state } = useLocation();
  const [linhas, setLinhas] = useState(null);
  const [lista, setLista] = useState([]);
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState('');
  const [grelha, setGrelha] = useState(true);
  const [aberto, setAberto] = useState(null);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState(state?.mensagem || '');
  const gaveta = useRef(null);
  const gerir = podeGerir();

  const ler = () => Promise.all([alunos.listar(), turmas.listar()])
    .then(([a, t]) => { setLista(t); setLinhas(a.map((x) => ({ ...x, turma: t.find((y) => String(y.id) === String(x.turma_id)) }))); })
    .catch((e) => setErro(e.message));
  useEffect(() => { ler(); }, []);

  async function desativar(a) {
    if (!window.confirm(`Desativar o aluno «${a.nome_completo}»?`)) return;
    setErro('');
    try {
      await alunos.remover(a.id);
      setSucesso('Aluno desativado com sucesso.');
      await ler();
    } catch (e) { setErro(e.message); }
  }

  const visiveis = (linhas || []).filter((a) => (!filtro || String(a.turma_id) === filtro)
    && `${a.nome_completo} ${a.numero_processo}`.toLowerCase().includes(busca.trim().toLowerCase()));
  const resumo = [['Alunos registados', linhas?.length], ['Turmas com alunos', linhas && new Set(linhas.map((a) => a.turma_id)).size], ['Raparigas', linhas?.filter((a) => a.sexo === 'Feminino').length]];

  const accoes = (a) => (
    <div className="flex justify-end gap-1">
      <button type="button" className={icone} aria-label={`Ver ${a.nome_completo}`} onClick={() => { setAberto(a); gaveta.current.showModal(); }}><FontAwesomeIcon icon={faEye} /></button>
      {gerir && <Link to={`/alunos/${a.id}`} className={icone} aria-label={`Editar ${a.nome_completo}`}><FontAwesomeIcon icon={faPen} /></Link>}
      {gerir && <button type="button" className={icone} aria-label={`Desativar ${a.nome_completo}`} onClick={() => desativar(a)}><FontAwesomeIcon icon={faTrash} /></button>}
    </div>
  );
  const abrir = (a) => (e) => { if (!e.target.closest('a,button')) { setAberto(a); gaveta.current.showModal(); } };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight">Alunos</h1>
        {gerir && <Botao to="/alunos/novo" icone={faPlus}>Novo aluno</Botao>}
      </div>
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {resumo.map(([t, n]) => (
          <div key={t} className="rounded-2xl border-l-4 border-ouro bg-superficie p-5 shadow-sm">
            <p className="text-3xl font-extrabold">{n ?? '…'}</p>
            <p className="text-sm text-texto-suave">{t}</p>
          </div>
        ))}
      </div>
      {sucesso && <Alerta tipo="sucesso" className="mb-4">{sucesso}</Alerta>}
      {erro && <Alerta className="mb-4">{erro}</Alerta>}
      <div className="mb-5 flex flex-wrap gap-3">
        <input type="search" aria-label="Pesquisar alunos" placeholder="Pesquisar por nome ou n.º de processo…" value={busca} onChange={(e) => setBusca(e.target.value)} className={`${campo} min-w-52 flex-1`} />
        <select aria-label="Filtrar por turma" value={filtro} onChange={(e) => setFiltro(e.target.value)} className={campo}>
          <option value="">Todas as turmas</option>
          {lista.map((t) => <option key={t.id} value={String(t.id)}>{rotulo(t)}</option>)}
        </select>
        <div className="flex rounded-xl border border-borda bg-superficie p-1">
          {[[true, faTableCellsLarge, 'Vista em cartões'], [false, faList, 'Vista em lista']].map(([v, i, t]) => (
            <button key={t} type="button" aria-label={t} aria-pressed={grelha === v} onClick={() => setGrelha(v)} className={`h-10 w-10 rounded-lg transition ${grelha === v ? 'bg-ouro text-grafite' : 'text-texto-suave'}`}><FontAwesomeIcon icon={i} /></button>
          ))}
        </div>
      </div>
      {!linhas ? (!erro && <p role="status">A carregar…</p>) : !visiveis.length ? (
        <p className="rounded-2xl border-2 border-dashed border-borda p-10 text-center text-texto-suave">{linhas.length ? 'Nenhum resultado.' : 'Ainda não há alunos registados.'}</p>
      ) : (
        <ul className={grelha ? 'grid gap-4 sm:grid-cols-2 xl:grid-cols-3' : 'space-y-2'}>
          {visiveis.map((a, i) => (
            <li key={a.id} onClick={abrir(a)} style={{ animationDelay: `${Math.min(i, 10) * 45}ms` }}
              className={`subir cursor-pointer rounded-2xl border border-borda bg-superficie p-4 shadow-sm transition hover:border-ouro hover:shadow-xl ${grelha ? 'flex flex-col items-center gap-2 text-center hover:-translate-y-1' : 'flex flex-wrap items-center gap-4'}`}>
              <Avatar src={lerFoto(a.numero_processo)} nome={a.nome_completo} className={grelha ? 'h-20 w-20 text-xl' : 'h-12 w-12'} />
              <div className={grelha ? '' : 'min-w-0 flex-1'}>
                <p className="font-bold">{a.nome_completo}</p>
                <p className="text-xs text-texto-suave">Processo {a.numero_processo} · {a.sexo || 'Sexo não indicado'}</p>
              </div>
              <span className="rounded-full bg-ouro/20 px-3 py-1 text-xs font-bold text-ouro-texto">{curto(a.turma)}</span>
              {accoes(a)}
            </li>
          ))}
        </ul>
      )}
      <dialog ref={gaveta} aria-label="Perfil do aluno" className="gaveta m-0 ml-auto h-full max-h-none w-[min(26rem,100vw)] overflow-y-auto border-l-4 border-ouro bg-superficie p-6 text-texto shadow-2xl">
        {aberto && (
          <>
            <div className="flex justify-end"><button type="button" className={icone} aria-label="Fechar" onClick={() => gaveta.current.close()}><FontAwesomeIcon icon={faXmark} /></button></div>
            <div className="flex flex-col items-center gap-3 text-center">
              <Avatar src={lerFoto(aberto.numero_processo)} nome={aberto.nome_completo} className="h-32 w-32 text-3xl" />
              <h2 className="text-xl font-extrabold">{aberto.nome_completo}</h2>
              <span className="rounded-full bg-ouro/20 px-3 py-1 text-xs font-bold text-ouro-texto">{curto(aberto.turma)}</span>
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
              {[['N.º de processo', aberto.numero_processo], ['Sexo', aberto.sexo || '—'], ['Data de nascimento', data(aberto.data_nascimento)], ['Turma', rotulo(aberto.turma) || '—']].map(([t, v]) => (
                <div key={t}><dt className="text-texto-suave">{t}</dt><dd className="font-semibold">{v}</dd></div>
              ))}
            </dl>
            <h3 className="mb-3 mt-8 font-bold">Ocorrências e medidas</h3>
            <ol className="ml-2 space-y-5 border-l-2 border-borda text-sm">
              {aberto.created_at && <li className="relative pl-5"><span className="absolute -left-[7px] top-1 h-3 w-3 rounded-full bg-ouro" />Aluno registado em {data(aberto.created_at)}</li>}
              <li className="relative pl-5 text-texto-suave"><span className="absolute -left-[7px] top-1 h-3 w-3 rounded-full border-2 border-ouro bg-superficie" />O histórico aparecerá aqui quando o módulo de ocorrências existir.</li>
            </ol>
          </>
        )}
      </dialog>
    </>
  );
}

export function FormAluno() {
  const [lista, setLista] = useState(null);
  useEffect(() => { turmas.listar().then(setLista).catch(() => setLista([])); }, []);
  const campos = [
    { id: 'numero_processo', label: 'N.º de processo', obrigatorio: true, maxLength: 50 },
    { id: 'nome_completo', label: 'Nome completo', obrigatorio: true, maxLength: 150 },
    { id: 'turma_id', label: 'Turma', obrigatorio: true, tipo: 'select',
      opcoes: [{ valor: '', texto: 'Seleccione a turma' }, ...(lista || []).map((t) => ({ valor: String(t.id), texto: rotulo(t) }))] },
    { id: 'data_nascimento', label: 'Data de nascimento', tipo: 'date' },
    { id: 'sexo', label: 'Sexo', tipo: 'select', opcoes: ['', 'Masculino', 'Feminino'].map((v) => ({ valor: v, texto: v || 'Seleccione' })) },
  ];
  const [original, setOriginal] = useState('');
  const [nova, setNova] = useState(null);
  const topo = (v) => {
    const foto = nova ?? (original ? lerFoto(original) : '');
    return (
      <div className="flex flex-col items-center gap-2">
        <Avatar src={foto} nome={v.nome_completo} className="h-28 w-28 text-2xl" />
        <label className="cursor-pointer rounded-lg px-3 py-1 text-sm font-semibold text-ouro-texto hover:bg-ouro/15 focus-within:ring-4 focus-within:ring-ouro/40">
          Carregar foto
          <input type="file" accept="image/*" className="sr-only" onChange={async (e) => e.target.files[0] && setNova(await reduzir(e.target.files[0]))} />
        </label>
        {foto && <button type="button" onClick={() => setNova('')} className="text-xs text-texto-suave underline">Remover foto</button>}
        <p className="text-xs text-texto-suave">A foto fica guardada apenas neste navegador.</p>
      </div>
    );
  };
  const aoGuardar = (v) => {
    const foto = nova ?? (original ? lerFoto(original) : '');
    if (original && original !== v.numero_processo.trim()) guardarFoto(original, '');
    guardarFoto(v.numero_processo.trim(), foto);
  };
  if (!lista) return <p role="status">A carregar…</p>;
  return <Formulario nome="aluno" base="/alunos" campos={campos} servico={alunos}
    topo={topo} aoGuardar={aoGuardar} aoCarregar={(d) => setOriginal(d.numero_processo)}
    aviso={lista.length ? null : 'Registe primeiro uma turma para poder associar o aluno.'} />;
}
