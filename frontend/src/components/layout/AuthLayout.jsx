import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faClipboardList, faClockRotateLeft, faShieldHalved } from '@fortawesome/free-solid-svg-icons';
import Logotipo from '../ui/Logotipo.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';

const destaques = [
  { icone: faClipboardList, texto: 'Ocorrências e medidas sempre organizadas' },
  { icone: faClockRotateLeft, texto: 'Histórico individual de cada aluno' },
  { icone: faShieldHalved, texto: 'Acesso por perfil e dados protegidos' },
];

export default function AuthLayout({ titulo, subtitulo, children, rodape }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Painel lateral (só em ecrãs grandes) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-grafite p-12 text-white lg:flex">
        <div className="animate-float pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-ouro/25 blur-3xl" />
        <div
          className="animate-float pointer-events-none absolute -bottom-28 right-0 h-96 w-96 rounded-full bg-ouro/15 blur-3xl"
          style={{ animationDelay: '3s' }}
        />
        <div className="relative">
          <Logotipo claro />
        </div>
        <div className="relative max-w-md">
          <h2 className="text-3xl font-semibold leading-tight">O acompanhamento dos alunos, num só lugar.</h2>
          <ul className="mt-8 space-y-4">
            {destaques.map(({ icone, texto }, i) => (
              <li key={texto} className="animate-page flex items-center gap-3 text-white/85" style={{ animationDelay: `${200 + i * 120}ms` }}>
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-ouro">
                  <FontAwesomeIcon icon={icone} aria-hidden="true" />
                </span>
                {texto}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-white/60">ISPTEC · Engenharia de Software I</p>
      </aside>

      {/* Formulário */}
      <main className="relative flex min-h-screen items-center justify-center px-4 py-16 sm:px-8">
        <Link
          to="/"
          className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-md px-2 py-2 text-sm text-texto-suave transition hover:text-texto sm:left-8 sm:top-6"
        >
          <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" />
          Início
        </Link>
        <ThemeToggle className="absolute right-4 top-4 sm:right-8 sm:top-6" />

        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logotipo />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">{titulo}</h1>
          {subtitulo && <p className="mt-1.5 text-sm text-texto-suave">{subtitulo}</p>}
          <div className="mt-8">{children}</div>
          {rodape && <p className="mt-8 text-center text-sm text-texto-suave">{rodape}</p>}
        </div>
      </main>
    </div>
  );
}
