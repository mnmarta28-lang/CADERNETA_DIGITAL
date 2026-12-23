import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleCheck, faCircle, faEnvelope, faIdBadge, faLock, faUser, faUserPlus } from '@fortawesome/free-solid-svg-icons';
import AuthLayout from '../../components/layout/AuthLayout.jsx';
import Alerta from '../../components/ui/Alerta.jsx';
import Botao from '../../components/ui/Botao.jsx';
import Campo from '../../components/ui/Campo.jsx';
import useTitulo from '../../hooks/useTitulo.js';
import { criarConta } from '../../services/auth.js';

const PERFIS_REGISTO = [
  { valor: '', texto: 'Seleccione o seu perfil' },
  { valor: 'coordenador', texto: 'Coordenador de Turno' },
  { valor: 'director', texto: 'Director de Turma' },
];

const regras = [
  { id: 'tamanho', texto: 'Pelo menos 8 caracteres', ok: (p) => p.length >= 8 },
  { id: 'maiuscula', texto: 'Uma letra maiúscula', ok: (p) => /[A-Z]/.test(p) },
  { id: 'numero', texto: 'Um número', ok: (p) => /\d/.test(p) },
];

const forca = [
  { texto: '', cor: 'bg-borda' },
  { texto: 'Fraca', cor: 'bg-red-500' },
  { texto: 'Razoável', cor: 'bg-amber-500' },
  { texto: 'Forte', cor: 'bg-green-600' },
];

export default function Registo() {
  useTitulo('Criar conta');
  const navigate = useNavigate();

  const [valores, setValores] = useState({ nome: '', email: '', perfil: '', palavraPasse: '', confirmar: '', termos: false });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [aCarregar, setACarregar] = useState(false);

  const cumpridas = useMemo(() => regras.filter((r) => r.ok(valores.palavraPasse)).length, [valores.palavraPasse]);

  function alterar(e) {
    const { name, value, type, checked } = e.target;
    setValores((v) => ({ ...v, [name]: type === 'checkbox' ? checked : value }));
    if (erros[name]) setErros((er) => ({ ...er, [name]: undefined }));
  }

  function validar() {
    const e = {};
    if (valores.nome.trim().split(/\s+/).filter(Boolean).length < 2) e.nome = 'Escreva o nome completo (nome e apelido).';
    if (!valores.email.trim()) e.email = 'Indique o seu email.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valores.email)) e.email = 'O email não parece válido. Exemplo: nome@isptec.co.ao';
    if (!valores.perfil) e.perfil = 'Seleccione o perfil com que vai usar a caderneta.';
    if (cumpridas < regras.length) e.palavraPasse = 'A palavra-passe ainda não cumpre todos os requisitos indicados abaixo do campo.';
    if (!valores.confirmar) e.confirmar = 'Repita a palavra-passe para confirmar.';
    else if (valores.confirmar !== valores.palavraPasse) e.confirmar = 'As palavras-passe não coincidem. Verifique e tente de novo.';
    if (!valores.termos) e.termos = 'Para continuar, aceite o tratamento dos dados pessoais.';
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
      await criarConta({ nome: valores.nome.trim(), email: valores.email.trim(), perfil: valores.perfil, palavraPasse: valores.palavraPasse });
      navigate('/login', { state: { mensagem: 'Conta criada com sucesso. Já pode iniciar sessão.' } });
    } catch (err) {
      setErroGeral(err.message);
    } finally {
      setACarregar(false);
    }
  }

  return (
    <AuthLayout
      titulo="Criar conta"
      subtitulo="Preencha os dados abaixo. Leva menos de um minuto."
      rodape={
        <>
          Já tem conta?{' '}
          <Link to="/login" className="font-semibold text-ouro-texto underline-offset-4 hover:underline">
            Iniciar sessão
          </Link>
        </>
      }
    >
      {erroGeral && <Alerta className="mb-5">{erroGeral}</Alerta>}

      <form onSubmit={submeter} noValidate className="space-y-5">
        <Campo id="nome" name="nome" label="Nome completo" icone={faUser} autoComplete="name" placeholder="Ex.: Maria da Silva" value={valores.nome} onChange={alterar} erro={erros.nome} />
        <Campo id="email" name="email" tipo="email" label="Email" icone={faEnvelope} autoComplete="email" placeholder="nome@isptec.co.ao" value={valores.email} onChange={alterar} erro={erros.email} />
        <Campo
          id="perfil"
          name="perfil"
          tipo="select"
          label="Perfil"
          icone={faIdBadge}
          opcoes={PERFIS_REGISTO}
          value={valores.perfil}
          onChange={alterar}
          erro={erros.perfil}
          ajuda="A conta de administrador não se cria aqui."
        />

        <div>
          <Campo id="palavraPasse" name="palavraPasse" tipo="password" label="Palavra-passe" icone={faLock} autoComplete="new-password" placeholder="Crie uma palavra-passe" value={valores.palavraPasse} onChange={alterar} erro={erros.palavraPasse} />
          {valores.palavraPasse && (
            <div className="animate-pop mt-3" aria-live="polite">
              <div className="flex items-center gap-2">
                <div className="flex flex-1 gap-1.5" aria-hidden="true">
                  {[1, 2, 3].map((n) => (
                    <span key={n} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${cumpridas >= n ? forca[cumpridas].cor : 'bg-borda'}`} />
                  ))}
                </div>
                <span className="w-16 text-right text-xs text-texto-suave">{forca[cumpridas].texto}</span>
              </div>
              <ul className="mt-2 space-y-1">
                {regras.map((r) => {
                  const ok = r.ok(valores.palavraPasse);
                  return (
                    <li key={r.id} className={`flex items-center gap-2 text-xs transition-colors ${ok ? 'text-green-700 dark:text-green-400' : 'text-texto-suave'}`}>
                      <FontAwesomeIcon icon={ok ? faCircleCheck : faCircle} className={ok ? '' : 'text-[0.45rem]'} aria-hidden="true" />
                      {r.texto}
                      <span className="sr-only">{ok ? ' (cumprido)' : ' (por cumprir)'}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        <Campo id="confirmar" name="confirmar" tipo="password" label="Confirmar palavra-passe" icone={faLock} autoComplete="new-password" placeholder="Repita a palavra-passe" value={valores.confirmar} onChange={alterar} erro={erros.confirmar} />

        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-sm">
            <input
              id="termos"
              type="checkbox"
              name="termos"
              checked={valores.termos}
              onChange={alterar}
              aria-invalid={Boolean(erros.termos)}
              aria-describedby={erros.termos ? 'termos-erro' : undefined}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-borda accent-[#e9b52f]"
            />
            <span>Aceito o tratamento dos meus dados pessoais nos termos da Lei n.º 22/11 (Lei da Protecção de Dados Pessoais).</span>
          </label>
          {erros.termos && (
            <p id="termos-erro" role="alert" className="animate-pop mt-1.5 text-sm text-red-600 dark:text-red-400">
              {erros.termos}
            </p>
          )}
        </div>

        <Botao type="submit" aCarregar={aCarregar} icone={faUserPlus} className="w-full py-3">
          {aCarregar ? 'A criar conta…' : 'Criar conta'}
        </Botao>
      </form>
    </AuthLayout>
  );
}
