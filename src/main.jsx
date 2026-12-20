import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes } from 'react-router-dom';
import { rotasEduSolos } from './edusolos';
import { Avisos } from './edusolos/componentes/Avisos.jsx';
import { BoasVindas } from './edusolos/componentes/BoasVindas.jsx';
import { limparAntigas } from './edusolos/logica/armazenamento.ts';

limparAntigas();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>{rotasEduSolos}</Routes>
      <BoasVindas />
      <Avisos />
    </BrowserRouter>
  </StrictMode>,
);
