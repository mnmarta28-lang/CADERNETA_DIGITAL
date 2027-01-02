// INTEGRAÇÃO PENDENTE: o backend ainda não gere contas. Proposta:
// GET, POST /api/utilizadores · GET, PUT, DELETE (desativar) /api/utilizadores/:id
const pendente = async () => { throw new Error('Falta a integração com a API: ainda não é possível guardar.'); };
export const contas = {
  listar: async () => [], // [{ id, nome, email, perfil, ativo }]
  obter: async () => ({}),
  guardar: pendente, // (id, dados)
  remover: pendente, // (id)
};
