process.env.JWT_SECRET = 'test_secret_key_for_jest';
const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../src/repositories/aluno.repository');
jest.mock('../src/repositories/user.repository');
jest.mock('../src/repositories/interveniente.repository');
jest.mock('../src/repositories/ocorrencia.repository');

const alunoRepository = require('../src/repositories/aluno.repository');
const userRepository = require('../src/repositories/user.repository');
const intervenienteRepository = require('../src/repositories/interveniente.repository');
const ocorrenciaRepository = require('../src/repositories/ocorrencia.repository');
const app = require('../src/app');

const coordenador = '123e4567-e89b-42d3-a456-426614174000';
const token = (perfil = 'COORDENADOR_DE_TURNO') =>
    jwt.sign({ id: coordenador, perfil }, process.env.JWT_SECRET, { expiresIn: '1h' });

beforeEach(() => jest.clearAllMocks());

describe('Sprint 3 - histórico', () => {
    test('coordenador consulta histórico do aluno', async () => {
        alunoRepository.findHistorico.mockResolvedValue({ id: '1', nome_completo: 'Ana', historico: [] });
        const r = await request(app).get('/api/alunos/1/historico').set('Authorization', `Bearer ${token()}`);
        expect(r.status).toBe(200);
        expect(r.body.data.historico).toEqual([]);
    });
    test('director não consulta histórico individual', async () => {
        const r = await request(app).get('/api/alunos/1/historico').set('Authorization', `Bearer ${token('DIRECTOR_DE_TURMA')}`);
        expect(r.status).toBe(403);
    });
    test('pesquisa transmite o termo ao repositório', async () => {
        alunoRepository.findAll.mockResolvedValue([]);
        const r = await request(app).get('/api/alunos?q=Ana').set('Authorization', `Bearer ${token('DIRECTOR_DE_TURMA')}`);
        expect(r.status).toBe(200);
        expect(alunoRepository.findAll).toHaveBeenCalledWith('Ana');
    });
});

describe('Sprint 3 - utilizadores', () => {
    test('cria conta sem devolver password_hash', async () => {
        userRepository.create.mockImplementation(async d => ({ id: 'u1', nome: d.nome, email: d.email, perfil: d.perfil, ativo: true }));
        const r = await request(app).post('/api/utilizadores').set('Authorization', `Bearer ${token()}`)
            .send({ nome: 'Maria', email: 'maria@example.com', password: 'Senha123!', perfil: 'DIRECTOR_DE_TURMA' });
        expect(r.status).toBe(201);
        expect(r.body.data.password_hash).toBeUndefined();
    });
    test('director não gere utilizadores', async () => {
        const r = await request(app).get('/api/utilizadores').set('Authorization', `Bearer ${token('DIRECTOR_DE_TURMA')}`);
        expect(r.status).toBe(403);
    });
});

describe('Sprint 3 - intervenientes', () => {
    test('coordenador regista interveniente', async () => {
        ocorrenciaRepository.findById.mockResolvedValue({ id: '7', alunos: [] });
        intervenienteRepository.create.mockResolvedValue({ id: '1', ocorrencia_id: '7', nome: 'Testemunha' });
        const r = await request(app).post('/api/ocorrencias/7/intervenientes').set('Authorization', `Bearer ${token()}`)
            .send({ nome: 'Testemunha', papel: 'Testemunha' });
        expect(r.status).toBe(201);
    });
    test('director consulta intervenientes', async () => {
    ocorrenciaRepository.findById.mockResolvedValue({
        id: '7',
        alunos: []
    });

    intervenienteRepository.findByOcorrencia.mockResolvedValue([]);

    const r = await request(app)
        .get('/api/ocorrencias/7/intervenientes')
        .set('Authorization', `Bearer ${token('DIRECTOR_DE_TURMA')}`);

    console.log('STATUS:', r.status);
    console.log('BODY:', r.body);

    expect(r.status).toBe(200);
});
});
