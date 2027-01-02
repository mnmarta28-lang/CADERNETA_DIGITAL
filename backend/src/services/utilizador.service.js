const bcrypt = require('bcrypt');
const repository = require('../repositories/user.repository');
const PERFIS = ['COORDENADOR_DE_TURNO', 'DIRECTOR_DE_TURMA'];

function fail(message, status = 400) { throw Object.assign(new Error(message), { status }); }
function validarId(id) {
    if (typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
        fail('ID do utilizador inválido.');
    }
}
function validar(dados, parcial = false) {
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) fail('Corpo do pedido inválido.');
    if (!parcial && ['nome', 'email', 'perfil'].some(k => dados[k] === undefined)) {
        fail('Nome, email e perfil são obrigatórios.');
    }
    if (dados.nome !== undefined && (typeof dados.nome !== 'string' || !dados.nome.trim() || dados.nome.trim().length > 150)) {
        fail('Nome inválido (máximo 150 caracteres).');
    }
    if (dados.email !== undefined && (typeof dados.email !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email.trim()))) fail('Email inválido.');
    if (dados.perfil !== undefined && !PERFIS.includes(dados.perfil)) fail('Perfil inválido.');
    if (dados.password !== undefined && (typeof dados.password !== 'string' || dados.password.length < 8)) {
        fail('A palavra-passe deve ter pelo menos 8 caracteres.');
    }
    if (parcial && !['nome', 'email', 'perfil', 'password'].some(k => dados[k] !== undefined)) {
        fail('Indica pelo menos um campo para actualizar.');
    }
}

const service = {
    async create(dados) {
        validar(dados);
        if (typeof dados.password !== 'string' || dados.password.length < 8) fail('A palavra-passe deve ter pelo menos 8 caracteres.');
        return repository.create({
            nome: dados.nome.trim(), email: dados.email.trim().toLowerCase(),
            perfil: dados.perfil, password_hash: await bcrypt.hash(dados.password, 10)
        });
    },
    async findAll(query) {
        const filtros = {};
        if (query.q !== undefined) filtros.q = String(query.q).trim();
        if (query.perfil !== undefined) {
            if (!PERFIS.includes(query.perfil)) fail('Perfil inválido.');
            filtros.perfil = query.perfil;
        }
        if (query.ativo !== undefined) {
            if (!['true', 'false'].includes(query.ativo)) fail('Parâmetro ativo inválido.');
            filtros.ativo = query.ativo === 'true';
        }
        return repository.findAll(filtros);
    },
    async findById(id) {
        validarId(id);
        const user = await repository.findById(id);
        if (!user) fail('Utilizador não encontrado.', 404);
        return user;
    },
    async update(id, dados) {
        validarId(id); validar(dados, true);
        const atual = await repository.findById(id);
        if (!atual) fail('Utilizador não encontrado.', 404);
        return repository.update(id, {
            nome: dados.nome === undefined ? atual.nome : dados.nome.trim(),
            email: dados.email === undefined ? atual.email : dados.email.trim().toLowerCase(),
            perfil: dados.perfil === undefined ? atual.perfil : dados.perfil,
            password_hash: dados.password ? await bcrypt.hash(dados.password, 10) : null
        });
    },
    async deactivate(id, authenticatedId) {
        validarId(id);
        if (id === authenticatedId) fail('Não podes desactivar a tua própria conta.');
        const user = await repository.deactivate(id);
        if (!user) fail('Utilizador não encontrado ou já inactivo.', 404);
        return user;
    }
};
module.exports = service;
