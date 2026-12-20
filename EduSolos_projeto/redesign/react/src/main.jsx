import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { ROTAS, rotasEduSolos } from './edusolos';

/** Só da demonstração: ocupa o lugar das telas que ainda serão feitas. */
function EmPlanejamento() {
  return (
    <main style={{ maxWidth: 640, margin: '80px auto', padding: 20, fontFamily: 'Outfit, sans-serif', color: '#14213d' }}>
      <h1>Esta tela ainda será feita</h1>
      <p>
        <Link to={ROTAS.inicio}>Voltar ao Início</Link>
      </p>
    </main>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        {rotasEduSolos}
        <Route path="*" element={<EmPlanejamento />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
