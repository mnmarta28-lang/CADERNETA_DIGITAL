const pool = require('../config/database');
const repository = require('../repositories/ocorrencia.repository');

function erro(message, status = 400) {
    return Object.assign(new Error(message), { status });
}

function validarId(id) {
    if (!/^[1-9]\d*$/.test(String(id))) {
        throw erro('ID da ocorrência inválido.', 400);
    }
}

function validarData(data) {
    if (typeof data !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
    const [ano, mes, dia] = data.split('-').map(Number);
    const dataObj = new Date(Date.UTC(ano, mes - 1, dia));
    return dataObj.getUTCFullYear() === ano &&
        dataObj.getUTCMonth() === mes - 1 &&
        dataObj.getUTCDate() === dia;
}

function validarDados(dados) {
    if (!dados || !validarData(dados.data_ocorrencia) ||
        typeof dados.descricao !== 'string' || !dados.descricao.trim()) {
        throw erro('Data da ocorrência e descrição são obrigatórias.');
    }

    if (dados.alunos_ids !== undefined) {
        if (!Array.isArray(dados.alunos_ids) ||
            dados.alunos_ids.some(id => !/^[1-9]\d*$/.test(String(id))) ||
            new Set(dados.alunos_ids.map(String)).size !== dados.alunos_ids.length) {
            throw erro('alunos_ids deve ser uma lista de IDs positivos, sem duplicados.');
        }
    }
}

async function validarAlunos(alunosIds, client) {
    if (!alunosIds.length) return;

    const result = await client.query(
        `SELECT id FROM alunos
         WHERE id = ANY($1::bigint[]) AND deleted_at IS NULL`,
        [alunosIds]
    );

    if (result.rowCount !== alunosIds.length) {
        throw erro('Um ou mais alunos não existem ou estão inativos.');
    }
}

const service = {
    async create(dados, utilizadorId) {
        validarDados(dados);
        if (!utilizadorId) throw erro('Utilizador autenticado não identificado.', 401);

        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const alunosIds = dados.alunos_ids || [];
            await validarAlunos(alunosIds, client);

            const ocorrencia = await repository.create({
                ...dados,
                descricao: dados.descricao.trim(),
                registado_por: utilizadorId
            }, client);

            await repository.addAlunos(ocorrencia.id, alunosIds, client);
            await client.query('COMMIT');
            return repository.findById(ocorrencia.id);
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    },

    async findAll() {
        return repository.findAll();
    },

    async findById(id) {
        validarId(id);
        const ocorrencia = await repository.findById(id);
        if (!ocorrencia) throw erro('Ocorrência não encontrada.', 404);
        return ocorrencia;
    },

    async update(id, dados) {
        validarId(id);
        validarDados(dados);

        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            const existente = await repository.findById(id, client);
            if (!existente) throw erro('Ocorrência não encontrada.', 404);

            if (dados.alunos_ids !== undefined) {
                await validarAlunos(dados.alunos_ids, client);
            }

            await repository.update(id, {
                ...dados,
                descricao: dados.descricao.trim()
            }, client);

            // Só substitui a associação quando alunos_ids é enviado.
            if (dados.alunos_ids !== undefined) {
                try {
                    await repository.removeAlunos(id, client);
                    await repository.addAlunos(id, dados.alunos_ids, client);
                } catch (error) {
                    // Uma medida existente impede a remoção da associação (ON DELETE RESTRICT).
                    if (error.code === '23503') {
                        throw erro('Não é possível remover um aluno desta ocorrência porque já existem medidas associadas.', 409);
                    }
                    throw error;
                }
            }

            await client.query('COMMIT');
            return repository.findById(id);
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }
};

// Exportada para reutilização na validação dos IDs pelo módulo de medidas.
service.validarId = validarId;

module.exports = service;
