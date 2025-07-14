import { Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import { AccessRestricted } from '@/components/AccessRestricted';
import { GestaoPessoasLayout } from './gestao-pessoas/GestaoPessoasLayout';
import { Inicio } from './gestao-pessoas/Inicio';
import { Ferias } from './gestao-pessoas/Ferias';
import { DayOff } from './gestao-pessoas/DayOff';
import { Aniversarios } from './gestao-pessoas/Aniversarios';
import { Configuracoes } from './gestao-pessoas/Configuracoes';
import { FichaPessoa } from './gestao-pessoas/FichaPessoa';

export default function GestaoPessoas() {
  const { user } = useAuth();

  // Verificar se o usuário tem email @cayena.com
  const isCayenaUser = user?.email?.includes('@cayena.com');

  if (!isCayenaUser) {
    return <AccessRestricted />;
  }

  return (
    <ProtectedRoute requiresInternalUser>
      <GestaoPessoasLayout>
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/pessoa/:id" element={<FichaPessoa />} />
          <Route path="/ferias" element={<Ferias />} />
          <Route path="/day-off" element={<DayOff />} />
          <Route path="/aniversarios" element={<Aniversarios />} />
          <Route path="/configuracoes" element={<Configuracoes />} />
        </Routes>
      </GestaoPessoasLayout>
    </ProtectedRoute>
  );
}