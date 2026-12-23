const turmaRepository = require('../repositories/turma.repository');

const turmaService = {
    // Validar ID
    validateId(id) {
        if (!/^\d+$/.test(String(id)) || Number(id) <= 0) {
            throw new Error('ID da turma inválido.');
        }
    },

    // Validar dados
    validateData(dados) {
        const { nome, classe, ano_letivo } = dados;

        if (!nome || !String(nome).trim() ||
            !classe || !String(classe).trim() ||
            !ano_letivo || !String(ano_letivo).trim()) {
            throw new Error('Nome, classe e ano letivo são obrigatórios.');
        }
    },

    // Registar turma
    async create(dados) {
        this.validateData(dados);

        return await turmaRepository.create({
            nome: dados.nome.trim(),
            classe: dados.classe.trim(),
            curso: dados.curso?.trim() || null,
            turno: dados.turno?.trim() || null,
            ano_letivo: dados.ano_letivo.trim()
        });
    },

    // Listar turmas
    async findAll() {
        return await turmaRepository.findAll();
    },

    // Consultar turma
    async findById(id) {
        this.validateId(id);

        const turma = await turmaRepository.findById(id);

        if (!turma) {
            throw new Error('Turma não encontrada.');
        }

        return turma;
    },

    // Actualizar turma
    async update(id, dados) {
        this.validateId(id);
        this.validateData(dados);

        const turmaExistente = await turmaRepository.findById(id);

        if (!turmaExistente) {
            throw new Error('Turma não encontrada.');
        }

        return await turmaRepository.update(id, {
            nome: dados.nome.trim(),
            classe: dados.classe.trim(),
            curso: dados.curso?.trim() || null,
            turno: dados.turno?.trim() || null,
            ano_letivo: dados.ano_letivo.trim()
        });
    },

    // Eliminar turma
    async delete(id) {
        this.validateId(id);

        const turma = await turmaRepository.findById(id);

        if (!turma) {
            throw new Error('Turma não encontrada.');
        }

        const hasStudents = await turmaRepository.hasStudents(id);

        if (hasStudents) {
            throw new Error('Não é possível eliminar esta turma porque existem alunos associados.');
        }

        return await turmaRepository.softDelete(id);
    }
};

module.exports = turmaService;