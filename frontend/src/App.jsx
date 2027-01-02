import './services/efeitos.js';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Entrada from './pages/entrada/Entrada.jsx';
import Login from './pages/auth/Login.jsx';
import Registo from './pages/auth/Registo.jsx';
import Painel from './components/layout/Painel.jsx';
import { ListaTurmas, FormTurma } from './pages/turmas/Turmas.jsx';
import { ListaOcorrencias, FormOcorrencia, DetalheOcorrencia } from './pages/ocorrencias/Ocorrencias.jsx';
import { SoCoordenador, ListaContas, FormConta, DetalheConta } from './pages/contas/Contas.jsx';
import Historico from './pages/historico/Historico.jsx';
import { ListaAlunos, FormAluno } from './pages/alunos/Alunos.jsx';

export default function App() {
  const location = useLocation();

  // A "key" faz a transição de entrada repetir-se em cada mudança de rota.
  return (
    <div key={/^\/(turmas|alunos|ocorrencias|historico|contas)/.test(location.pathname) ? 'painel' : location.pathname} className="animate-page">
      <Routes location={location}>
        <Route path="/" element={<Entrada />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registo" element={<Registo />} />
        <Route element={<Painel />}>
          <Route path="/turmas" element={<ListaTurmas key={location.pathname} />} />
          <Route path="/turmas/novo" element={<FormTurma key={location.pathname} />} />
          <Route path="/turmas/:id" element={<FormTurma key={location.pathname} />} />
          <Route path="/ocorrencias" element={<ListaOcorrencias key={location.pathname} />} />
          <Route path="/ocorrencias/nova" element={<FormOcorrencia key={location.pathname} />} />
          <Route path="/ocorrencias/:id" element={<DetalheOcorrencia key={location.pathname} />} />
          <Route path="/ocorrencias/:id/editar" element={<FormOcorrencia key={location.pathname} />} />
          <Route element={<SoCoordenador />}>
            <Route path="/contas" element={<ListaContas key={location.pathname} />} />
            <Route path="/contas/novo" element={<FormConta key={location.pathname} />} />
            <Route path="/contas/:id" element={<FormConta key={location.pathname} />} />
            <Route path="/contas/:id/ver" element={<DetalheConta key={location.pathname} />} />
          </Route>
          <Route path="/historico" element={<Historico />} />
          <Route path="/alunos" element={<ListaAlunos key={location.pathname} />} />
          <Route path="/alunos/novo" element={<FormAluno key={location.pathname} />} />
          <Route path="/alunos/:id" element={<FormAluno key={location.pathname} />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
