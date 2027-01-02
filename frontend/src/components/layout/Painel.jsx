import { useState } from 'react';
import Avatar from '../ui/Avatar.jsx';
import { guardarFoto, lerFoto, reduzir } from '../../services/foto.js';
import { NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClipboardList, faUserGear, faClockRotateLeft, faRightFromBracket, faUserGraduate, faUsers } from '@fortawesome/free-solid-svg-icons';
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
  const [foto, setFoto] = useState(() => lerFoto(`perfil:${sessao?.utilizador.nome}`));
  if (!sessao) return <Navigate to="/login" replace />;
  const { nome, perfil } = sessao.utilizador;
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="flex flex-wrap items-center gap-4 bg-grafite p-4 lg:sticky lg:top-0 lg:h-screen lg:flex-col lg:flex-nowrap lg:items-stretch lg:p-6">
        <Logotipo claro />
        <nav className="flex flex-wrap gap-2 lg:mt-8 lg:flex-col lg:flex-nowrap">
          <NavLink to="/turmas" className={ligacao}><FontAwesomeIcon icon={faUsers} fixedWidth aria-hidden="true" />Turmas</NavLink>
          <NavLink to="/alunos" className={ligacao}><FontAwesomeIcon icon={faUserGraduate} fixedWidth aria-hidden="true" />Alunos</NavLink>
          <NavLink to="/ocorrencias" className={ligacao}><FontAwesomeIcon icon={faClipboardList} fixedWidth aria-hidden="true" />Ocorrências</NavLink>
          <NavLink to="/historico" className={ligacao}><FontAwesomeIcon icon={faClockRotateLeft} fixedWidth aria-hidden="true" />Histórico</NavLink>
          {perfil === 'coordenador' && <NavLink to="/contas" className={ligacao}><FontAwesomeIcon icon={faUserGear} fixedWidth aria-hidden="true" />Contas</NavLink>}
        </nav>
        <div className="flex w-full flex-wrap items-center gap-3 rounded-2xl bg-white/10 p-3 lg:mt-auto lg:flex-col lg:text-center">
          <label title="Mudar a foto de perfil" className="cursor-pointer rounded-full transition hover:scale-105 focus-within:ring-4 focus-within:ring-ouro/50">
            <Avatar src={foto} nome={nome} className="h-14 w-14" />
            <input type="file" accept="image/*" className="sr-only" aria-label="Carregar a minha foto"
              onChange={async (e) => {
                const ficheiro = e.target.files[0];
                if (!ficheiro) return;
                const url = await reduzir(ficheiro);
                guardarFoto(`perfil:${nome}`, url);
                setFoto(url);
              }} />
          </label>
          <div className="min-w-0 text-sm text-white">
            <p className="break-words font-semibold">{nome}</p>
            <p className="text-xs text-white/60">{PERFIS[perfil]}</p>
          </div>
          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <ThemeToggle />
            <button type="button" aria-label="Terminar sessão" title="Terminar sessão"
              onClick={() => { terminarSessao(); navigate('/login'); }}
              className="h-10 w-10 rounded-full text-white/80 transition hover:scale-110 hover:bg-white/10 hover:text-white">
              <FontAwesomeIcon icon={faRightFromBracket} />
            </button>
          </div>
        </div>
      </aside>
      <main className="relative min-w-0 px-4 py-6 sm:px-10">
        <div key={pathname} className="subir mx-auto max-w-5xl"><Outlet /></div>
      </main>
    </div>
  );
}
