import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DataProvider } from "./contexts/DataContext";
import { AuthProvider } from "./contexts/AuthContext";
import { MaioresValoresProvider } from "./contexts/MaioresValoresContext";
import { UpdateDateTimeProvider } from "./contexts/UpdateDateTimeContext";
import { ActionPlanningProvider } from "./contexts/ActionPlanningContext";
import { Layout } from "./components/Layout";
import ErrorBoundary from "./components/ErrorBoundary";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import AnalyticsDashboard from "./pages/AnalyticsDashboard";
import { MaioresValoresLayout } from "./pages/maiores-valores/MaioresValoresLayout";
import GestaoPessoas from "./pages/GestaoPessoas";
import DashboardGestaoDemandas from "./pages/gestao-demandas/Dashboard";
import GestaoDemandas from "./pages/gestao-demandas/GestaoDemandas";
import ColaboradorDetalhes from "./pages/gestao-demandas/ColaboradorDetalhes";
import Projetos from "./pages/gestao-demandas/Projetos";
import { GestaoDemandasLayout } from "./pages/gestao-demandas/GestaoDemandasLayout";
import MaioresValoresImportacao from "./pages/maiores-valores/Importacao";
import MaioresValoresRelatorios from "./pages/maiores-valores/Relatorios";
import MaioresValoresHistorico from "./pages/maiores-valores/Historico";
import MaioresValoresDashboard from "./pages/maiores-valores/Dashboard";
import ImportData from "./pages/ImportData";
import Search from "./pages/Search";
import DataView from "./pages/DataView";
import Hygiene from "./pages/Hygiene";
import Dispatch from "./pages/Dispatch";
import Messages from "./pages/Messages";
import Strategies from "./pages/Strategies";
import Reports from "./pages/Reports";
import Analytics from "./pages/Analytics";
import ConfiguracaoLayout from "./pages/configuracao/ConfiguracaoLayout";
import DataAtualizacao from "./pages/configuracao/DataAtualizacao";
import ApiLemit from "./pages/configuracao/ApiLemit";
import BlockList from "./pages/configuracao/BlockList";
import RegistroDados from "./pages/configuracao/RegistroDados";
import RegistrosEnvio from "./pages/configuracao/RegistrosEnvio";
import HistoricoImportacoes from "./pages/configuracao/HistoricoImportacoes";
import GestaoAcesso from "./pages/configuracao/GestaoAcesso";
import Logs from "./pages/configuracao/Logs";
import ActionPlanning from "./pages/ActionPlanning";
import NotFound from "./pages/NotFound";
import Templates from "./pages/Templates";
import Auth from "./pages/Auth";
import Profile from "./pages/Profile";
import HistoricoDados from "./pages/HistoricoDados";
import { ProtectedRoute } from "./components/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <DataProvider>
            <MaioresValoresProvider>
              <UpdateDateTimeProvider>
                <ActionPlanningProvider>
                  <BrowserRouter>
                    <Layout>
                      <Routes>
                        <Route path="/auth" element={<Auth />} />
                        <Route path="/" element={<Home />} />
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/gestao-acoes" element={<AnalyticsDashboard />} />
                        <Route path="/maiores-valores/*" element={
                          <ProtectedRoute requiresInternalUser={true}>
                            <MaioresValoresLayout>
                              <Routes>
                                <Route index element={<MaioresValoresDashboard />} />
                                <Route path="importacao" element={<MaioresValoresImportacao />} />
                                <Route path="relatorios" element={<MaioresValoresRelatorios />} />
                                <Route path="historico" element={<MaioresValoresHistorico />} />
                              </Routes>
                            </MaioresValoresLayout>
                          </ProtectedRoute>
                        } />
                        <Route path="/gestao-pessoas/*" element={<GestaoPessoas />} />
                        <Route path="/gestao-demandas/*" element={
                          <GestaoDemandasLayout>
                            <Routes>
                              <Route index element={<DashboardGestaoDemandas />} />
                              <Route path="demandas" element={<GestaoDemandas />} />
                              <Route path="projetos" element={<Projetos />} />
                              <Route path="colaborador/:id" element={<ColaboradorDetalhes />} />
                            </Routes>
                          </GestaoDemandasLayout>
                        } />
                        <Route path="/import" element={<ImportData />} />
                        <Route path="/search" element={<Search />} />
                        <Route path="/data" element={<DataView />} />
                        <Route path="/hygiene" element={<Hygiene />} />
                        <Route path="/dispatch" element={<Dispatch />} />
                        <Route path="/messages" element={<Messages />} />
                        <Route path="/strategies" element={<Strategies />} />
                        <Route path="/templates" element={<Templates />} />
                        <Route path="/reports" element={<Reports />} />
                        <Route path="/analytics" element={<Analytics />} />
                        <Route path="/configuracao/*" element={
                          <ProtectedRoute requiresInternalUser={true}>
                            <ConfiguracaoLayout />
                          </ProtectedRoute>
                        }>
                          <Route path="data-atualizacao" element={<DataAtualizacao />} />
                          <Route path="api-lemit" element={<ApiLemit />} />
                          <Route path="block-list" element={<BlockList />} />
                          <Route path="registro-dados" element={<RegistroDados />} />
                          <Route path="registros-envio" element={<RegistrosEnvio />} />
                          <Route path="historico-importacoes" element={<HistoricoImportacoes />} />
                          <Route path="gestao-acesso" element={<GestaoAcesso />} />
                          <Route path="logs" element={<Logs />} />
                        </Route>
                        <Route path="/planning" element={<ActionPlanning />} />
                        <Route path="/historico-dados" element={<HistoricoDados />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </Layout>
                    <Toaster />
                    <Sonner />
                  </BrowserRouter>
                </ActionPlanningProvider>
              </UpdateDateTimeProvider>
            </MaioresValoresProvider>
          </DataProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
