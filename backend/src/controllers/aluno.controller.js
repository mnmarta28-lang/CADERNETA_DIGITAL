const alunoService = require('../services/aluno.service');

const controller = {
    async create(req, res) {
        try {
            const data = await alunoService.create(req.body);
            return res.status(201).json({ status: 'success', message: 'Aluno registado com sucesso.', data });
        } catch (error) {
            return res.status(error.code === '23505' ? 409 : 400).json({
                status: 'error',
                message: error.code === '23505' ? 'Já existe um aluno com este número de processo.' : error.message
            });
        }
    },
    async findAll(req, res) {
        try {
            const data = await alunoService.findAll(req.query.q);
            return res.status(200).json({ status: 'success', data });
        } catch (error) {
            return res.status(400).json({ status: 'error', message: error.message });
        }
    },
    async findById(req, res) {
        try {
            const data = await alunoService.findById(req.params.id);
            return res.status(200).json({ status: 'success', data });
        } catch (error) {
            return res.status(error.message === 'Aluno não encontrado.' ? 404 : 400)
                .json({ status: 'error', message: error.message });
        }
    },
    async findHistorico(req, res) {
        try {
            const data = await alunoService.findHistorico(req.params.id);
            return res.status(200).json({ status: 'success', data });
        } catch (error) {
            return res.status(error.message === 'Aluno não encontrado.' ? 404 : 400)
                .json({ status: 'error', message: error.message });
        }
    },
    async update(req, res) {
        try {
            const data = await alunoService.update(req.params.id, req.body);
            return res.status(200).json({ status: 'success', message: 'Aluno atualizado com sucesso.', data });
        } catch (error) {
            let status = error.code === '23505' ? 409 : 400;
            if (error.message === 'Aluno não encontrado.') status = 404;
            if (error.code && error.code !== '23505') status = 500;
            return res.status(status).json({ status: 'error', message: error.code === '23505'
                ? 'Já existe um aluno com este número de processo.' : error.message });
        }
    },
    async delete(req, res) {
        try {
            await alunoService.delete(req.params.id);
            return res.status(200).json({ status: 'success', message: 'Aluno desativado com sucesso.' });
        } catch (error) {
            return res.status(error.message === 'Aluno não encontrado.' ? 404 : 400)
                .json({ status: 'error', message: error.message });
        }
    },
    async findByTurma(req, res) {
        try {
            const data = await alunoService.findByTurma(req.params.turmaId);
            return res.status(200).json({ status: 'success', data });
        } catch (error) {
            return res.status(error.message.includes('não encontrada') ? 404 : 400)
                .json({ status: 'error', message: error.message });
        }
    }
};
module.exports = controller;
