import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import Alerta from '../ui/Alerta.jsx';
import Botao from '../ui/Botao.jsx';
import useTitulo from '../../hooks/useTitulo.js';
import { podeGerir } from '../../services/dados.js';

export default function Lista({ titulo, base, novo, colunas, carregar, remover, acao, vazio }) {
  useTitulo(titulo);
  const { state } = useLocation();
  const [linhas, setLinhas] = useState(null);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState(state?.mensagem || '');
  const gerir = podeGerir();
  const ler = () => carregar().then(setLinhas).catch((e) => setErro(e.message));
  useEffect(() => { ler(); }, []);

  async function apagar(linha) {
    if (!window.confirm(`${acao} «${linha.nome || linha.nome_completo}»?`)) return;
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

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{titulo}</h1>
        {gerir && <Botao to={`${base}/novo`} icone={faPlus}>{novo}</Botao>}
      </div>
      {sucesso && <Alerta tipo="sucesso" className="mb-4">{sucesso}</Alerta>}
      {erro && <Alerta className="mb-4">{erro}</Alerta>}
      {!linhas ? (!erro && <p role="status">A carregar…</p>) : !linhas.length ? (
        <p className="rounded-xl border border-dashed border-borda p-8 text-center text-texto-suave">{vazio}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-borda bg-superficie">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-borda">
              <tr>
                {colunas.map(([t]) => <th key={t} className="px-4 py-3">{t}</th>)}
                {gerir && <th className="px-4 py-3">Acções</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-borda">
              {linhas.map((l) => (
                <tr key={l.id}>
                  {colunas.map(([t, v]) => <td key={t} className="px-4 py-3">{v(l) || '—'}</td>)}
                  {gerir && (
                    <td className="flex gap-4 px-4 py-3 font-semibold">
                      <Link to={`${base}/${l.id}`} className="text-ouro-texto hover:underline">Editar</Link>
                      <button type="button" onClick={() => apagar(l)} className="text-red-600 hover:underline dark:text-red-400">{acao}</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
