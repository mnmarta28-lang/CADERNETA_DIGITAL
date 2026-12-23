import { NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faRightFromBracket, faUserGraduate, faUsers } from '@fortawesome/free-solid-svg-icons';
import Logotipo from '../ui/Logotipo.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { PERFIS, lerSessao, terminarSessao } from '../../services/auth.js';

const ligacao = ({ isActive }) =>
  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition duration-300 ${
    isActive ? 'bg-ouro text-grafite shadow-lg shadow-ouro/30' : 'text-white/70 hover:translate-x-1 hover:bg-white/10 hover:text-white'}`;

export default function Painel() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const sessao = lerSessao();
  if (!sessao) return <Navigate to="/login" replace />;
  const { nome, perfil } = sessao.utilizador;
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="flex flex-wrap items-center gap-4 bg-grafite p-4 lg:sticky lg:top-0 lg:h-screen lg:flex-col lg:flex-nowrap lg:items-stretch lg:p-6">
        <Logotipo claro />
        <nav className="flex gap-2 lg:mt-8 lg:flex-col">
          <NavLink to="/turmas" className={ligacao}><FontAwesomeIcon icon={faUsers} fixedWidth aria-hidden="true" />Turmas</NavLink>
          <NavLink to="/alunos" className={ligacao}><FontAwesomeIcon icon={faUserGraduate} fixedWidth aria-hidden="true" />Alunos</NavLink>
        </nav>
        <div className="flex items-center gap-3 lg:mt-auto">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ouro font-bold uppercase text-grafite">{nome[0]}</span>
          <div className="min-w-0 text-sm text-white">
            <p className="truncate font-semibold">{nome}</p>
            <p className="text-xs text-white/60">{PERFIS[perfil]}</p>
          </div>
          <button type="button" aria-label="Terminar sessão" title="Terminar sessão"
            onClick={() => { terminarSessao(); navigate('/login'); }}
            className="rounded-lg p-2 text-white/70 transition hover:scale-110 hover:bg-white/10 hover:text-white">
            <FontAwesomeIcon icon={faRightFromBracket} />
          </button>
        </div>
      </aside>
      <main className="relative min-w-0 px-4 py-6 sm:px-10">
        <div className="flex justify-end"><ThemeToggle /></div>
        <div key={pathname} className="subir mx-auto max-w-5xl"><Outlet /></div>
      </main>
    </div>
  );
}
