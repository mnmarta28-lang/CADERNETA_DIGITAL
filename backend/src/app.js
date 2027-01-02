const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');

const authRoutes = require('./routes/auth.routes');
const alunoRoutes = require('./routes/aluno.routes');
const turmaRoutes = require('./routes/turma.routes');
const ocorrenciaRoutes = require('./routes/ocorrencia.routes');
const medidaRoutes = require('./routes/medida.routes');
const utilizadorRoutes = require('./routes/utilizador.routes');
const intervenienteRoutes = require('./routes/interveniente.routes');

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

// Rotas de autenticação
app.use('/api/auth', authRoutes);

// Rotas de alunos
app.use('/api/alunos', alunoRoutes);

// Rotas de turmas
app.use('/api/turmas', turmaRoutes);

// Rotas de ocorrências
app.use('/api/ocorrencias', ocorrenciaRoutes);

// Gestão de utilizadores
app.use('/api/utilizadores', utilizadorRoutes);

// Intervenientes — antes das rotas genéricas de medidas
app.use('/api', intervenienteRoutes);

// Medidas
app.use('/api', medidaRoutes);

module.exports = app;