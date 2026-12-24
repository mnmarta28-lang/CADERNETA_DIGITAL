import { useNavigate } from 'react-router-dom';
import { faHammer, faRightFromBracket } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Botao from '../../components/ui/Botao.jsx';
import ThemeToggle from '../../components/ui/ThemeToggle.jsx';
import useTitulo from '../../hooks/useTitulo.js';
import { PERFIS, lerSessao, terminarSessao } from '../../services/auth.js';

// Destino provisório de /admin, /dashboard e /director (só para ver o redireccionamento por perfil).
export default function EmConstrucao({ titulo }) {
  useTitulo(titulo);
  const navigate = useNavigate();
  const utilizador = lerSessao()?.utilizador;

  function sair() {
    terminarSessao();
    navigate('/login', { replace: true });
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <ThemeToggle className="absolute right-4 top-4" />
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ouro/20 text-xl text-ouro-texto">
        <FontAwesomeIcon icon={faHammer} aria-hidden="true" />
      </span>
      <h1 className="text-2xl font-semibold">{titulo}</h1>
      <p className="text-texto-suave">
        {utilizador ? `Sessão de ${utilizador.nome} · ${PERFIS[utilizador.perfil]}` : 'Sem sessão iniciada.'}
        <br />
        Esta tela está em construção.
      </p>
      <Botao variante="secundario" icone={faRightFromBracket} onClick={sair}>
        Terminar sessão
      </Botao>
    </main>
  );
}
