import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './AuthContext';
import { useToast } from '@/hooks/use-toast';

export interface ActionCampaign {
  id: string;
  name: string;
  color: string;
  delay_min?: number;
  delay_max?: number;
  value_min?: number;
  value_max?: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ActionScheduleItem {
  id: string;
  date: string;
  tag_type: 'delay' | 'campaign';
  tag_id: string;
  tag_label: string;
  tag_color: string;
  campaign_id?: string;
  created_by: string;
  created_at: string;
}

export interface ActionComment {
  id: string;
  date: string;
  content: string;
  author_id: string;
  created_at: string;
  updated_at: string;
  // Campos derivados do join com profiles
  author_name?: string;
  author_avatar?: string;
}

interface ActionPlanningContextType {
  campaigns: ActionCampaign[];
  scheduleItems: ActionScheduleItem[];
  comments: ActionComment[];
  loading: boolean;
  
  // Campanhas
  loadCampaigns: () => Promise<void>;
  createCampaign: (campaign: Omit<ActionCampaign, 'id' | 'created_by' | 'created_at' | 'updated_at'>) => Promise<ActionCampaign | null>;
  
  // Agendamentos
  loadScheduleItems: () => Promise<void>;
  addScheduleItem: (item: Omit<ActionScheduleItem, 'id' | 'created_by' | 'created_at'>) => Promise<ActionScheduleItem | null>;
  removeScheduleItem: (id: string) => Promise<void>;
  getScheduleItemsByDate: (date: string) => ActionScheduleItem[];
  
  // Comentários
  loadComments: () => Promise<void>;
  addComment: (date: string, content: string) => Promise<ActionComment | null>;
  updateComment: (id: string, content: string) => Promise<void>;
  deleteComment: (id: string) => Promise<void>;
  getCommentsByDate: (date: string) => ActionComment[];
  
  // Refresh manual
  refreshAllData: () => Promise<void>;
}

const ActionPlanningContext = createContext<ActionPlanningContextType | undefined>(undefined);

export const useActionPlanning = () => {
  const context = useContext(ActionPlanningContext);
  if (!context) {
    throw new Error('useActionPlanning must be used within an ActionPlanningProvider');
  }
  return context;
};

interface ActionPlanningProviderProps {
  children: ReactNode;
}

export const ActionPlanningProvider: React.FC<ActionPlanningProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [campaigns, setCampaigns] = useState<ActionCampaign[]>([]);
  const [scheduleItems, setScheduleItems] = useState<ActionScheduleItem[]>([]);
  const [comments, setComments] = useState<ActionComment[]>([]);
  const [loading, setLoading] = useState(false);

