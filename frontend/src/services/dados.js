import { api } from './api.js';
import { lerSessao } from './auth.js';

const MOCK = import.meta.env.VITE_MOCK_AUTH !== 'false';
const memoria = { turmas: [], alunos: [] }; // modo simulado: apaga-se ao recarregar
let seq = 1;

async function pedir(path, method = 'GET', body) {
  if (!MOCK) return (await api(path, { method, body, token: lerSessao()?.token })).data;
  const [, tipo, id] = path.split('/');
  const lista = memoria[tipo];
  const i = lista.findIndex((x) => x.id === id);
  if (method === 'POST') lista.push({ ...body, id: String(seq++) });
  if (method === 'PUT') lista[i] = { ...body, id };
  if (method === 'DELETE') {
    if (tipo === 'turmas' && memoria.alunos.some((a) => String(a.turma_id) === id))
      throw new Error('Não é possível eliminar esta turma porque existem alunos associados.');
    lista.splice(i, 1);
  }
  return id ? lista[i] : [...lista];
}

export const recurso = (tipo) => ({
  listar: () => pedir(`/${tipo}`),
  obter: (id) => pedir(`/${tipo}/${id}`),
  guardar: (id, dados) => pedir(id ? `/${tipo}/${id}` : `/${tipo}`, id ? 'PUT' : 'POST', dados),
  remover: (id) => pedir(`/${tipo}/${id}`, 'DELETE'),
});
export const turmas = recurso('turmas');
export const alunos = recurso('alunos');
export const podeGerir = () => lerSessao()?.utilizador.perfil === 'coordenador';
