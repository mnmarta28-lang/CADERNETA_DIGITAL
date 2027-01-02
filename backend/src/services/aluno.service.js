const alunoRepository = require('../repositories/aluno.repository');
const pool = require('../config/database');

const alunoService = {
    validateId(id) {
        if (!/^[1-9]\d*$/.test(String(id))) throw new Error('ID do aluno inválido.');
    },

    async create(dados) {
        const { 
            numero_processo, nome_completo, data_nascimento, sexo, turma_id } = dados || {};

        if (!numero_processo || !String(numero_processo).trim() || !nome_completo ||
            !String(nome_completo).trim() || !turma_id) {
            throw new Error('Número de processo, nome completo e turma são obrigatórios.');
        }
        if (!/^[1-9]\d*$/.test(String(turma_id))) throw new Error('ID da turma inválido.');
        if (sexo && !['Masculino', 'Feminino', 'Outro'].includes(sexo)) throw new Error('Sexo inválido.');
        const turma = await pool.query('SELECT id FROM turmas WHERE id = $1 AND deleted_at IS NULL', [turma_id]);
        if (!turma.rowCount) throw new Error('Turma não encontrada ou inativa.');
        return alunoRepository.create({
            numero_processo: String(numero_processo).trim(),
            nome_completo: String(nome_completo).trim(),
            data_nascimento: data_nascimento || null, sexo: sexo || null, turma_id
        });
    },

    async findAll(termo) {
        if (termo !== undefined && typeof termo !== 'string') throw new Error('O parâmetro de pesquisa deve ser texto.');
        return alunoRepository.findAll(termo && termo.trim() ? termo.trim() : null);
    },

    async findById(id) {
        this.validateId(id);
        const aluno = await alunoRepository.findById(id);
        if (!aluno) throw new Error('Aluno não encontrado.');
        return aluno;
    },

    async findHistorico(id) {
        this.validateId(id);
        const data = await alunoRepository.findHistorico(id);
        if (!data) throw new Error('Aluno não encontrado.');
        return data;
    },

    async update(id, dados) {
        this.validateId(id);
        if (!await alunoRepository.findById(id)) throw new Error('Aluno não encontrado.');
        const { numero_processo, nome_completo, data_nascimento, sexo, turma_id } = dados || {};
        if (!numero_processo || !String(numero_processo).trim() || !nome_completo ||
            !String(nome_completo).trim() || !turma_id) {

            throw new Error('Número de processo, nome completo e turma são obrigatórios.');
        }
        if (!/^[1-9]\d*$/.test(String(turma_id))) throw new Error('ID da turma inválido.');
        if (sexo && !['Masculino', 'Feminino', 'Outro'].includes(sexo)) throw new Error('Sexo inválido.');
        const turma = await pool.query('SELECT id FROM turmas WHERE id = $1 AND deleted_at IS NULL', [turma_id]);
        if (!turma.rowCount) throw new Error('Turma não encontrada ou inativa.');
        return alunoRepository.update(id, {
            numero_processo: String(numero_processo).trim(), nome_completo: String(nome_completo).trim(),
            data_nascimento: data_nascimento || null, sexo: sexo || null, turma_id
        });
    },

    async delete(id) {
        this.validateId(id);
        const aluno = await alunoRepository.softDelete(id);
        if (!aluno) throw new Error('Aluno não encontrado.');
        return aluno;
    },

    async findByTurma(turmaId) {
        if (!/^[1-9]\d*$/.test(String(turmaId))) throw new Error('ID da turma inválido.');
        
        const turma = await pool.query('SELECT id FROM turmas WHERE id = $1 AND deleted_at IS NULL', [turmaId]);
        if (!turma.rowCount) throw new Error('Turma não encontrada ou inativa.');
        return alunoRepository.findByTurma(turmaId);
    }
};

module.exports = alunoService;
