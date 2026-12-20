import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes } from 'react-router-dom';
import { rotasEduSolos } from './edusolos';
import { Avisos } from './edusolos/componentes/Avisos.jsx';
import { Escala } from './edusolos/componentes/Escala.jsx';
import { BoasVindas } from './edusolos/componentes/BoasVindas.jsx';
import { ProvedorCasca } from './edusolos/componentes/ContextoCasca.jsx';
import { limparAntigas } from './edusolos/logica/armazenamento.ts';

limparAntigas();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ProvedorCasca>
      <BrowserRouter>
        <Escala>
          <Routes>{rotasEduSolos}</Routes>
        </Escala>
        <BoasVindas />
        <Avisos />
      </BrowserRouter>
    </ProvedorCasca>
  </StrictMode>,
);
