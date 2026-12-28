// INTEGRAÇÃO PENDENTE: o frontend só tem os layouts.
// Quem integrar deve trocar o corpo de cada função pela chamada à API (ver api.js).
// Os endereços e os campos abaixo são uma proposta, a confirmar com o backend.
const pendente = () => { throw new Error('Falta a integração com a API: ainda não é possível guardar.'); };

// GET /ocorrencias
export const listar = async () => [];
// GET /ocorrencias/:id -> { data, descricao, aluno_ids }
export const obter = async () => ({ data: '', descricao: '', aluno_ids: [] });
// POST /ocorrencias  { data, descricao, aluno_ids }
export const registar = async () => pendente();
// PUT /ocorrencias/:id  { data, descricao, aluno_ids }
export const actualizar = async () => pendente();
// GET /ocorrencias/:id/medidas
export const listarMedidas = async () => [];
// POST /ocorrencias/:id/medidas  { aluno_id, descricao, data }
export const registarMedida = async () => pendente();
