import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { faLock, faRightToBracket, faUser } from '@fortawesome/free-solid-svg-icons';
import AuthLayout from '../../components/layout/AuthLayout.jsx';
import Alerta from '../../components/ui/Alerta.jsx';
import Botao from '../../components/ui/Botao.jsx';
import Campo from '../../components/ui/Campo.jsx';
import useTitulo from '../../hooks/useTitulo.js';
import { iniciarSessao, rotaPorPerfil } from '../../services/auth.js';

export default function Login() {
  useTitulo('Iniciar sessão');
  const navigate = useNavigate();
  const { state } = useLocation();

  const [valores, setValores] = useState({ utilizador: '', palavraPasse: '', lembrar: false });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [tentativas, setTentativas] = useState(0);
  const [aCarregar, setACarregar] = useState(false);

  function alterar(e) {
    const { name, value, type, checked } = e.target;
    setValores((v) => ({ ...v, [name]: type === 'checkbox' ? checked : value }));
    if (erros[name]) setErros((er) => ({ ...er, [name]: undefined }));
  }

  function validar() {
    const e = {};
    if (!valores.utilizador.trim()) e.utilizador = 'Indique o seu email.';
    if (!valores.palavraPasse) e.palavraPasse = 'Indique a sua palavra-passe.';
    return e;
  }

  async function submeter(ev) {
    ev.preventDefault();
    setErroGeral('');
    const e = validar();
    setErros(e);
    const primeiro = Object.keys(e)[0];
    if (primeiro) {
      document.getElementById(primeiro)?.focus();
      return;
    }

    setACarregar(true);
    try {
      const utilizador = await iniciarSessao(valores);
      navigate(rotaPorPerfil(utilizador.perfil), { replace: true });
    } catch (err) {
      setErroGeral(err.message);
      setTentativas((t) => t + 1);
    } finally {
      setACarregar(false);
    }
  }

  return (
    <AuthLayout
      titulo="Bem-vindo de volta"
      subtitulo="Inicie sessão para aceder à sua caderneta."
      rodape={
        <>
          Ainda não tem conta?{' '}
          <Link to="/registo" className="font-semibold text-ouro-texto underline-offset-4 hover:underline">
            Criar conta
          </Link>
        </>
      }
    >
      {state?.mensagem && <Alerta tipo="sucesso" className="mb-5">{state.mensagem}</Alerta>}
      {erroGeral && (
        <Alerta key={tentativas} className="animate-shake mb-5">
          {erroGeral}
        </Alerta>
      )}

      <form onSubmit={submeter} noValidate className="space-y-5">
        <Campo
          id="utilizador"
          name="utilizador"
          label="Email"
          icone={faUser}
          autoComplete="username"
          placeholder="nome@isptec.co.ao"
          value={valores.utilizador}
          onChange={alterar}
          erro={erros.utilizador}
        />
        <Campo
          id="palavraPasse"
          name="palavraPasse"
          tipo="password"
          label="Palavra-passe"
          icone={faLock}
          autoComplete="current-password"
          placeholder="A sua palavra-passe"
          value={valores.palavraPasse}
          onChange={alterar}
          erro={erros.palavraPasse}
        />

        <label className="flex cursor-pointer items-center gap-2.5 text-sm">
          <input
            type="checkbox"
            name="lembrar"
            checked={valores.lembrar}
            onChange={alterar}
            className="h-4 w-4 rounded border-borda accent-[#e9b52f]"
          />
          Manter sessão iniciada
        </label>

        <Botao type="submit" aCarregar={aCarregar} icone={faRightToBracket} className="w-full py-3">
          {aCarregar ? 'A entrar…' : 'Entrar'}
        </Botao>
      </form>

      <p className="mt-6 text-center text-xs text-texto-suave">
        Esqueceu a palavra-passe? Contacte o administrador da escola.
      </p>
    </AuthLayout>
  );
}
