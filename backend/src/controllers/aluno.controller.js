
const alunoService = require('../services/aluno.service');

const alunoController = {
    // POST /api/alunos
    async create(req, res) {
        try {
            const aluno = await alunoService.create(req.body);

            return res.status(201).json({
                status: 'success',
                message: 'Aluno registado com sucesso.',
                data: aluno
            });
        } catch (error) {
            const status = error.code === '23505' ? 409 : 400;

            return res.status(status).json({
                status: 'error',
                message: error.code === '23505'
                    ? 'Já existe um aluno com este número de processo.'
                    : error.message
            });
        }
    },

    // GET /api/alunos
    async findAll(req, res) {
        try {
            const alunos = await alunoService.findAll();

            return res.status(200).json({
                status: 'success',
                data: alunos
            });
        } catch (error) {
            return res.status(500).json({
                status: 'error',
                message: 'Erro ao listar alunos.'
            });
        }
    },

    // GET /api/alunos/:id
    async findById(req, res) {
        try {
            const aluno = await alunoService.findById(req.params.id);

            return res.status(200).json({
                status: 'success',
                data: aluno
            });
        } catch (error) {
            const status = error.message === 'Aluno não encontrado.' ? 404 : 500;

            return res.status(status).json({
                status: 'error',
                message: error.message
            });
        }
    },

    // PUT /api/alunos/:id
    async update(req, res) {
        try {
            const aluno = await alunoService.update(req.params.id, req.body);

            return res.status(200).json({
                status: 'success',
                message: 'Aluno atualizado com sucesso.',
                data: aluno
            });
        } catch (error) {
            let status = 400;

            if (error.code === '23505') status = 409;
            if (error.message === 'Aluno não encontrado.') status = 404;
            if (error.code && error.code !== '23505') status = 500;

            return res.status(status).json({
                status: 'error',
                message: error.code === '23505'
                    ? 'Já existe um aluno com este número de processo.'
                    : error.message
            });
        }
    },

    // DELETE /api/alunos/:id
    async delete(req, res) {
        try {
            await alunoService.delete(req.params.id);

            return res.status(200).json({
                status: 'success',
                message: 'Aluno desativado com sucesso.'
            });
        } catch (error) {
            const status = error.message === 'Aluno não encontrado.' ? 404 : 500;

            return res.status(status).json({
                status: 'error',
                message: error.message
            });
        }
    },

    // GET /api/alunos/turma/:turmaId
    async findByTurma(req, res) {
        try {
            const alunos = await alunoService.findByTurma(req.params.turmaId);

            return res.status(200).json({
                status: 'success',
                data: alunos
            });
        } catch (error) {
            const status = error.message.includes('não encontrada')
                ? 404
                : 400;

            return res.status(status).json({
                status: 'error',
                message: error.message
            });
        }
    }
};

module.exports = alunoController;
