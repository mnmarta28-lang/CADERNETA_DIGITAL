import Lista from '../../components/layout/Lista.jsx';
import Formulario from '../../components/layout/Formulario.jsx';
import { turmas } from '../../services/dados.js';

export function ListaTurmas() {
  return <Lista titulo="Turmas" base="/turmas" novo="Nova turma" acao="Eliminar" vazio="Ainda não há turmas registadas."
    resumo={[['Turmas registadas', (l) => l.length], ['Classes', (l) => new Set(l.map((t) => t.classe)).size], ['Cursos', (l) => new Set(l.map((t) => t.curso).filter(Boolean)).size]]}
    carregar={turmas.listar} remover={turmas.remover}
    colunas={[['Nome', (t) => t.nome], ['Classe', (t) => t.classe], ['Curso', (t) => t.curso], ['Turno', (t) => t.turno], ['Ano lectivo', (t) => t.ano_letivo]]} />;
}

const opcoes = ['', 'Manhã', 'Tarde', 'Noite'].map((v) => ({ valor: v, texto: v || 'Seleccione o turno' }));
const campos = [
  { id: 'nome', label: 'Nome', obrigatorio: true, maxLength: 100 },
  { id: 'classe', label: 'Classe', obrigatorio: true, maxLength: 30 },
  { id: 'ano_letivo', label: 'Ano lectivo', obrigatorio: true, maxLength: 9, placeholder: '2026/2027' },
  { id: 'curso', label: 'Curso', maxLength: 100 },
  { id: 'turno', label: 'Turno', tipo: 'select', opcoes },
];
export function FormTurma() {
  return <Formulario nome="turma" base="/turmas" campos={campos} servico={turmas} />;
}
