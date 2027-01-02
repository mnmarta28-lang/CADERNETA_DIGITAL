const ocorrenciaService = require('./ocorrencia.service');
const ocorrenciaRepository = require('../repositories/ocorrencia.repository');
const repository = require('../repositories/interveniente.repository');

function fail(message, status = 400) { throw Object.assign(new Error(message), { status }); }

module.exports = {
    async create(id, dados, userId) {
        ocorrenciaService.validarId(id);
        if (!dados || typeof dados.nome !== 'string' || !dados.nome.trim() || dados.nome.trim().length > 150 ||
            typeof dados.papel !== 'string' || !dados.papel.trim() || dados.papel.trim().length > 80) {
            fail('Nome e papel do interveniente são obrigatórios (máximo 150 e 80 caracteres).');
        }
        if (dados.contacto !== undefined && (typeof dados.contacto !== 'string' || dados.contacto.length > 100)) fail('Contacto inválido.');
        if (dados.observacao !== undefined && (typeof dados.observacao !== 'string' || dados.observacao.length > 1000)) fail('Observação inválida.');
        if (!await ocorrenciaRepository.findById(id)) fail('Ocorrência não encontrada.', 404);
        return repository.create(id, {
            nome: dados.nome.trim(), papel: dados.papel.trim(),
            contacto: dados.contacto?.trim() || null, observacao: dados.observacao?.trim() || null
        }, userId);
    },
    async findByOcorrencia(id) {
        ocorrenciaService.validarId(id);
        if (!await ocorrenciaRepository.findById(id)) fail('Ocorrência não encontrada.', 404);
        return repository.findByOcorrencia(id);
    }
};
