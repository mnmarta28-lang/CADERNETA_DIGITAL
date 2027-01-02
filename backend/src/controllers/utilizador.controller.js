const service = require('../services/utilizador.service');

function erro(res, error) {
    const status = error.status || (error.code === '23505' ? 409 : 500);
    return res.status(status).json({
        status: 'error',
        message: error.code === '23505' ? 'Já existe um utilizador com este email.'
            : error.status ? error.message : 'Erro interno ao processar o utilizador.'
    });
}

module.exports = {
    async create(req, res) {
        try { return res.status(201).json({ status: 'success', message: 'Utilizador criado com sucesso.', data: await service.create(req.body) }); }
        catch (e) { return erro(res, e); }
    },
    async findAll(req, res) {
        try { return res.status(200).json({ status: 'success', data: await service.findAll(req.query) }); }
        catch (e) { return erro(res, e); }
    },
    async findById(req, res) {
        try { return res.status(200).json({ status: 'success', data: await service.findById(req.params.id) }); }
        catch (e) { return erro(res, e); }
    },
    async update(req, res) {
        try { return res.status(200).json({ status: 'success', message: 'Utilizador actualizado com sucesso.', data: await service.update(req.params.id, req.body) }); }
        catch (e) { return erro(res, e); }
    },
    async deactivate(req, res) {
        try { return res.status(200).json({ status: 'success', message: 'Utilizador desactivado com sucesso.', data: await service.deactivate(req.params.id, req.user.id) }); }
        catch (e) { return erro(res, e); }
    }
};
