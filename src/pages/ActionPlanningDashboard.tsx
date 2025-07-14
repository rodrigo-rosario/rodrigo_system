import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, MessageSquare, AlertTriangle, FileText, CheckCircle, Send, Eye, MousePointer, Calendar, Target } from "lucide-react";
import { useActionPlanning } from "@/contexts/ActionPlanningContext";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import GestaoAcoesUpdateDateTime from "@/components/GestaoAcoesUpdateDateTime";

export default function ActionPlanningDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    campaigns, 
    scheduleItems, 
    comments, 
    loading,
    loadCampaigns,
    loadScheduleItems,
    loadComments
  } = useActionPlanning();

  // Se não estiver autenticado, será redirecionado pelo Layout
  if (!user) {
    return null;
  }

  // Carregar dados ao montar
  useEffect(() => {
    if (user) {
      loadCampaigns();
      loadScheduleItems();
      loadComments();
    }
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  // Calcular métricas do módulo de gestão de ações
  const totalCampaigns = campaigns.length;
  const totalScheduledItems = scheduleItems.length;
  const totalComments = comments.length;
  
  // Agendamentos próximos (próximos 7 dias)
  const today = new Date();
  const nextWeek = new Date(today);
  nextWeek.setDate(today.getDate() + 7);
  
  const upcomingSchedules = scheduleItems.filter(item => {
    const itemDate = new Date(item.date);
    return itemDate >= today && itemDate <= nextWeek;
  });

  // Agrupar agendamentos por data
  const schedulesByDate = scheduleItems.reduce((acc, item) => {
    const date = item.date;
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(item);
    return acc;
  }, {} as Record<string, typeof scheduleItems>);

  // Cards específicos do módulo de gestão de ações
  const actionCards = [
    {
      title: "Campanhas Ativas",
      value: totalCampaigns.toString(),
      description: "Total de campanhas criadas",
      icon: Target,
      color: "text-primary",
      onClick: () => navigate('/action-planning'),
      clickable: true
    },
    {
      title: "Agendamentos",
      value: totalScheduledItems.toString(),
      description: "Total de tags agendadas",
      icon: Calendar,
      color: "text-success",
      onClick: () => navigate('/action-planning'),
      clickable: true
    },
    {
      title: "Próximos 7 dias",
      value: upcomingSchedules.length.toString(),
      description: "Agendamentos próximos",
      icon: AlertTriangle,
      color: "text-warning",
      onClick: () => navigate('/action-planning'),
      clickable: true
    },
    {
      title: "Comentários",
      value: totalComments.toString(),
      description: "Total de anotações",
      icon: MessageSquare,
      color: "text-info",
      onClick: () => navigate('/action-planning'),
      clickable: true
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Dashboard - Gestão de Ações
            </h1>
            <p className="text-muted-foreground">
              Visão geral do planejamento e execução de ações
            </p>
          </div>
          
          {/* Data de atualização no canto superior direito */}
          <div className="flex flex-col items-end gap-2">
            <GestaoAcoesUpdateDateTime />
          </div>
        </div>
      </div>

      {/* Cards de métricas específicas do módulo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {actionCards.map((card, index) => (
          <Card 
            key={index} 
            className={`bg-gradient-card border-0 shadow-custom-sm hover:shadow-custom-md transition-all duration-300 ${
              card.clickable ? 'cursor-pointer hover:scale-105' : ''
            }`}
            onClick={card.clickable ? card.onClick : undefined}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <card.icon className={`h-4 w-4 ${card.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground mb-1">
                {card.value}
              </div>
              <p className="text-xs text-muted-foreground">
                {card.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Agendamentos próximos */}
      {upcomingSchedules.length > 0 && (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Agendamentos Próximos
            </CardTitle>
            <CardDescription>
              Próximos 7 dias com agendamentos
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingSchedules.slice(0, 5).map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.tag_color }} />
                    <div>
                      <p className="font-medium text-sm">{item.tag_label}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(item.date).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {item.tag_type === 'delay' ? 'Faixa de Atraso' : 'Campanha'}
                  </Badge>
                </div>
              ))}
            </div>
            {upcomingSchedules.length > 5 && (
              <div className="mt-4 text-center">
                <Button variant="outline" size="sm" onClick={() => navigate('/action-planning')}>
                  Ver todos os agendamentos
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Resumo das campanhas */}
      {campaigns.length > 0 && (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Campanhas Recentes
            </CardTitle>
            <CardDescription>
              Campanhas criadas recentemente
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {campaigns.slice(0, 3).map((campaign) => (
                <div key={campaign.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: campaign.color }} />
                    <div>
                      <p className="font-medium text-sm">{campaign.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Criada em {new Date(campaign.created_at).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    {campaign.delay_min && campaign.delay_max && (
                      <p className="text-xs text-muted-foreground">
                        {campaign.delay_min}-{campaign.delay_max} dias
                      </p>
                    )}
                    {campaign.value_min && campaign.value_max && (
                      <p className="text-xs text-muted-foreground">
                        R$ {campaign.value_min}-{campaign.value_max}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {campaigns.length > 3 && (
              <div className="mt-4 text-center">
                <Button variant="outline" size="sm" onClick={() => navigate('/action-planning')}>
                  Ver todas as campanhas
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Estado vazio se não houver dados */}
      {campaigns.length === 0 && scheduleItems.length === 0 && !loading && (
        <Card className="bg-gradient-card border-0 shadow-custom-sm">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Target className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Nenhuma ação planejada</h3>
            <p className="text-muted-foreground text-center mb-4">
              Comece criando campanhas e agendando suas ações estratégicas
            </p>
            <Button onClick={() => navigate('/action-planning')} className="bg-gradient-primary text-white">
              Ir para Planejamento de Ações
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}