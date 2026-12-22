process.env.JWT_SECRET = 'test_secret_key_for_jest';
const request = require('supertest');
const bcrypt = require('bcrypt');

jest.mock('../src/repositories/user.repository');

const userRepository = require('../src/repositories/user.repository');
const app = require('../src/app');

describe('Autenticação de utilizadores', () => {
    const password = 'Senha123!';

    let passwordHash;

    beforeAll(async () => {
        passwordHash = await bcrypt.hash(password, 10);
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('Deve autenticar um utilizador com credenciais válidas', async () => {
        userRepository.findByEmail.mockResolvedValue({
            id: '123',
            nome: 'João',
            email: 'joao@gmail.com',
            password_hash: passwordHash,
            perfil: 'COORDENADOR_DE_TURNO',
            ativo: true
        });

        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'joao@gmail.com',
                password
            });

        expect(response.status).toBe(200);
        expect(response.body.status).toBe('success');
        expect(response.body.data.token).toBeDefined();
        expect(response.body.data.user.perfil).toBe('COORDENADOR_DE_TURNO');
    });

    test('Deve rejeitar um utilizador inexistente', async () => {
        userRepository.findByEmail.mockResolvedValue(null);

        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'inexistente@gmail.com',
                password
            });

        expect(response.status).toBe(401);
    });

    test('Deve rejeitar uma palavra-passe incorrecta', async () => {
        userRepository.findByEmail.mockResolvedValue({
            id: '123',
            nome: 'João',
            email: 'joao@gmail.com',
            password_hash: passwordHash,
            perfil: 'COORDENADOR_DE_TURNO',
            ativo: true
        });

        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'joao@gmail.com',
                password: 'Errada123!'
            });

        expect(response.status).toBe(401);
    });

    test('Deve rejeitar uma conta inactiva', async () => {
        userRepository.findByEmail.mockResolvedValue({
            id: '123',
            nome: 'João',
            email: 'joao@gmail.com',
            password_hash: passwordHash,
            perfil: 'COORDENADOR_DE_TURNO',
            ativo: false
        });

        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'joao@gmail.com',
                password
            });

        expect(response.status).toBe(401);
    });
});
