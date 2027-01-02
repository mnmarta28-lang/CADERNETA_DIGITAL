const service = require('../services/interveniente.service');

module.exports = {
    async create(req, res) {
        try {
            const data = await service.create(req.params.id, req.body, req.user.id);
            return res.status(201).json({ status: 'success', message: 'Interveniente registado com sucesso.', data });
        } catch (e) {
            return res.status(e.status || (e.code === '23503' ? 400 : 500)).json({
                status: 'error',
                message: e.status || e.code === '23503' ? e.message : 'Erro interno ao registar interveniente.'
            });
        }
    },
    async findByOcorrencia(req, res) {
        try { return res.status(200).json({ status: 'success', data: await service.findByOcorrencia(req.params.id) }); }
        catch (e) { return res.status(e.status || 500).json({ status: 'error', message: e.message || 'Erro interno ao consultar intervenientes.' }); }
    }
};
