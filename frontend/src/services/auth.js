import { api } from './api.js';

// VITE_MOCK_AUTH=true (por defeito) → tudo simulado, só para ver o layout.
// Quando a API estiver pronta: VITE_MOCK_AUTH=false no .env.
const MOCK = import.meta.env.VITE_MOCK_AUTH !== 'false';
const CHAVE_SESSAO = 'caderneta-sessao';

export const PERFIS = {
  admin: 'Administrador',
  coordenador: 'Coordenador de Turno',
  director: 'Director de Turma',
};

// Redirecionamento depois do login, conforme o perfil.
export function rotaPorPerfil(perfil) {
  return '/turmas';
}

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

export function guardarSessao(sessao, lembrar) {
  const alvo = lembrar ? localStorage : sessionStorage;
  try {
    alvo.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
  } catch {
    /* ignorar */
  }
}

export function lerSessao() {
  try {
    const bruto = sessionStorage.getItem(CHAVE_SESSAO) ?? localStorage.getItem(CHAVE_SESSAO);
    return bruto ? JSON.parse(bruto) : null;
  } catch {
    return null;
  }
}

export function terminarSessao() {
  try {
    sessionStorage.removeItem(CHAVE_SESSAO);
    localStorage.removeItem(CHAVE_SESSAO);
  } catch {
    /* ignorar */
  }
}

/**
 * Contrato esperado (a combinar com o colega):
 * POST /auth/login  { utilizador, palavraPasse }  →  { token, utilizador: { nome, perfil } }
 * perfil: 'admin' | 'coordenador' | 'director'
 */
export async function iniciarSessao({ utilizador, palavraPasse, lembrar }) {
  let sessao;
  if (MOCK) {
    await esperar(900);
    if (palavraPasse === 'erro') {
      throw new Error('Credenciais inválidas. Verifique o utilizador e a palavra-passe e tente novamente.');
    }
    // Só para pré-visualizar: "admin..." → admin, "director..." → director, o resto → coordenador.
    const nome = utilizador.trim().toLowerCase();
    const perfil = nome.startsWith('admin') ? 'admin' : nome.startsWith('director') ? 'director' : 'coordenador';
    sessao = { token: 'mock', utilizador: { nome: utilizador.trim(), perfil } };
  } else {
    const { data } = await api('/auth/login', { method: 'POST', body: { email: utilizador.trim(), password: palavraPasse } });
    const perfil = data.user.perfil === 'COORDENADOR_DE_TURNO' ? 'coordenador' : 'director';
    sessao = { token: data.token, utilizador: { nome: data.user.nome, perfil } };
  }
  guardarSessao(sessao, lembrar);
  return sessao.utilizador;
}

/**
 * POST /auth/registo  { nome, email, perfil, palavraPasse }  →  201
 * perfil: 'coordenador' | 'director' (o admin já existe e não se cria aqui)
 */
export async function criarConta(dados) {
  if (MOCK) {
    await esperar(1000);
    if (dados.email.toLowerCase() === 'existe@isptec.co.ao') {
      throw new Error('Já existe uma conta com este email. Use outro email ou inicie sessão.');
    }
    return { ok: true };
  }
  return api('/auth/registo', { method: 'POST', body: dados });
}
