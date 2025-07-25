import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface ConsentData {
  email: string;
  name?: string;
  consentType: 'data_processing' | 'marketing' | 'communication';
  purpose: string;
  consented: boolean;
  context?: string;
}

export interface LGPDRequest {
  requesterName: string;
  requesterEmail: string;
  requesterCpf?: string;
  requestType: 'deletion' | 'correction' | 'export' | 'access';
  description?: string;
  requestedData?: any;
}

export const useLGPD = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const recordConsent = useCallback(async (consentData: ConsentData) => {
    console.log('🔄 Iniciando registro de consentimento...', consentData);
    setLoading(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      console.log('👤 Dados do usuário obtidos:', userData);
      
      const insertData = {
        user_id: userData.user?.id || null,
        email: consentData.email,
        name: consentData.name,
        consent_type: consentData.consentType,
        purpose: consentData.purpose,
        consented: consentData.consented,
        context: consentData.context || 'app_usage',
        ip_address: null, // Could be captured with external service
        user_agent: navigator.userAgent
      };
      
      console.log('📝 Dados que serão inseridos:', insertData);
      
      const { error } = await supabase
        .from('lgpd_consents')
        .insert(insertData);

      if (error) {
        console.error('Erro ao inserir consentimento:', error);
        throw error;
      }

      console.log('Consentimento inserido com sucesso, registrando log...');

      // Log the consent action (não bloquear se falhar)
      try {
        const { error: logError } = await supabase.rpc('log_lgpd_action', {
          _data_subject_email: consentData.email,
          _action_type: consentData.consented ? 'consent_given' : 'consent_revoked',
          _description: `Consentimento ${consentData.consented ? 'concedido' : 'revogado'} para ${consentData.purpose}`,
          _table_affected: 'lgpd_consents',
          _metadata: { 
            consent_type: consentData.consentType,
            context: consentData.context 
          }
        });
        
        if (logError) {
          console.error('Erro ao registrar log LGPD (não crítico):', logError);
        } else {
          console.log('Log LGPD registrado com sucesso');
        }
      } catch (logError) {
        console.error('Erro ao chamar função de log LGPD (não crítico):', logError);
      }

      toast({
        title: "Consentimento registrado",
        description: `Seu consentimento foi ${consentData.consented ? 'concedido' : 'revogado'} com sucesso.`,
      });

      return true;
    } catch (error: any) {
      console.error('Erro ao registrar consentimento:', error);
      toast({
        title: "Erro",
        description: "Erro ao registrar consentimento. Tente novamente.",
        variant: "destructive",
      });
      return false;
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const requestDataAction = useCallback(async (request: LGPDRequest) => {
    setLoading(true);
    try {
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 15); // 15 dias para resposta conforme LGPD

      const { error } = await supabase
        .from('lgpd_requests')
        .insert({
          requester_name: request.requesterName,
          requester_email: request.requesterEmail,
          requester_cpf: request.requesterCpf,
          request_type: request.requestType,
          description: request.description,
          requested_data: request.requestedData,
          expires_at: expiresAt.toISOString()
        });

      if (error) throw error;

      // Log the request
      await supabase.rpc('log_lgpd_action', {
        _data_subject_email: request.requesterEmail,
        _data_subject_cpf: request.requesterCpf,
        _action_type: `${request.requestType}_requested`,
        _description: `Solicitação de ${request.requestType} de dados pessoais`,
        _table_affected: 'lgpd_requests',
        _metadata: { 
          request_type: request.requestType,
          description: request.description 
        }
      });

      toast({
        title: "Solicitação enviada",
        description: "Sua solicitação foi enviada com sucesso. Responderemos em até 15 dias.",
      });

      return true;
    } catch (error: any) {
      console.error('Erro ao enviar solicitação:', error);
      toast({
        title: "Erro",
        description: "Erro ao enviar solicitação. Tente novamente.",
        variant: "destructive",
      });
      return false;
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const getUserConsents = useCallback(async (email: string) => {
    try {
      const { data, error } = await supabase
        .from('lgpd_consents')
        .select('*')
        .eq('email', email)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao buscar consentimentos:', error);
      return [];
    }
  }, []);

  const revokeConsent = useCallback(async (consentId: string, email: string) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('lgpd_consents')
        .update({ 
          consented: false,
          revoked_date: new Date().toISOString()
        })
        .eq('id', consentId);

      if (error) throw error;

      // Log the revocation
      await supabase.rpc('log_lgpd_action', {
        _data_subject_email: email,
        _action_type: 'consent_revoked',
        _description: 'Consentimento revogado pelo usuário',
        _table_affected: 'lgpd_consents',
        _record_id: consentId
      });

      toast({
        title: "Consentimento revogado",
        description: "Seu consentimento foi revogado com sucesso.",
      });

      return true;
    } catch (error: any) {
      console.error('Erro ao revogar consentimento:', error);
      toast({
        title: "Erro",
        description: "Erro ao revogar consentimento. Tente novamente.",
        variant: "destructive",
      });
      return false;
    } finally {
      setLoading(false);
    }
  }, [toast]);

  return {
    loading,
    recordConsent,
    requestDataAction,
    getUserConsents,
    revokeConsent
  };
};