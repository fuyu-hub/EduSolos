import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { ROTAS, rotasEduSolos } from './edusolos';
import { Avisos } from './edusolos/componentes/Avisos.jsx';
import { limparAntigas } from './edusolos/logica/armazenamento.ts';

limparAntigas();

/** Provisória: a página 404 de verdade entra na Fase 4 do plano. */
function NaoEncontrada() {
  return (
    <main style={{ maxWidth: 640, margin: '80px auto', padding: 20, fontFamily: 'Outfit, sans-serif', color: '#14213d' }}>
      <h1>Página não encontrada</h1>
      <p>
        <Link to={ROTAS.inicio}>Ir para o início</Link>
      </p>
    </main>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        {rotasEduSolos}
        <Route path="*" element={<NaoEncontrada />} />
      </Routes>
      <Avisos />
    </BrowserRouter>
  </StrictMode>,
);
