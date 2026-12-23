import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClipboardList, faClockRotateLeft, faListCheck, faRightToBracket, faUserPlus } from '@fortawesome/free-solid-svg-icons';
import Botao from '../../components/ui/Botao.jsx';
import Logotipo from '../../components/ui/Logotipo.jsx';
import ThemeToggle from '../../components/ui/ThemeToggle.jsx';
import useTitulo from '../../hooks/useTitulo.js';

const funcionalidades = [
  { icone: faClipboardList, titulo: 'Registe ocorrências', texto: 'Descreva o que aconteceu e associe vários alunos à mesma ocorrência.' },
  { icone: faListCheck, titulo: 'Acompanhe as medidas', texto: 'Saiba, a qualquer momento, se cada medida foi cumprida.' },
  { icone: faClockRotateLeft, titulo: 'Consulte o histórico', texto: 'Veja o percurso de cada aluno numa linha do tempo simples.' },
];

export default function Entrada() {
  useTitulo('');

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      {/* Fundo decorativo */}
      <div className="animate-float pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-ouro/25 blur-3xl" />
      <div
        className="animate-float pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-grafite/20 blur-3xl dark:bg-ouro/10"
        style={{ animationDelay: '3s' }}
      />

      <header className="relative flex items-center justify-between px-4 py-5 sm:px-10">
        <Logotipo />
        <ThemeToggle />
      </header>

      <main className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 py-10 text-center sm:px-8">
        <span className="animate-page rounded-full border border-borda bg-superficie/80 px-4 py-1.5 text-xs font-medium text-texto-suave backdrop-blur">
          Coordenação de Turno · ISPTEC
        </span>

        <h1 className="animate-page mt-6 text-4xl font-bold tracking-tight sm:text-5xl" style={{ animationDelay: '100ms' }}>
          A caderneta do coordenador,
          <span className="block text-ouro-texto">agora digital.</span>
        </h1>

        <p className="animate-page mt-5 max-w-xl text-base text-texto-suave sm:text-lg" style={{ animationDelay: '200ms' }}>
          Ocorrências, medidas e histórico dos alunos reunidos num único sítio, no computador e no telemóvel.
        </p>

        <div className="animate-page mt-9 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row" style={{ animationDelay: '300ms' }}>
          <Botao to="/login" icone={faRightToBracket} className="px-7 py-3">
            Entrar
          </Botao>
          <Botao to="/registo" variante="secundario" icone={faUserPlus} className="px-7 py-3">
            Criar conta
          </Botao>
        </div>

        <ul className="mt-16 grid w-full gap-4 text-left sm:grid-cols-3">
          {funcionalidades.map(({ icone, titulo, texto }, i) => (
            <li
              key={titulo}
              className="animate-page rounded-xl border border-borda bg-superficie p-5 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl"
              style={{ animationDelay: `${450 + i * 120}ms` }}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-ouro/20 text-ouro-texto">
                <FontAwesomeIcon icon={icone} aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-semibold">{titulo}</h2>
              <p className="mt-1 text-sm text-texto-suave">{texto}</p>
            </li>
          ))}
        </ul>
      </main>

      <footer className="relative px-4 py-6 text-center text-xs text-texto-suave">
        Dados pessoais tratados nos termos da Lei n.º 22/11 · Engenharia de Software I
      </footer>
    </div>
  );
}
