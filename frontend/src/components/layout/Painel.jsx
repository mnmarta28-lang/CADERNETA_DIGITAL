import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { faRightFromBracket } from '@fortawesome/free-solid-svg-icons';
import Botao from '../ui/Botao.jsx';
import Logotipo from '../ui/Logotipo.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { lerSessao, terminarSessao } from '../../services/auth.js';

const ligacao = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-semibold ${isActive ? 'bg-ouro text-grafite' : 'text-texto-suave hover:text-texto'}`;

export default function Painel() {
  const navigate = useNavigate();
  if (!lerSessao()) return <Navigate to="/login" replace />;
  return (
    <div className="min-h-screen">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-borda bg-superficie px-4 py-3 sm:px-8">
        <Logotipo />
        <nav className="flex gap-2">
          <NavLink to="/turmas" className={ligacao}>Turmas</NavLink>
          <NavLink to="/alunos" className={ligacao}>Alunos</NavLink>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Botao variante="secundario" icone={faRightFromBracket} onClick={() => { terminarSessao(); navigate('/login'); }}>
            Terminar sessão
          </Botao>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8"><Outlet /></main>
    </div>
  );
}
