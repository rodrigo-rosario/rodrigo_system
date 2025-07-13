import { supabase } from "@/integrations/supabase/client";

export const useSystemLogger = () => {
  const logAction = async (
    action: string,
    description?: string,
    details?: any
  ) => {
    try {
      await supabase.rpc('log_system_action', {
        _action: action,
        _description: description || null,
        _details: details || null
      });
    } catch (error) {
      console.error('Erro ao registrar log:', error);
    }
  };

  // Funções específicas para ações comuns
  const logImport = (details?: any) => 
    logAction('IMPORT_DATA', 'Dados importados no sistema', details);

  const logExport = (details?: any) => 
    logAction('EXPORT_DATA', 'Dados exportados do sistema', details);

  const logDelete = (description?: string, details?: any) => 
    logAction('DELETE_DATA', description || 'Dados excluídos', details);

  const logHygiene = (details?: any) => 
    logAction('HYGIENE', 'Processo de higienização executado', details);

  const logCreateView = (description?: string, details?: any) => 
    logAction('CREATE_VIEW', description || 'Nova visão criada', details);

  const logManualData = (description?: string, details?: any) => 
    logAction('MANUAL_DATA', description || 'Dados manuais inseridos', details);

  const logCreateStrategy = (strategyName?: string, details?: any) => 
    logAction('CREATE_STRATEGY', `Estratégia criada: ${strategyName}`, details);

  const logDeleteStrategy = (strategyName?: string, details?: any) => 
    logAction('DELETE_STRATEGY', `Estratégia excluída: ${strategyName}`, details);

  const logCreateTemplate = (templateName?: string, details?: any) => 
    logAction('CREATE_TEMPLATE', `Template criado: ${templateName}`, details);

  const logDeleteTemplate = (templateName?: string, details?: any) => 
    logAction('DELETE_TEMPLATE', `Template excluído: ${templateName}`, details);

  const logLogin = () => 
    logAction('LOGIN', 'Usuário fez login no sistema');

  const logLogout = () => 
    logAction('LOGOUT', 'Usuário fez logout do sistema');

  return {
    logAction,
    logImport,
    logExport,
    logDelete,
    logHygiene,
    logCreateView,
    logManualData,
    logCreateStrategy,
    logDeleteStrategy,
    logCreateTemplate,
    logDeleteTemplate,
    logLogin,
    logLogout
  };
};