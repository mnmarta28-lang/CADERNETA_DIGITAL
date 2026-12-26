import { api } from './api.js';
import { lerSessao } from './auth.js';

// Simulado até existir o backend. Depois: VITE_MOCK_OCORRENCIAS=false no .env
const MOCK = import.meta.env.VITE_MOCK_OCORRENCIAS !== 'false';
const CHAVE = 'caderneta-ocorrencias';
const ler = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || []; } catch { return []; } };
const pedir = async (path, opcoes = {}) => (await api(path, { ...opcoes, token: lerSessao()?.token })).data;

export const listar = async () => (MOCK ? ler() : pedir('/ocorrencias'));

export async function obter(id) {
  if (!MOCK) return pedir(`/ocorrencias/${id}`);
  const o = ler().find((x) => String(x.id) === id);
  if (!o) throw new Error('Ocorrência não encontrada.');
  return o;
}

export async function registar(dados) {
  if (!MOCK) return pedir('/ocorrencias', { method: 'POST', body: dados });
  const nova = { ...dados, id: String(Date.now()) };
  try { localStorage.setItem(CHAVE, JSON.stringify([nova, ...ler()])); }
  catch { throw new Error('Não foi possível guardar a ocorrência neste navegador.'); }
  return nova;
}

export async function actualizar(id, dados) {
  if (!MOCK) return pedir(`/ocorrencias/${id}`, { method: 'PUT', body: dados });
  const lista = ler().map((o) => (String(o.id) === id ? { ...o, ...dados } : o));
  try { localStorage.setItem(CHAVE, JSON.stringify(lista)); }
  catch { throw new Error('Não foi possível guardar as alterações neste navegador.'); }
  return lista.find((o) => String(o.id) === id);
}

// Medidas (contrato proposto ao backend: GET e POST /ocorrencias/:id/medidas)
const CHAVE_MEDIDAS = 'caderneta-medidas';
const lerMedidas = () => { try { return JSON.parse(localStorage.getItem(CHAVE_MEDIDAS)) || []; } catch { return []; } };

export const listarMedidas = async (id) => (MOCK
  ? lerMedidas().filter((m) => m.ocorrencia_id === id)
  : pedir(`/ocorrencias/${id}/medidas`));

export async function registarMedida(id, dados) {
  if (!MOCK) return pedir(`/ocorrencias/${id}/medidas`, { method: 'POST', body: dados });
  const nova = { ...dados, id: String(Date.now()), ocorrencia_id: id };
  try { localStorage.setItem(CHAVE_MEDIDAS, JSON.stringify([...lerMedidas(), nova])); }
  catch { throw new Error('Não foi possível guardar a medida neste navegador.'); }
  return nova;
}
