const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const authRoutes = require('./routes/auth.routes');
const alunoRoutes = require('./routes/aluno.routes');

const app = express();

// Segurança básica
app.use(helmet());

// Permitir comunicação com o frontend
app.use(cors());

// Interpretar pedidos JSON
app.use(express.json());

// Limitar pedidos para evitar abusos
app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false
}));

// Rota inicial para verificar a API
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'success',
        message: 'API da Caderneta Digital está operacional.'
    });
});

//Rota para autenticar usuario
app.use('/api/auth', authRoutes);

//rota para gestao de alunos
app.use('/api/alunos', alunoRoutes);

module.exports = app;
