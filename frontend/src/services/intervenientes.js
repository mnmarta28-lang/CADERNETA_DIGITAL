// INTEGRAÇÃO PENDENTE: o backend ainda não tem intervenientes. Proposta:
// GET e POST /api/ocorrencias/:id/intervenientes
// { tipo_pessoa, participacao, aluno_id | utilizador_id | nome_externo }
export const listarIntervenientes = async () => [];
// GET /api/utilizadores -> [{ id, nome }]
export const listarUtilizadores = async () => [];
export const registarInterveniente = async () => {
  throw new Error('Falta a integração com a API: ainda não é possível guardar.');
};
