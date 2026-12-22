
const alunoRepository = require('../repositories/aluno.repository');
const pool = require('../config/database');

const alunoService = {
    // Registar aluno
    async create(dados) {
        const {
            numero_processo,
            nome_completo,
            data_nascimento,
            sexo,
            turma_id
        } = dados;

        if (!numero_processo || !nome_completo || !turma_id) {
            throw new Error('Número de processo, nome completo e turma são obrigatórios.');
        }

        if (!/^\d+$/.test(String(turma_id))) {
            throw new Error('ID da turma inválido.');
        }

        if (sexo && !['Masculino', 'Feminino', 'Outro'].includes(sexo)) {
            throw new Error('Sexo inválido.');
        }

        const turma = await pool.query(
            `SELECT id FROM turmas
             WHERE id = $1 AND deleted_at IS NULL`,
            [turma_id]
        );

        if (turma.rowCount === 0) {
            throw new Error('Turma não encontrada ou inativa.');
        }

        return await alunoRepository.create({
            numero_processo: numero_processo.trim(),
            nome_completo: nome_completo.trim(),
            data_nascimento: data_nascimento || null,
            sexo: sexo || null,
            turma_id
        });
    },

    // Listar alunos
    async findAll() {
        return await alunoRepository.findAll();
    },

    // Consultar aluno
    async findById(id) {
        const aluno = await alunoRepository.findById(id);

        if (!aluno) {
            throw new Error('Aluno não encontrado.');
        }

        return aluno;
    },

    // Atualizar aluno
    async update(id, dados) {
        const alunoExistente = await alunoRepository.findById(id);

        if (!alunoExistente) {
            throw new Error('Aluno não encontrado.');
        }

        const {
            numero_processo,
            nome_completo,
            data_nascimento,
            sexo,
            turma_id
        } = dados;

        if (!numero_processo || !nome_completo || !turma_id) {
            throw new Error('Número de processo, nome completo e turma são obrigatórios.');
        }

        if (!/^\d+$/.test(String(turma_id))) {
            throw new Error('ID da turma inválido.');
        }

        if (sexo && !['Masculino', 'Feminino', 'Outro'].includes(sexo)) {
            throw new Error('Sexo inválido.');
        }

        const turma = await pool.query(
            `SELECT id FROM turmas
             WHERE id = $1 AND deleted_at IS NULL`,
            [turma_id]
        );

        if (turma.rowCount === 0) {
            throw new Error('Turma não encontrada ou inativa.');
        }

        return await alunoRepository.update(id, {
            numero_processo: numero_processo.trim(),
            nome_completo: nome_completo.trim(),
            data_nascimento: data_nascimento || null,
            sexo: sexo || null,
            turma_id
        });
    },

    // Desativar aluno
    async delete(id) {
        const aluno = await alunoRepository.softDelete(id);

        if (!aluno) {
            throw new Error('Aluno não encontrado.');
        }

        return aluno;
    },

    // Listar alunos por turma
    async findByTurma(turmaId) {
        if (!/^\d+$/.test(String(turmaId))) {
            throw new Error('ID da turma inválido.');
        }

        const turma = await pool.query(
            `SELECT id FROM turmas
             WHERE id = $1 AND deleted_at IS NULL`,
            [turmaId]
        );

        if (turma.rowCount === 0) {
            throw new Error('Turma não encontrada ou inativa.');
        }

        return await alunoRepository.findByTurma(turmaId);
    }
};

module.exports = alunoService;
