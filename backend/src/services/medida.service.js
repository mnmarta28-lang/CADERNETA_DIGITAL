const ocorrenciaService = require('./ocorrencia.service');
const ocorrenciaRepository = require('../repositories/ocorrencia.repository');
const medidaRepository = require('../repositories/medida.repository');

function erro(message, status = 400) {
    return Object.assign(new Error(message), { status });
}

const service = {
    async create(ocorrenciaId, dados, utilizadorId) {
        ocorrenciaService.validarId(ocorrenciaId);

        if (!dados || !/^[1-9]\d*$/.test(String(dados.aluno_id || '')) ||
            typeof dados.descricao !== 'string' || !dados.descricao.trim() ||
            !dados.data_aplicacao || Number.isNaN(Date.parse(dados.data_aplicacao))) {
            throw erro('aluno_id, descrição e data_aplicacao são obrigatórios e devem ser válidos.');
        }

        const ocorrencia = await ocorrenciaRepository.findById(ocorrenciaId);
        if (!ocorrencia) throw erro('Ocorrência não encontrada.', 404);

        const alunoEnvolvido = ocorrencia.alunos.some(
            aluno => String(aluno.id) === String(dados.aluno_id)
        );
        if (!alunoEnvolvido) {
            throw erro('O aluno indicado não está associado a esta ocorrência.');
        }

        try {
            return await medidaRepository.create({
                ocorrencia_id: ocorrenciaId,
                aluno_id: dados.aluno_id,
                descricao: dados.descricao.trim(),
                data_aplicacao: dados.data_aplicacao,
                registado_por: utilizadorId
            });
        } catch (error) {
            if (error.code === '23503') {
                throw erro('A ocorrência ou o aluno indicado não foi encontrado.');
            }
            throw error;
        }
    },

    async findByOcorrencia(id) {
        ocorrenciaService.validarId(id);
        const ocorrencia = await ocorrenciaRepository.findById(id);
        if (!ocorrencia) throw erro('Ocorrência não encontrada.', 404);
        return medidaRepository.findByOcorrencia(id);
    }
};

module.exports = service;
