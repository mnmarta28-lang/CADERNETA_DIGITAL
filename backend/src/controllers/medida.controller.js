const medidaService = require('../services/medida.service');

const controller = {
    async create(req, res) {
        try {
            const data = await medidaService.create(req.params.id, req.body, req.user.id);
            return res.status(201).json({
                status: 'success',
                message: 'Medida registada com sucesso.',
                data
            });
        } catch (error) {
            const status = error.status || (error.code === '23503' ? 400 : 500);
            return res.status(status).json({
                status: 'error',
                message: error.status ? error.message :
                    error.code === '23503'
                        ? 'A ocorrência ou o aluno indicado não existe.'
                        : 'Erro interno ao registar a medida.'
            });
        }
    },

    async findByOcorrencia(req, res) {
        try {
            const data = await medidaService.findByOcorrencia(req.params.id);
            return res.status(200).json({ status: 'success', data });
        } catch (error) {
            return res.status(error.status || 500).json({
                status: 'error',
                message: error.message || 'Erro interno ao consultar medidas.'
            });
        }
    }
};

module.exports = controller;
