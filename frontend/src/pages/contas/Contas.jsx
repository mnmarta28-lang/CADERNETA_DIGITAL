import { useEffect, useState } from 'react';
import { Link, Outlet, useParams } from 'react-router-dom';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import Lista from '../../components/layout/Lista.jsx';
import Formulario from '../../components/layout/Formulario.jsx';
import Alerta from '../../components/ui/Alerta.jsx';
import Botao from '../../components/ui/Botao.jsx';
import { contas } from '../../services/contas.js';
import { podeGerir } from '../../services/dados.js';

const PERFIS = { COORDENADOR_DE_TURNO: 'Coordenador de Turno', DIRECTOR_DE_TURMA: 'Director de Turma' };
const estado = (c) => (c.ativo === false ? 'Desativada' : 'Activa');

export function SoCoordenador() {
  if (podeGerir()) return <Outlet />;
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <Alerta>Acesso negado. Só o Coordenador de Turno pode gerir contas.</Alerta>
      <Botao to="/turmas" variante="secundario">Voltar ao início</Botao>
    </div>
  );
}

export function ListaContas() {
  return <Lista titulo="Contas" base="/contas" novo="Nova conta" acao="Desativar" vazio="Ainda não há contas para mostrar."
    carregar={contas.listar} remover={contas.remover}
    resumo={[['Contas', (l) => l.length], ['Activas', (l) => l.filter((c) => c.ativo !== false).length], ['Coordenadores', (l) => l.filter((c) => c.perfil === 'COORDENADOR_DE_TURNO').length]]}
    colunas={[['Nome', (c) => c.nome], ['Email', (c) => c.email], ['Perfil', (c) => PERFIS[c.perfil]], ['Estado', estado],
      ['Detalhes', (c) => <Link to={`/contas/${c.id}/ver`} className="font-semibold text-ouro-texto hover:underline">Ver</Link>]]} />;
}

export function FormConta() {
  const { id } = useParams();
  const campos = [
    { id: 'nome', label: 'Nome completo', obrigatorio: true, maxLength: 150 },
    { id: 'email', label: 'Email', tipo: 'email', obrigatorio: true, maxLength: 150 },
    { id: 'perfil', label: 'Perfil', obrigatorio: true, tipo: 'select',
      opcoes: [{ valor: '', texto: 'Seleccione o perfil' }, ...Object.entries(PERFIS).map(([valor, texto]) => ({ valor, texto }))] },
    ...(id ? [] : [{ id: 'password', label: 'Palavra-passe', tipo: 'password', obrigatorio: true }]),
  ];
  return <Formulario nome="conta" base="/contas" campos={campos} servico={contas} />;
}

export function DetalheConta() {
  const { id } = useParams();
  const [c, setC] = useState(null);
  const [erro, setErro] = useState('');
  useEffect(() => { contas.obter(id).then(setC).catch((e) => setErro(e.message)); }, [id]);
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <Botao to="/contas" variante="secundario" icone={faArrowLeft}>Voltar</Botao>
      {erro && <Alerta>{erro}</Alerta>}
      {!c ? (!erro && <p role="status">A carregar…</p>) : (
        <dl className="grid gap-4 rounded-2xl border border-borda border-t-4 border-t-ouro bg-superficie p-6 shadow-sm">
          {[['Nome', c.nome], ['Email', c.email], ['Perfil', PERFIS[c.perfil]], ['Estado', c.id ? estado(c) : '']].map(([t, v]) => (
            <div key={t}><dt className="text-sm text-texto-suave">{t}</dt><dd className="font-semibold">{v || '—'}</dd></div>
          ))}
        </dl>
      )}
    </div>
  );
}
