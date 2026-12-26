import { useEffect, useState } from 'react';
import Alerta from '../../components/ui/Alerta.jsx';
import Avatar from '../../components/ui/Avatar.jsx';
import { alunos, turmas } from '../../services/dados.js';
import { lerFoto } from '../../services/foto.js';

export function useAlunos() {
  const [estado, setEstado] = useState({ lista: null, erro: '' });
  useEffect(() => {
    Promise.all([alunos.listar(), turmas.listar()])
      .then(([a, t]) => setEstado({ erro: '', lista: a.map((x) => {
        const turma = t.find((y) => String(y.id) === String(x.turma_id));
        return { ...x, id: String(x.id), turma: turma ? `${turma.nome} · ${turma.classe}` : 'Sem turma' };
      }) }))
      .catch((e) => setEstado({ lista: null, erro: e.message }));
  }, []);
  return estado;
}

export function Envolvidos({ ids = [], lista, remover }) {
  if (!ids.length) return <p className="text-sm text-texto-suave">Nenhum aluno selecionado.</p>;
  return (
    <ul className="space-y-2">
      {ids.map((id) => {
        const a = lista.find((x) => x.id === id);
        const nome = a?.nome_completo || 'Aluno desativado ou removido';
        return (
          <li key={id} className="flex items-center gap-3 rounded-xl border border-borda p-3">
            <Avatar src={a ? lerFoto(a.numero_processo) : ''} nome={nome} className="h-10 w-10" />
            <div className="min-w-0 flex-1">
              <p className="break-words text-sm font-semibold">{nome}</p>
              {a && <p className="text-xs text-texto-suave">{a.turma} · Processo {a.numero_processo}</p>}
            </div>
            {remover && <button type="button" onClick={() => remover(id)} aria-label={`Remover ${nome}`}
              className="rounded-lg px-3 py-1 text-sm font-semibold text-red-600 hover:bg-red-500/15 dark:text-red-400">Remover</button>}
          </li>
        );
      })}
    </ul>
  );
}

export function SeletorAlunos({ ids, mudar, campo }) {
  const { lista, erro } = useAlunos();
  const [busca, setBusca] = useState('');
  if (erro) return <Alerta>{erro}</Alerta>;
  if (!lista) return <p role="status">A carregar alunos…</p>;
  const termo = busca.trim().toLowerCase();
  // os já selecionados saem dos resultados: não há como escolher o mesmo duas vezes
  const resultados = termo ? lista.filter((a) => !ids.includes(a.id)
    && `${a.nome_completo} ${a.numero_processo}`.toLowerCase().includes(termo)).slice(0, 8) : [];
  return (
    <div className="space-y-3">
      <label htmlFor="busca-aluno" className="block text-sm font-semibold">Alunos envolvidos ({ids.length})</label>
      <input id="busca-aluno" type="search" value={busca} onChange={(e) => setBusca(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
        placeholder="Pesquisar por nome ou n.º de processo" className={campo} />
      {termo && (resultados.length ? (
        <ul className="overflow-hidden rounded-xl border border-borda">
          {resultados.map((a) => (
            <li key={a.id}>
              <button type="button" onClick={() => { mudar([...ids, a.id]); setBusca(''); }}
                className="w-full px-4 py-2 text-left text-sm hover:bg-ouro/15 focus:bg-ouro/15">
                <strong>{a.nome_completo}</strong> <span className="text-texto-suave">· {a.turma} · {a.numero_processo}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : <p className="text-sm text-texto-suave">Nenhum aluno encontrado por adicionar.</p>)}
      <Envolvidos ids={ids} lista={lista} remover={(id) => mudar(ids.filter((x) => x !== id))} />
    </div>
  );
}
