import { api } from './api.js';
import { lerSessao } from './auth.js';

function obterToken() {
  const sessao = lerSessao();

  if (!sessao?.token) {
    throw new Error('A sua sessão expirou. Inicie sessão novamente.');
  }

  return sessao.token;
}

async function pedido(path, opcoes = {}) {
  return api(path, {
    ...opcoes,
    token: obterToken(),
  });
}

// Converte o formato do backend para o formato utilizado pelo React.
function adaptarOcorrencia(ocorrencia) {
  return {
    ...ocorrencia,
    data: String(ocorrencia.data_ocorrencia).slice(0, 10),
    aluno_ids: (ocorrencia.alunos || []).map((aluno) => String(aluno.id)),
  };
}

// GET /api/ocorrencias
export async function listar() {
  const resposta = await pedido('/ocorrencias');

  return resposta.data.map((ocorrencia) => ({
    ...ocorrencia,
    data: String(ocorrencia.data_ocorrencia).slice(0, 10),
  }));
}

// GET /api/ocorrencias/:id
export async function obter(id) {
  const resposta = await pedido(`/ocorrencias/${id}`);

  return adaptarOcorrencia(resposta.data);
}

// POST /api/ocorrencias
export async function registar(dados) {
  const resposta = await pedido('/ocorrencias', {
    method: 'POST',
    body: {
      data_ocorrencia: dados.data,
      descricao: dados.descricao,
      alunos_ids: dados.aluno_ids || [],
    },
  });

  return resposta.data;
}

// PUT /api/ocorrencias/:id
export async function actualizar(id, dados) {
  const resposta = await pedido(`/ocorrencias/${id}`, {
    method: 'PUT',
    body: {
      data_ocorrencia: dados.data,
      descricao: dados.descricao,
      alunos_ids: dados.aluno_ids || [],
    },
  });

  return resposta.data;
}

// GET /api/ocorrencias/:id/medidas
export async function listarMedidas(ocorrenciaId) {
  const resposta = await pedido(`/ocorrencias/${ocorrenciaId}/medidas`);

  return resposta.data.map((medida) => ({
    ...medida,
    aluno_id: String(medida.aluno_id),
    data: String(medida.data_aplicacao).slice(0, 10),
  }));
}

// POST /api/ocorrencias/:id/medidas
export async function registarMedida(ocorrenciaId, dados) {
  const resposta = await pedido(`/ocorrencias/${ocorrenciaId}/medidas`, {
    method: 'POST',
    body: {
      aluno_id: dados.aluno_id,
      descricao: dados.descricao,
      data_aplicacao: dados.data,
    },
  });

  return resposta.data;
}
