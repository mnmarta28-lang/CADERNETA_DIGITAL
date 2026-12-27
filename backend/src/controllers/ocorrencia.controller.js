const ocorrenciaService = require('../services/ocorrencia.service');

const controller = {
    async create(req, res) {
        try {
            const data = await ocorrenciaService.create(req.body, req.user.id);
            return res.status(201).json({
                status: 'success',
                message: 'Ocorrência registada com sucesso.',
                data
            });
        } catch (error) {
            const status = error.status || (error.code === '23503' ? 400 : 500);
            return res.status(status).json({
                status: 'error',
                message: error.status ? error.message :
                    error.code === '23503'
                        ? 'O utilizador ou um dos alunos indicados não existe.'
                        : 'Erro interno ao registar a ocorrência.'
            });
        }
    },

    async findAll(req, res) {
        try {
            const data = await ocorrenciaService.findAll();
            return res.status(200).json({ status: 'success', data });
        } catch (error) {
            return res.status(500).json({
                status: 'error',
                message: 'Erro interno ao consultar ocorrências.'
            });
        }
    },

    async findById(req, res) {
        try {
            const data = await ocorrenciaService.findById(req.params.id);
            return res.status(200).json({ status: 'success', data });
        } catch (error) {
            return res.status(error.status || 500).json({
                status: 'error',
                message: error.message || 'Erro interno ao consultar a ocorrência.'
            });
        }
    },

    async update(req, res) {
        try {
            const data = await ocorrenciaService.update(req.params.id, req.body);
            return res.status(200).json({
                status: 'success',
                message: 'Ocorrência atualizada com sucesso.',
                data
            });
        } catch (error) {
            const status = error.status || (error.code === '23503' ? 400 : 500);
            return res.status(status).json({
                status: 'error',
                message: error.status ? error.message :
                    error.code === '23503'
                        ? 'Um dos alunos indicados não existe.'
                        : 'Erro interno ao atualizar a ocorrência.'
            });
        }
    }
};

module.exports = controller;
