
process.env.JWT_SECRET = 'test_secret_key_for_jest';

const express = require('express');
const request = require('supertest');
const jwt = require('jsonwebtoken');

const authenticateToken = require('../src/middlewares/auth.middleware');
const authorizeRole = require('../src/middlewares/authorize-role.middleware');

// Aplicação temporária para testar os middlewares
const app = express();

app.get(
    '/protected',
    authenticateToken,
    (req, res) => {
        res.status(200).json({
            message: 'Acesso autorizado.',
            user: req.user
        });
    }
);

app.get(
    '/coordenador',
    authenticateToken,
    authorizeRole('COORDENADOR_DE_TURNO'),
    (req, res) => {
        res.status(200).json({
            message: 'Acesso permitido ao coordenador.'
        });
    }
);

app.get(
    '/diretor',
    authenticateToken,
    authorizeRole('DIRECTOR_DE_TURMA'),
    (req, res) => {
        res.status(200).json({
            message: 'Acesso permitido ao diretor de turma.'
        });
    }
);

// Gerar tokens de teste
function generateToken(perfil) {
    return jwt.sign(
        {
            id: '123',
            perfil
        },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
    );
}

describe('Middleware de autenticação JWT', () => {

    test('Deve permitir acesso com token válido', async () => {
        const token = generateToken('COORDENADOR_DE_TURNO');

        const response = await request(app)
            .get('/protected')
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.user.perfil).toBe('COORDENADOR_DE_TURNO');
    });

    test('Deve rejeitar acesso sem token', async () => {
        const response = await request(app)
            .get('/protected');

        expect(response.status).toBe(401);
    });

    test('Deve rejeitar token inválido', async () => {
        const response = await request(app)
            .get('/protected')
            .set('Authorization', 'Bearer token_invalido');

        expect(response.status).toBe(401);
    });

    test('Deve rejeitar token expirado', async () => {
        const token = jwt.sign(
            { id: '123', perfil: 'COORDENADOR_DE_TURNO' },
            process.env.JWT_SECRET,
            { expiresIn: -1 }
        );

        const response = await request(app)
            .get('/protected')
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(401);
    });
});

describe('Middleware de autorização por perfil', () => {

    test('Deve permitir acesso ao coordenador', async () => {
        const token = generateToken('COORDENADOR_DE_TURNO');

        const response = await request(app)
            .get('/coordenador')
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);
    });

    test('Deve rejeitar diretor de turma numa rota exclusiva do coordenador', async () => {
        const token = generateToken('DIRECTOR_DE_TURMA');

        const response = await request(app)
            .get('/coordenador')
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(403);
    });

    test('Deve permitir acesso ao diretor de turma', async () => {
        const token = generateToken('DIRECTOR_DE_TURMA');

        const response = await request(app)
            .get('/diretor')
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);
    });

    test('Deve rejeitar coordenador numa rota exclusiva do diretor', async () => {
        const token = generateToken('COORDENADOR_DE_TURNO');

        const response = await request(app)
            .get('/diretor')
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(403);
    });
});
