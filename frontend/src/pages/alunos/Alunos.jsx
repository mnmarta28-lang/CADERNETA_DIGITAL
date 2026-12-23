import { useEffect, useState } from 'react';
import Lista from '../../components/layout/Lista.jsx';
import Formulario from '../../components/layout/Formulario.jsx';
import { alunos, turmas } from '../../services/dados.js';

const rotulo = (t) => (t ? `${t.nome} · ${t.classe} (${t.ano_letivo})` : '');

async function carregar() {
  const [a, t] = await Promise.all([alunos.listar(), turmas.listar()]);
  return a.map((x) => ({ ...x, turma: rotulo(t.find((y) => String(y.id) === String(x.turma_id))) }));
}

export function ListaAlunos() {
  return <Lista titulo="Alunos" base="/alunos" novo="Novo aluno" acao="Desativar" vazio="Ainda não há alunos registados."
    resumo={[['Alunos registados', (l) => l.length], ['Turmas com alunos', (l) => new Set(l.map((a) => a.turma_id)).size], ['Raparigas', (l) => l.filter((a) => a.sexo === 'Feminino').length]]}
    carregar={carregar} remover={alunos.remover}
    colunas={[['N.º de processo', (a) => a.numero_processo], ['Nome completo', (a) => a.nome_completo], ['Sexo', (a) => a.sexo], ['Turma', (a) => a.turma]]} />;
}

export function FormAluno() {
  const [lista, setLista] = useState(null);
  useEffect(() => { turmas.listar().then(setLista).catch(() => setLista([])); }, []);
  const campos = [
    { id: 'numero_processo', label: 'N.º de processo', obrigatorio: true, maxLength: 50 },
    { id: 'nome_completo', label: 'Nome completo', obrigatorio: true, maxLength: 150 },
    { id: 'turma_id', label: 'Turma', obrigatorio: true, tipo: 'select',
      opcoes: [{ valor: '', texto: 'Seleccione a turma' }, ...(lista || []).map((t) => ({ valor: String(t.id), texto: rotulo(t) }))] },
    { id: 'data_nascimento', label: 'Data de nascimento', tipo: 'date' },
    { id: 'sexo', label: 'Sexo', tipo: 'select', opcoes: ['', 'Masculino', 'Feminino', 'Outro'].map((v) => ({ valor: v, texto: v || 'Seleccione' })) },
  ];
  if (!lista) return <p role="status">A carregar…</p>;
  return <Formulario nome="aluno" base="/alunos" campos={campos} servico={alunos}
    aviso={lista.length ? null : 'Registe primeiro uma turma para poder associar o aluno.'} />;
}
