const turmaService = require('../services/turma.service');

const turmaController = {
    // POST /api/turmas
    async create(req, res) {
        try {
            const turma = await turmaService.create(req.body);

            return res.status(201).json({
                status: 'success',
                message: 'Turma registada com sucesso.',
                data: turma
            });
        } catch (error) {
            return res.status(400).json({
                status: 'error',
                message: error.message
            });
        }
    },

    // GET /api/turmas
    async findAll(req, res) {
        try {
            const turmas = await turmaService.findAll();

            return res.status(200).json({
                status: 'success',
                data: turmas
            });
        } catch (error) {
            return res.status(500).json({
                status: 'error',
                message: 'Erro ao listar turmas.'
            });
        }
    },

    // GET /api/turmas/:id
    async findById(req, res) {
        try {
            const turma = await turmaService.findById(req.params.id);

            return res.status(200).json({
                status: 'success',
                data: turma
            });
        } catch (error) {
            const status = error.message === 'Turma não encontrada.'
                ? 404
                : 400;

            return res.status(status).json({
                status: 'error',
                message: error.message
            });
        }
    },

    // PUT /api/turmas/:id
    async update(req, res) {
        try {
            const turma = await turmaService.update(
                req.params.id,
                req.body
            );

            return res.status(200).json({
                status: 'success',
                message: 'Turma actualizada com sucesso.',
                data: turma
            });
        } catch (error) {
            const status = error.message === 'Turma não encontrada.'
                ? 404
                : 400;

            return res.status(status).json({
                status: 'error',
                message: error.message
            });
        }
    },

    // DELETE /api/turmas/:id
    async delete(req, res) {
        try {
            await turmaService.delete(req.params.id);

            return res.status(200).json({
                status: 'success',
                message: 'Turma eliminada com sucesso.'
            });
        } catch (error) {
            let status = 400;

            if (error.message === 'Turma não encontrada.') {
                status = 404;
            }

            return res.status(status).json({
                status: 'error',
                message: error.message
            });
        }
    }
};

module.exports = turmaController;