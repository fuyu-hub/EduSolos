import { Suspense, lazy } from 'react';
import { Route } from 'react-router-dom';
import { Casca } from './componentes/Casca.jsx';
import { PelaRota } from './componentes/PelaRota.jsx';
import { ROTAS } from './rotas.js';
import { Inicio } from './telas/Inicio.jsx';
import { EmBreve, NaoEncontrada, Sobre } from './telas/Apoio.jsx';

// cada tela é baixada só quando alguém a abre
const Aprender = lazy(() => import('./telas/Aprender.jsx').then((m) => ({ default: m.Aprender })));
const AprenderIndices = lazy(() => import('./telas/AprenderIndices.jsx').then((m) => ({ default: m.AprenderIndices })));
const Calcular = lazy(() => import('./telas/Calcular.jsx').then((m) => ({ default: m.Calcular })));
const Ensaiar = lazy(() => import('./telas/Ensaiar.jsx').then((m) => ({ default: m.Ensaiar })));
const IndicesLimites = lazy(() => import('./telas/IndicesLimites.jsx').then((m) => ({ default: m.IndicesLimites })));
const Granulometria = lazy(() => import('./telas/Granulometria.jsx').then((m) => ({ default: m.Granulometria })));
const Compactacao = lazy(() => import('./telas/Compactacao.jsx').then((m) => ({ default: m.Compactacao })));
const Tensoes = lazy(() => import('./telas/Tensoes.jsx').then((m) => ({ default: m.Tensoes })));
const Acrescimo = lazy(() => import('./telas/Acrescimo.jsx').then((m) => ({ default: m.Acrescimo })));
const Recalque = lazy(() => import('./telas/Recalque.jsx').then((m) => ({ default: m.Recalque })));

const vazia = { exemplo: 'nada' };
const tela = (path, Tela, aceitas, fixas) => (
  <Route
    key={path}
    path={path}
    element={
      <Suspense fallback={null}>
        <PelaRota tela={Tela} aceitas={aceitas} fixas={fixas} />
      </Suspense>
    }
  />
);

/** Use dentro de <Routes>: {rotasEduSolos} */
export const rotasEduSolos = [
  <Route key="casca" element={<Casca />}>
    {tela(ROTAS.inicio, Inicio, ['modelo'])}
    {tela(ROTAS.aprender, Aprender, ['parte'])}
    {tela(ROTAS.aprenderIndices, AprenderIndices, ['parte'])}
    <Route key="assunto" path="/aprender/:id" element={<EmBreve />} />
    <Route key="sobre" path={ROTAS.sobre} element={<Sobre />} />
    <Route key="nada" path="*" element={<NaoEncontrada />} />
    {tela(ROTAS.calcular, Calcular)}
    {tela(ROTAS.ensaiar, Ensaiar)}
    {tela(ROTAS.indices, IndicesLimites, ['exemplo', 'etapa'], vazia)}
    {tela(ROTAS.granulometria, Granulometria, ['exemplo', 'modo', 'etapa'], vazia)}
    {tela(ROTAS.compactacao, Compactacao, ['exemplo'], vazia)}
    {tela(ROTAS.tensoes, Tensoes, ['exemplo'], vazia)}
    {tela(ROTAS.acrescimo, Acrescimo, ['exemplo'], vazia)}
    {tela(ROTAS.recalque, Recalque, ['exemplo'], vazia)}
  </Route>,
];
