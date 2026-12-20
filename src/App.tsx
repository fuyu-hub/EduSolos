import { lazy, useEffect } from "react";
import { HelmetProvider } from "react-helmet-async";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Layout } from "@/componentes/base/LayoutPrincipal";
import { ErrorBoundary } from "@/componentes/base/FronteiraErro";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { SettingsProvider } from "@/contexts/SettingsContext";
import { WelcomeDialog } from "@/componentes/base/DialogoBoasVindas";
import ScrollToTop from "@/componentes/base/ScrollParaTopo";

// Lazy loading de páginas para melhor performance
// Páginas principais (carregamento imediato)
import NotFound from "./modulos/paginas-extras/NotFound";

const Granulometria = lazy(() => import("./modulos/granulometria/pagina"));
const GranulometriaLab = lazy(() => import("./modulos/granulometrialab/pagina"));
const Compactacao = lazy(() => import("./modulos/compactacao/pagina"));
const TensoesGeostaticas = lazy(() => import("./modulos/tensoes-geostaticas/pagina"));
const AcrescimoTensoes = lazy(() => import("./pages/AcrescimoTensoes"));
const RecalqueAdensamento = lazy(() => import("./pages/RecalqueAdensamento"));
const Caracterizacao = lazy(() => import("./modulos/indiceslimites/pagina"));

// Páginas de Acréscimo de Tensões (lazy loading)
const Boussinesq = lazy(() => import("./pages/acrescimo-tensoes/Boussinesq"));
const Love = lazy(() => import("./pages/acrescimo-tensoes/Love"));
const Carothers = lazy(() => import("./pages/acrescimo-tensoes/Carothers"));
const Newmark = lazy(() => import("./pages/acrescimo-tensoes/Newmark"));

// Páginas auxiliares (lazy loading)
const Educacional = lazy(() => import("./modulos/paginas-extras/Educacional"));
const About = lazy(() => import("./modulos/paginas-extras/About"));
const Dashboard = lazy(() => import("./modulos/paginas-extras/Dashboard"));

import { MobileBlocker } from "@/componentes/base/BloqueioMobile";
import { useIsMobile } from "@/hooks/use-mobile";

// Componente interno para rotas e notificações
const AppContent = () => {
  const isMobile = useIsMobile();

  // Mostrar notificação se o app foi atualizado
  useEffect(() => {
    const wasUpdated = sessionStorage.getItem("edusolo-app-updated");
    if (wasUpdated) {
      // Importar toast dinamicamente para evitar problemas de circular dependency
      import("sonner").then(({ toast }) => {
        toast.info("App atualizado!", {
          description: "Algumas configurações foram resetadas para garantir compatibilidade.",
          duration: 5000,
        });
      });
      // Remover flag para não mostrar novamente
      sessionStorage.removeItem("edusolo-app-updated");
    }
  }, []);

  if (isMobile) {
    return <MobileBlocker />;
  }

  return (
    <Routes>
      {/* Rotas com Layout compartilhado (Suspense único em volta do Outlet) */}
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/indices-limites" element={<Caracterizacao />} />
        <Route path="/granulometria" element={<Granulometria />} />
        <Route path="/granulometria-lab" element={<GranulometriaLab />} />
        <Route path="/compactacao" element={<Compactacao />} />
        <Route path="/tensoes" element={<TensoesGeostaticas />} />
        <Route path="/acrescimo-tensoes" element={<AcrescimoTensoes />} />
        <Route path="/acrescimo-tensoes/boussinesq" element={<Boussinesq />} />
        <Route path="/acrescimo-tensoes/love" element={<Love />} />
        <Route path="/acrescimo-tensoes/carothers" element={<Carothers />} />
        <Route path="/acrescimo-tensoes/newmark" element={<Newmark />} />
        <Route path="/recalque-adensamento" element={<RecalqueAdensamento />} />
        <Route path="/educacional" element={<Educacional />} />
        <Route path="/about" element={<About />} />
      </Route>

      {/* Redirects de rotas antigas e aliases */}
      <Route path="/modulos" element={<Navigate to="/dashboard" replace />} />
      <Route path="/indices-fisicos" element={<Navigate to="/indices-limites" replace />} />
      <Route path="/limites-consistencia" element={<Navigate to="/indices-limites" replace />} />

      {/* Rota 404 - sem lazy loading */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <ErrorBoundary>
    <HelmetProvider>
      <SettingsProvider>
        <ThemeProvider>
          <TooltipProvider>
            <Sonner />
            <WelcomeDialog />
            <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
              <ScrollToTop />
              <AppContent />
            </BrowserRouter>
          </TooltipProvider>
        </ThemeProvider>
      </SettingsProvider>
    </HelmetProvider>
  </ErrorBoundary>
);

export default App;