  // Carregar campanhas
  const loadCampaigns = async () => {
    console.log('🔄 Carregando campanhas de ações');
    try {
      const { data, error } = await supabase
        .from('action_campaigns')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('❌ Erro ao carregar campanhas:', error);
        throw error;
      }

      console.log('✅ Campanhas carregadas:', data?.length || 0, 'registros');
      setCampaigns(data || []);
    } catch (error) {
      console.error('Erro ao carregar campanhas:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar as campanhas",
        variant: "destructive"
      });
    }
  };

  // Criar campanha - DADOS GLOBAIS - não vinculados a usuário específico
  const createCampaign = async (campaign: Omit<ActionCampaign, 'id' | 'created_by' | 'created_at' | 'updated_at'>): Promise<ActionCampaign | null> => {
    if (!user) return null;

    console.log('📝 Criando nova campanha (COLABORATIVA):', campaign);
    try {
      const { data, error } = await supabase
        .from('action_campaigns')
        .insert({
          ...campaign,
          created_by: null // DADOS GLOBAIS - não vinculados a usuário específico
        })
        .select()
        .single();

      if (error) {
        console.error('❌ Erro ao criar campanha:', error);
        throw error;
      }

      console.log('✅ Campanha criada:', data);
      setCampaigns(prev => [data, ...prev]);
      
      toast({
        title: "Campanha criada!",
        description: `"${campaign.name}" foi adicionada às campanhas disponíveis`
      });

      return data;
    } catch (error) {
      console.error('Erro ao criar campanha:', error);
      toast({
        title: "Erro",
        description: "Não foi possível criar a campanha",
        variant: "destructive"
      });
      return null;
    }
  };

  // Carregar agendamentos
  const loadScheduleItems = async () => {
    console.log('🔄 Carregando agendamentos de ações');
    try {
      const { data, error } = await supabase
        .from('action_schedule')
        .select('*')
        .order('date', { ascending: true });

      if (error) {
        console.error('❌ Erro ao carregar agendamentos:', error);
        throw error;
      }

      console.log('✅ Agendamentos carregados:', data?.length || 0, 'registros');
      setScheduleItems((data || []) as ActionScheduleItem[]);
    } catch (error) {
      console.error('Erro ao carregar agendamentos:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os agendamentos",
        variant: "destructive"
      });
    }
  };

  // Adicionar agendamento - DADOS GLOBAIS - não vinculados a usuário específico
  const addScheduleItem = async (item: Omit<ActionScheduleItem, 'id' | 'created_by' | 'created_at'>): Promise<ActionScheduleItem | null> => {
    if (!user) return null;

    console.log('📅 Adicionando agendamento (COLABORATIVO):', item);
    try {
      const { data, error } = await supabase
        .from('action_schedule')
        .insert({
          ...item,
          created_by: null // DADOS GLOBAIS - não vinculados a usuário específico
        })
        .select()
        .single();

      if (error) {
        console.error('❌ Erro ao adicionar agendamento:', error);
        throw error;
      }

      console.log('✅ Agendamento adicionado:', data);
      setScheduleItems(prev => [...prev, data as ActionScheduleItem]);
      
      return data as ActionScheduleItem;
    } catch (error) {
      console.error('Erro ao adicionar agendamento:', error);
      toast({
        title: "Erro",
        description: "Não foi possível adicionar o agendamento",
        variant: "destructive"
      });
      return null;
    }
  };

  // Remover agendamento
  const removeScheduleItem = async (id: string) => {
    console.log('🗑️ Removendo agendamento:', id);
    try {
      const { error } = await supabase
        .from('action_schedule')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('❌ Erro ao remover agendamento:', error);
        throw error;
      }

      console.log('✅ Agendamento removido');
      setScheduleItems(prev => prev.filter(item => item.id !== id));
      
    } catch (error) {
      console.error('Erro ao remover agendamento:', error);
      toast({
        title: "Erro",
        description: "Não foi possível remover o agendamento",
        variant: "destructive"
      });
    }
  };

  // Obter agendamentos por data
  const getScheduleItemsByDate = (date: string): ActionScheduleItem[] => {
    return scheduleItems.filter(item => item.date === date);
  };

  // Carregar comentários
  const loadComments = async () => {
    console.log('🔄 Carregando comentários de ações');
    try {
      const { data: commentsData, error } = await supabase
        .from('action_comments')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) {
        console.error('❌ Erro ao carregar comentários:', error);
        throw error;
      }

      // Buscar informações dos perfis separadamente
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('user_id, full_name, avatar_url');

      const profilesMap = new Map(profilesData?.map(p => [p.user_id, p]) || []);

      // Mapear dados com informações do perfil
      const commentsWithAuthor = commentsData?.map(comment => {
        const profile = profilesMap.get(comment.author_id);
        return {
          ...comment,
          author_name: profile?.full_name || 'Usuário',
          author_avatar: profile?.avatar_url
        };
      }) || [];

      console.log('✅ Comentários carregados:', commentsWithAuthor.length, 'registros');
      setComments(commentsWithAuthor);
    } catch (error) {
      console.error('Erro ao carregar comentários:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os comentários",
        variant: "destructive"
      });
    }
  };

  // Adicionar comentário - DADOS GLOBAIS - comentários públicos para todos
  const addComment = async (date: string, content: string): Promise<ActionComment | null> => {
    if (!user) return null;

    console.log('💬 Adicionando comentário (PÚBLICO/COLABORATIVO):', { date, content });
    try {
      const { data, error } = await supabase
        .from('action_comments')
        .insert({
          date,
          content,
          author_id: user.id // Mantém author_id apenas para mostrar quem comentou, mas dados são públicos
        })
        .select()
        .single();

      if (error) {
        console.error('❌ Erro ao adicionar comentário:', error);
        throw error;
      }

      // Buscar informações do perfil do usuário atual
      const { data: profileData } = await supabase
        .from('profiles')
        .select('full_name, avatar_url')
        .eq('user_id', user.id)
        .single();

      const commentWithAuthor = {
        ...data,
        author_name: profileData?.full_name || 'Usuário',
        author_avatar: profileData?.avatar_url
      };

      console.log('✅ Comentário adicionado:', commentWithAuthor);
      setComments(prev => [...prev, commentWithAuthor]);
      
      toast({
        title: "Comentário adicionado",
        description: "Seu comentário foi salvo com sucesso"
      });

      return commentWithAuthor;
    } catch (error) {
      console.error('Erro ao adicionar comentário:', error);
      toast({
        title: "Erro",
        description: "Não foi possível adicionar o comentário",
        variant: "destructive"
      });
      return null;
    }
  };

  // Atualizar comentário
  const updateComment = async (id: string, content: string) => {
    console.log('✏️ Atualizando comentário:', { id, content });
    try {
      const { error } = await supabase
        .from('action_comments')
        .update({ content })
        .eq('id', id);

      if (error) {
        console.error('❌ Erro ao atualizar comentário:', error);
        throw error;
      }

      console.log('✅ Comentário atualizado');
      setComments(prev => prev.map(comment => 
        comment.id === id 
          ? { ...comment, content, updated_at: new Date().toISOString() }
          : comment
      ));
      
      toast({
        title: "Comentário atualizado",
        description: "As alterações foram salvas"
      });
    } catch (error) {
      console.error('Erro ao atualizar comentário:', error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o comentário",
        variant: "destructive"
      });
    }
  };

  // Deletar comentário
  const deleteComment = async (id: string) => {
    console.log('🗑️ Deletando comentário:', id);
    try {
      const { error } = await supabase
        .from('action_comments')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('❌ Erro ao deletar comentário:', error);
        throw error;
      }

      console.log('✅ Comentário deletado');
      setComments(prev => prev.filter(comment => comment.id !== id));
      
      toast({
        title: "Comentário excluído",
        description: "O comentário foi removido"
      });
    } catch (error) {
      console.error('Erro ao deletar comentário:', error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir o comentário",
        variant: "destructive"
      });
    }
  };

  // Obter comentários por data
  const getCommentsByDate = (date: string): ActionComment[] => {
    return comments.filter(comment => comment.date === date);
  };

  // Carregar dados iniciais - ACESSO COLABORATIVO TOTAL
  useEffect(() => {
    setLoading(true);
    Promise.all([
      loadCampaigns(),
      loadScheduleItems(),
      loadComments()
    ]).finally(() => setLoading(false));
  }, []); // Remove dependência do user - dados são acessíveis para todos usuários autenticados

  // Refresh automático quando o usuário volta para a página (visibility change)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        console.log('🔄 Página visível novamente, recarregando dados de ações...');
        Promise.all([
          loadCampaigns(),
          loadScheduleItems(),
          loadComments()
        ]);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Adicionar função para refresh manual
  const refreshAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadCampaigns(),
        loadScheduleItems(),
        loadComments()
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ActionPlanningContext.Provider
      value={{
        campaigns,
        scheduleItems,
        comments,
        loading,
        loadCampaigns,
        createCampaign,
        loadScheduleItems,
        addScheduleItem,
        removeScheduleItem,
        getScheduleItemsByDate,
        loadComments,
        addComment,
        updateComment,
        deleteComment,
        getCommentsByDate,
        refreshAllData,
      }}
    >
      {children}
    </ActionPlanningContext.Provider>
  );
};