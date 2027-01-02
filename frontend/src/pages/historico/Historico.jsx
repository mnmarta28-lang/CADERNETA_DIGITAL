import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Alerta from '../../components/ui/Alerta.jsx';
import Avatar from '../../components/ui/Avatar.jsx';
import useTitulo from '../../hooks/useTitulo.js';
import { lerFoto } from '../../services/foto.js';
import { obterHistorico } from '../../services/historico.js';
import { useAlunos } from '../ocorrencias/Alunos.jsx';

const cartao = 'rounded-2xl border border-borda bg-superficie shadow-sm';
const formatar = (d) => (d ? new Date(`${String(d).slice(0, 10)}T12:00:00`).toLocaleDateString('pt-PT') : '—');
const vazio = 'rounded-2xl border-2 border-dashed border-borda p-8 text-center text-texto-suave';

function LinhaDoTempo({ alunoId }) {
  const [registos, setRegistos] = useState(null);
  const [erro, setErro] = useState('');
  useEffect(() => { obterHistorico(alunoId).then(setRegistos).catch((e) => setErro(e.message)); }, [alunoId]);

  if (erro) return <Alerta>{erro}</Alerta>;
  if (!registos) return <div role="status" aria-label="A carregar" className="esqueleto h-24 rounded-2xl bg-borda" />;
  if (!registos.length) return <p className={vazio}>Sem registos para este aluno.</p>;
  return (
    <ol className="ml-2 space-y-5 border-l-2 border-borda">
      {registos.map((o) => (
        <li key={o.id} className="subir relative pl-6">
          <span aria-hidden="true" className="absolute -left-[9px] top-5 h-4 w-4 rounded-full bg-ouro" />
          <article className={`${cartao} p-5`}>
            <p className="text-xs font-bold text-ouro-texto">{formatar(o.data_ocorrencia)}</p>
            <p className="mt-1 whitespace-pre-wrap break-words text-sm">{o.descricao}</p>
            <Link to={`/ocorrencias/${o.id}`} className="mt-2 inline-block text-sm font-semibold text-ouro-texto hover:underline">Ver ocorrência</Link>
            <h3 className="mb-2 mt-4 text-sm font-semibold text-texto-suave">Medidas</h3>
            {o.medidas?.length ? (
              <ul className="space-y-2">
                {o.medidas.map((m) => (
                  <li key={m.id} className="rounded-xl border border-borda border-l-4 border-l-ouro p-3 text-sm">
                    <span className="block text-xs text-texto-suave">{formatar(m.data_aplicacao)}</span>
                    {m.descricao}
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-texto-suave">Sem medidas registadas.</p>}
          </article>
        </li>
      ))}
    </ol>
  );
}

export default function Historico() {
  useTitulo('Histórico do aluno');
  const { lista, erro } = useAlunos();
  const [params, setParams] = useSearchParams();
  const [busca, setBusca] = useState('');
  const aluno = lista?.find((a) => a.id === params.get('aluno'));
  const termo = busca.trim().toLowerCase();
  const resultados = termo && lista
    ? lista.filter((a) => `${a.nome_completo} ${a.numero_processo}`.toLowerCase().includes(termo)).slice(0, 8) : [];

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <h1 className="text-3xl font-extrabold tracking-tight">Histórico do aluno</h1>
      {erro && <Alerta>{erro}</Alerta>}
      {!lista ? (!erro && <p role="status">A carregar alunos…</p>) : (
        <>
          <input type="search" aria-label="Pesquisar aluno" placeholder="Pesquisar por nome ou n.º de processo…"
            value={busca} onChange={(e) => setBusca(e.target.value)}
            className="w-full rounded-xl border border-borda bg-campo px-4 py-3 text-sm focus:border-ouro focus:outline-none focus:ring-4 focus:ring-ouro/25" />
          {termo && (resultados.length ? (
            <ul className={`${cartao} overflow-hidden`}>
              {resultados.map((a) => (
                <li key={a.id}>
                  <button type="button" onClick={() => { setParams({ aluno: a.id }); setBusca(''); }}
                    className="w-full px-4 py-3 text-left text-sm hover:bg-ouro/15 focus:bg-ouro/15">
                    <strong>{a.nome_completo}</strong> <span className="text-texto-suave">· {a.turma} · {a.numero_processo}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-texto-suave">Nenhum aluno encontrado.</p>)}
          {!aluno ? <p className={vazio}>Pesquise e escolha um aluno para ver o seu percurso.</p> : (
            <>
              <section className={`${cartao} flex flex-wrap items-center gap-5 border-t-4 border-t-ouro p-6`}>
                <Avatar src={lerFoto(aluno.numero_processo)} nome={aluno.nome_completo} className="h-20 w-20 text-xl" />
                <div className="min-w-0">
                  <h2 className="break-words text-xl font-extrabold">{aluno.nome_completo}</h2>
                  <p className="text-sm text-texto-suave">{aluno.turma} · Processo {aluno.numero_processo}</p>
                  <p className="text-sm text-texto-suave">{aluno.sexo || 'Sexo não indicado'} · Nascimento: {aluno.data_nascimento ? new Date(aluno.data_nascimento).toLocaleDateString('pt-PT') : '—'}</p>
                </div>
              </section>
              <LinhaDoTempo key={aluno.id} alunoId={aluno.id} />
            </>
          )}
        </>
      )}
    </div>
  );
}
