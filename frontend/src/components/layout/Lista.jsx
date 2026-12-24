import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass, faPen, faPlus, faTrash } from '@fortawesome/free-solid-svg-icons';
import Alerta from '../ui/Alerta.jsx';
import Botao from '../ui/Botao.jsx';
import useTitulo from '../../hooks/useTitulo.js';
import { podeGerir } from '../../services/dados.js';

export default function Lista({ titulo, base, novo, colunas, carregar, remover, acao, vazio, resumo }) {
  const [busca, setBusca] = useState('');
  const [alvo, setAlvo] = useState(null);
  const dialogo = useRef(null);
  useTitulo(titulo);
  const { state } = useLocation();
  const [linhas, setLinhas] = useState(null);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState(state?.mensagem || '');
  const gerir = podeGerir();
  const ler = () => carregar().then(setLinhas).catch((e) => setErro(e.message));
  useEffect(() => { ler(); }, []);

  async function apagar(linha) {
    dialogo.current.close();
    setErro('');
    setSucesso('');
    try {
      await remover(linha.id);
      setSucesso('Operação concluída com sucesso.');
      await ler();
    } catch (e) {
      setErro(e.message);
    }
  }

  const visiveis = (linhas || []).filter((l) =>
    colunas.some(([, v]) => String(v(l) || '').toLowerCase().includes(busca.trim().toLowerCase())));
  const nomeDe = (l) => l?.nome || l?.nome_completo || '';

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">{titulo}</h1>
        {gerir && <Botao to={`${base}/novo`} icone={faPlus}>{novo}</Botao>}
      </div>
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {resumo.map(([rotulo, contar], i) => (
          <div key={rotulo} style={{ animationDelay: `${i * 90}ms` }}
            className="subir rounded-2xl border border-borda border-l-4 border-l-ouro bg-superficie p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
            <p className="text-3xl font-bold">{linhas ? contar(linhas) : '…'}</p>
            <p className="text-sm text-texto-suave">{rotulo}</p>
          </div>
        ))}
      </div>
      {sucesso && <Alerta tipo="sucesso" className="mb-4">{sucesso}</Alerta>}
      {erro && <Alerta className="mb-4">{erro}</Alerta>}
      <label className="relative mb-4 block">
        <span className="sr-only">Pesquisar em {titulo}</span>
        <FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-4 top-1/2 -translate-y-1/2 text-texto-suave" aria-hidden="true" />
        <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Pesquisar…"
          className="w-full rounded-xl border border-borda bg-campo py-3 pl-11 pr-4 text-sm transition focus:border-ouro focus:outline-none focus:ring-4 focus:ring-ouro/25" />
      </label>
      {!linhas ? (!erro && (
        <div role="status" aria-label="A carregar" className="space-y-3">
          {[0, 1, 2].map((n) => <div key={n} className="esqueleto h-14 rounded-xl bg-borda" />)}
        </div>
      )) : !visiveis.length ? (
        <p className="subir rounded-2xl border-2 border-dashed border-borda p-10 text-center text-texto-suave">
          {linhas.length ? 'Nenhum resultado para esta pesquisa.' : vazio}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-borda bg-superficie shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-borda text-texto-suave">
              <tr>
                {colunas.map(([t]) => <th key={t} className="px-4 py-3">{t}</th>)}
                {gerir && <th className="px-4 py-3"><span className="sr-only">Acções</span></th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-borda">
              {visiveis.map((l, i) => (
                <tr key={l.id} style={{ animationDelay: `${Math.min(i, 10) * 45}ms` }} className="subir transition-colors hover:bg-ouro/10">
                  {colunas.map(([t, v]) => <td key={t} className="px-4 py-3">{v(l) || '—'}</td>)}
                  {gerir && (
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <Link to={`${base}/${l.id}`} aria-label={`Editar ${nomeDe(l)}`} title="Editar"
                        className="inline-block rounded-lg p-2 text-ouro-texto transition hover:scale-125 hover:bg-ouro/20">
                        <FontAwesomeIcon icon={faPen} />
                      </Link>
                      <button type="button" aria-label={`${acao} ${nomeDe(l)}`} title={acao}
                        onClick={() => { setAlvo(l); dialogo.current.showModal(); }}
                        className="rounded-lg p-2 text-red-600 transition hover:scale-125 hover:bg-red-500/15 dark:text-red-400">
                        <FontAwesomeIcon icon={faTrash} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <dialog ref={dialogo} className="m-auto w-[min(24rem,92vw)] rounded-2xl border border-borda bg-superficie p-6 text-texto shadow-2xl open:animate-pop">
        <h2 className="text-lg font-semibold">{acao} «{nomeDe(alvo)}»?</h2>
        <p className="mt-2 text-sm text-texto-suave">Esta acção não pode ser anulada nesta aplicação.</p>
        <div className="mt-6 flex justify-end gap-3">
          <Botao variante="secundario" onClick={() => dialogo.current.close()}>Cancelar</Botao>
          <Botao onClick={() => apagar(alvo)}>{acao}</Botao>
        </div>
      </dialog>
    </>
  );
}
