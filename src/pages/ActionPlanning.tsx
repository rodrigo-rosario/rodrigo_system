import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar, ChevronLeft, ChevronRight, Clock, MessageSquare, Target, Plus, Edit2, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

interface ScheduledTag {
  id: string;
  label: string;
  type: 'delay' | 'campaign';
  color: string;
}

interface Comment {
  id: string;
  content: string;
  authorId: string;
  authorName: string;
  authorAvatar: string | null;
  createdAt: Date;
  updatedAt: Date;
}

interface DayData {
  date: Date;
  scheduledTags: ScheduledTag[];
  comments: Comment[];
}

const defaultTags: ScheduledTag[] = [
  { id: 'd1-7', label: 'D1-7', type: 'delay', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  { id: 'd8-30', label: 'D8-30', type: 'delay', color: 'bg-green-100 text-green-800 border-green-200' },
  { id: 'd31-60', label: 'D31-60', type: 'delay', color: 'bg-orange-100 text-orange-800 border-orange-200' },
  { id: 'd61-120', label: 'D61-120', type: 'delay', color: 'bg-red-100 text-red-800 border-red-200' },
  { id: 'd121-999', label: 'D121+', type: 'delay', color: 'bg-purple-100 text-purple-800 border-purple-200' },
];

export default function ActionPlanning() {
  const { user, profile } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month' | 'year'>('month');
  const [draggedTag, setDraggedTag] = useState<ScheduledTag | null>(null);
  const [monthData, setMonthData] = useState<Record<string, DayData>>({});
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [customTags, setCustomTags] = useState<ScheduledTag[]>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newCampaignName, setNewCampaignName] = useState("");
  const [delayMin, setDelayMin] = useState("");
  const [delayMax, setDelayMax] = useState("");
  const [valueMin, setValueMin] = useState("");
  const [valueMax, setValueMax] = useState("");
  const [selectedColor, setSelectedColor] = useState("#3b82f6");
  const [newComment, setNewComment] = useState("");
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editCommentText, setEditCommentText] = useState("");
  const { toast } = useToast();

  const colorPalette = [
    "#3b82f6", "#ef4444", "#10b981", "#f59e0b", 
    "#8b5cf6", "#ec4899", "#06b6d4", "#84cc16",
    "#f97316", "#6366f1", "#14b8a6", "#eab308"
  ];

  // Gerar dados para visualização
  const getViewData = (date: Date, mode: 'day' | 'week' | 'month' | 'year') => {
    const year = date.getFullYear();
    const month = date.getMonth();
    
    if (mode === 'day') {
      return [{ date: new Date(date), isCurrentMonth: true }];
    }
    
    if (mode === 'week') {
      const startOfWeek = new Date(date);
      const dayOfWeek = date.getDay();
      startOfWeek.setDate(date.getDate() - dayOfWeek);
      
      const days = [];
      for (let i = 0; i < 7; i++) {
        const currentDate = new Date(startOfWeek);
        currentDate.setDate(startOfWeek.getDate() + i);
        days.push({ 
          date: currentDate, 
          isCurrentMonth: currentDate.getMonth() === month 
        });
      }
      return days;
    }
    
    if (mode === 'year') {
      // Year view - retorna os 12 meses do ano
      const months = [];
      for (let month = 0; month < 12; month++) {
        const monthDate = new Date(year, month, 1);
        months.push({ date: monthDate, isCurrentMonth: true });
      }
      return months;
    }
    
    // Month view
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startWeekday = firstDay.getDay();

    const days = [];
    
    // Dias do mês anterior para completar a primeira semana
    for (let i = startWeekday - 1; i >= 0; i--) {
      const prevDate = new Date(year, month, -i);
      days.push({ date: prevDate, isCurrentMonth: false });
    }

    // Dias do mês atual
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      days.push({ date, isCurrentMonth: true });
    }

    // Dias do próximo mês para completar a última semana
    const totalCells = 42; // 6 semanas × 7 dias
    const remainingCells = totalCells - days.length;
    for (let day = 1; day <= remainingCells; day++) {
      const nextDate = new Date(year, month + 1, day);
      days.push({ date: nextDate, isCurrentMonth: false });
    }

    return days;
  };

  // Funções utilitárias para lidar com datas sem problemas de timezone
  const formatDateKey = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const createDateFromKey = (dateKey: string) => {
    const [year, month, day] = dateKey.split('-').map(Number);
    return new Date(year, month - 1, day);
  };

  const formatDateForDisplay = (dateKey: string) => {
    const date = createDateFromKey(dateKey);
    return date.toLocaleDateString('pt-BR');
  };

  const handleDragStart = (tag: ScheduledTag) => {
    setDraggedTag(tag);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, date: Date) => {
    e.preventDefault();
    if (!draggedTag) return;

    const dateKey = formatDateKey(date);
    const existingData = monthData[dateKey] || { date, scheduledTags: [], comments: [] };
    
    // Verificar se a tag já existe para evitar duplicatas
    if (!existingData.scheduledTags.find(tag => tag.id === draggedTag.id)) {
      setMonthData({
        ...monthData,
        [dateKey]: {
          ...existingData,
          scheduledTags: [...existingData.scheduledTags, draggedTag]
        }
      });
    }

    setDraggedTag(null);
  };

  const removeTagFromDay = (dateKey: string, tagId: string) => {
    const dayData = monthData[dateKey];
    if (dayData) {
      setMonthData({
        ...monthData,
        [dateKey]: {
          ...dayData,
          scheduledTags: dayData.scheduledTags.filter(tag => tag.id !== tagId)
        }
      });
    }
  };

  const addComment = (dateKey: string) => {
    console.log('🔍 addComment chamado:', { dateKey, newComment: newComment.trim(), user: !!user, profile: !!profile });
    
    if (!newComment.trim() || !user || !profile) {
      console.log('❌ Condição de parada:', { 
        hasComment: !!newComment.trim(), 
        hasUser: !!user, 
        hasProfile: !!profile 
      });
      return;
    }

    const comment: Comment = {
      id: `comment-${Date.now()}`,
      content: newComment.trim(),
      authorId: user.id,
      authorName: profile.full_name || user.email || "Usuário",
      authorAvatar: profile.avatar_url,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    console.log('📝 Criando comentário:', comment);

    const existingData = monthData[dateKey] || { date: createDateFromKey(dateKey), scheduledTags: [], comments: [] };
    const newMonthData = {
      ...monthData,
      [dateKey]: {
        ...existingData,
        comments: [...existingData.comments, comment]
      }
    };
    
    console.log('📅 Atualizando monthData:', { 
      dateKey, 
      existingComments: existingData.comments.length, 
      newComments: newMonthData[dateKey].comments.length 
    });
    
    setMonthData(newMonthData);
    setNewComment("");
    
    toast({
      title: "Comentário adicionado",
      description: "Seu comentário foi salvo com sucesso"
    });
  };

  const editComment = (dateKey: string, commentId: string, newContent: string) => {
    if (!newContent.trim()) return;

    const dayData = monthData[dateKey];
    if (dayData) {
      const updatedComments = dayData.comments.map(comment => 
        comment.id === commentId 
          ? { ...comment, content: newContent.trim(), updatedAt: new Date() }
          : comment
      );

      setMonthData({
        ...monthData,
        [dateKey]: {
          ...dayData,
          comments: updatedComments
        }
      });
    }

    setEditingComment(null);
    setEditCommentText("");
    toast({
      title: "Comentário atualizado",
      description: "As alterações foram salvas"
    });
  };

  const deleteComment = (dateKey: string, commentId: string) => {
    const dayData = monthData[dateKey];
    if (dayData) {
      setMonthData({
        ...monthData,
        [dateKey]: {
          ...dayData,
          comments: dayData.comments.filter(comment => comment.id !== commentId)
        }
      });
    }

    toast({
      title: "Comentário excluído",
      description: "O comentário foi removido"
    });
  };

  const navigate = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (viewMode === 'day') {
      newDate.setDate(newDate.getDate() + (direction === 'prev' ? -1 : 1));
    } else if (viewMode === 'week') {
      newDate.setDate(newDate.getDate() + (direction === 'prev' ? -7 : 7));
    } else if (viewMode === 'year') {
      newDate.setFullYear(newDate.getFullYear() + (direction === 'prev' ? -1 : 1));
    } else {
      newDate.setMonth(newDate.getMonth() + (direction === 'prev' ? -1 : 1));
    }
    setCurrentDate(newDate);
  };

  const viewData = getViewData(currentDate, viewMode);
  const today = new Date().toDateString();
  
  const getViewTitle = () => {
    if (viewMode === 'day') {
      return currentDate.toLocaleDateString('pt-BR', { 
        weekday: 'long', 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric' 
      });
    }
    if (viewMode === 'week') {
      const startOfWeek = new Date(currentDate);
      const dayOfWeek = currentDate.getDay();
      startOfWeek.setDate(currentDate.getDate() - dayOfWeek);
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      
      return `${startOfWeek.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })} - ${endOfWeek.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' })}`;
    }
    if (viewMode === 'year') {
      return currentDate.getFullYear().toString();
    }
    return currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  };

  const createCampaign = () => {
    if (!newCampaignName.trim()) {
      toast({
        title: "Erro",
        description: "Nome da campanha é obrigatório",
        variant: "destructive"
      });
      return;
    }

    // Usar inline styles para garantir que a cor seja aplicada corretamente
    
    const newTag: ScheduledTag = {
      id: `custom-${Date.now()}`,
      label: newCampaignName,
      type: 'campaign',
      color: selectedColor // Agora guardamos apenas a cor hex
    };

    setCustomTags([...customTags, newTag]);
    
    // Reset form
    setNewCampaignName("");
    setDelayMin("");
    setDelayMax("");
    setValueMin("");
    setValueMax("");
    setSelectedColor("#3b82f6");
    setIsCreateDialogOpen(false);

    toast({
      title: "Campanha criada!",
      description: `"${newCampaignName}" foi adicionada às campanhas disponíveis`
    });
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Planejamento de Ações</h1>
          <p className="text-muted-foreground">
            Organize suas campanhas e faixas de atraso por dia
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={viewMode} onValueChange={(value: 'day' | 'week' | 'month' | 'year') => setViewMode(value)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Por Dia</SelectItem>
              <SelectItem value="week">Por Semana</SelectItem>
              <SelectItem value="month">Por Mês</SelectItem>
              <SelectItem value="year">Por Ano</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Tags Arrastáveis */}
        <div className="lg:col-span-1">
          <Card className="bg-gradient-card border-0 shadow-custom-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Tags Disponíveis
              </CardTitle>
              <CardDescription>
                Arraste as tags para os dias do calendário
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium text-sm mb-2">Faixas de Atraso</h4>
                <div className="space-y-2">
                  {defaultTags.filter(tag => tag.type === 'delay').map((tag) => (
                    <Badge
                      key={tag.id}
                      className="cursor-grab hover:scale-105 transition-transform w-full justify-center py-2 border"
                      style={{
                        backgroundColor: tag.color.includes('blue') ? '#3b82f6' + '20' :
                                       tag.color.includes('green') ? '#10b981' + '20' :
                                       tag.color.includes('orange') ? '#f59e0b' + '20' :
                                       tag.color.includes('red') ? '#ef4444' + '20' :
                                       '#8b5cf6' + '20',
                        color: tag.color.includes('blue') ? '#3b82f6' :
                               tag.color.includes('green') ? '#10b981' :
                               tag.color.includes('orange') ? '#f59e0b' :
                               tag.color.includes('red') ? '#ef4444' :
                               '#8b5cf6',
                        borderColor: tag.color.includes('blue') ? '#3b82f6' + '40' :
                                    tag.color.includes('green') ? '#10b981' + '40' :
                                    tag.color.includes('orange') ? '#f59e0b' + '40' :
                                    tag.color.includes('red') ? '#ef4444' + '40' :
                                    '#8b5cf6' + '40'
                      }}
                      draggable
                      onDragStart={() => handleDragStart(tag)}
                    >
                      <Clock className="w-3 h-3 mr-1" />
                      {tag.label}
                    </Badge>
                  ))}
                </div>
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-sm">Campanhas</h4>
                  <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="h-6 text-xs px-2">
                        <Plus className="w-2.5 h-2.5 mr-1" />
                        Criar
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Criar Nova Campanha</DialogTitle>
                        <DialogDescription>
                          Configure uma nova campanha com nome e critérios específicos
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="campaign-name">Nome da Campanha</Label>
                          <Input
                            id="campaign-name"
                            placeholder="Ex: Black Friday 2024"
                            value={newCampaignName}
                            onChange={(e) => setNewCampaignName(e.target.value)}
                          />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="delay-min">Atraso Mínimo (dias)</Label>
                            <Input
                              id="delay-min"
                              type="number"
                              placeholder="30"
                              value={delayMin}
                              onChange={(e) => setDelayMin(e.target.value)}
                            />
                          </div>
                          <div>
                            <Label htmlFor="delay-max">Atraso Máximo (dias)</Label>
                            <Input
                              id="delay-max"
                              type="number"
                              placeholder="90"
                              value={delayMax}
                              onChange={(e) => setDelayMax(e.target.value)}
                            />
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="value-min">Valor Mínimo</Label>
                            <Input
                              id="value-min"
                              type="number"
                              placeholder="1000"
                              value={valueMin}
                              onChange={(e) => setValueMin(e.target.value)}
                            />
                          </div>
                          <div>
                            <Label htmlFor="value-max">Valor Máximo</Label>
                            <Input
                              id="value-max"
                              type="number"
                              placeholder="5000"
                              value={valueMax}
                              onChange={(e) => setValueMax(e.target.value)}
                            />
                          </div>
                        </div>
                        
                        <div>
                          <Label>Cor da Tag</Label>
                          <div className="grid grid-cols-6 gap-3 mt-2">
                            {colorPalette.map((color) => (
                              <button
                                key={color}
                                type="button"
                                className={`w-8 h-8 rounded-full border-2 transition-all ${
                                  selectedColor === color 
                                    ? 'border-gray-800 ring-2 ring-gray-300' 
                                    : 'border-gray-200 hover:border-gray-400'
                                }`}
                                style={{ backgroundColor: color }}
                                onClick={() => setSelectedColor(color)}
                              />
                            ))}
                          </div>
                        </div>
                        
                        <div className="flex justify-end gap-2 pt-4">
                          <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                            Cancelar
                          </Button>
                          <Button onClick={createCampaign} className="bg-gradient-primary text-white">
                            Criar Campanha
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
                
                <div className="space-y-2">
                  {/* Campanhas customizadas */}
                  {customTags.map((tag) => (
                    <div key={tag.id} className="relative group">
                      <Badge
                        className="cursor-grab hover:scale-105 transition-transform w-full justify-center py-2 border pr-8"
                        style={{
                          backgroundColor: tag.color + '20',
                          color: tag.color,
                          borderColor: tag.color + '40'
                        }}
                        draggable
                        onDragStart={() => handleDragStart(tag)}
                      >
                        <MessageSquare className="w-3 h-3 mr-1" />
                        {tag.label}
                      </Badge>
                      <button
                        onClick={() => setCustomTags(customTags.filter(t => t.id !== tag.id))}
                        className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Calendário */}
        <div className="lg:col-span-3">
          <Card className="bg-gradient-card border-0 shadow-custom-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  {getViewTitle()}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => navigate('prev')}>
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>
                    Hoje
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => navigate('next')}>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Cabeçalho dos dias da semana - apenas para visualização semanal e mensal */}
              {viewMode !== 'day' && viewMode !== 'year' && (
                <div className="grid grid-cols-7 gap-4 mb-6">
                  {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((day) => (
                    <div key={day} className="text-center text-sm font-semibold text-muted-foreground/80 py-3 border-b border-muted/30">
                      {day}
                    </div>
                  ))}
                </div>
              )}

              {/* Grade do calendário */}
              <div className={`grid ${
                viewMode === 'day' ? 'grid-cols-1 gap-4' : 
                viewMode === 'year' ? 'grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4' : 
                'grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7 xl:grid-cols-7 gap-3'
              }`}>
                {viewData.map((dayInfo, index) => {
                  const dateKey = formatDateKey(dayInfo.date);
                  const dayData = monthData[dateKey];
                  const isToday = dayInfo.date.toDateString() === today;
                  const isSelected = selectedDay === dateKey;

                  return (
                    <div
                      key={index}
                      className={`
                        ${viewMode === 'year' ? 'min-h-[120px] w-full' : 'min-h-[100px] w-full'}
                        p-3 rounded-xl cursor-pointer transition-all duration-300 
                        border-0 shadow-sm hover:shadow-md group relative overflow-hidden
                        ${dayInfo.isCurrentMonth 
                          ? 'bg-gradient-to-br from-white to-gray-50/50 hover:from-primary/5 hover:to-primary/10 dark:from-gray-900 dark:to-gray-800/50 dark:hover:from-primary/10 dark:hover:to-primary/5' 
                          : 'bg-gradient-to-br from-gray-100/50 to-gray-200/30 text-muted-foreground dark:from-gray-800/30 dark:to-gray-700/20'
                        }
                        ${isToday ? 'ring-2 ring-primary/60 shadow-lg shadow-primary/20 bg-gradient-to-br from-primary/5 to-primary/10' : ''}
                        ${isSelected ? 'ring-2 ring-primary shadow-xl shadow-primary/30 scale-[1.02]' : ''}
                        ${draggedTag ? 'hover:ring-2 hover:ring-primary/40 hover:shadow-lg hover:scale-[1.01]' : ''}
                      `}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, dayInfo.date)}
                       onClick={() => {
                         console.log('🗓️ Dia clicado:', { dateKey, isSelected, currentSelectedDay: selectedDay });
                         setSelectedDay(isSelected ? null : dateKey);
                       }}
                    >
                      {/* Efeito de brilho sutil */}
                      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      
                      <div className={`text-lg font-bold mb-3 relative z-10 ${
                        isToday ? 'text-primary' : dayInfo.isCurrentMonth ? 'text-foreground' : 'text-muted-foreground'
                      }`}>
                        {viewMode === 'year' 
                          ? dayInfo.date.toLocaleDateString('pt-BR', { month: 'long' }).charAt(0).toUpperCase() + dayInfo.date.toLocaleDateString('pt-BR', { month: 'long' }).slice(1)
                          : dayInfo.date.getDate()
                        }
                      </div>
                      
                      {/* Tags agendadas */}
                      <div className="space-y-2 relative z-10">
                        {dayData?.scheduledTags.map((tag, tagIndex) => (
                          <Badge
                            key={tagIndex}
                            className={`text-xs cursor-pointer transition-all duration-200 hover:scale-105 shadow-sm px-3 py-1.5 font-medium border-0`}
                            style={{
                              backgroundColor: typeof tag.color === 'string' && tag.color.startsWith('#') 
                                ? tag.color + '25'
                                : tag.color.includes('blue') ? '#3b82f6' + '25' :
                                  tag.color.includes('green') ? '#10b981' + '25' :
                                  tag.color.includes('orange') ? '#f59e0b' + '25' :
                                  tag.color.includes('red') ? '#ef4444' + '25' :
                                  '#8b5cf6' + '25',
                              color: typeof tag.color === 'string' && tag.color.startsWith('#') 
                                ? tag.color
                                : tag.color.includes('blue') ? '#3b82f6' :
                                  tag.color.includes('green') ? '#10b981' :
                                  tag.color.includes('orange') ? '#f59e0b' :
                                  tag.color.includes('red') ? '#ef4444' :
                                  '#8b5cf6',
                              borderColor: typeof tag.color === 'string' && tag.color.startsWith('#') 
                                ? tag.color + '40'
                                : tag.color.includes('blue') ? '#3b82f6' + '40' :
                                  tag.color.includes('green') ? '#10b981' + '40' :
                                  tag.color.includes('orange') ? '#f59e0b' + '40' :
                                  tag.color.includes('red') ? '#ef4444' + '40' :
                                  '#8b5cf6' + '40'
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              removeTagFromDay(dateKey, tag.id);
                            }}
                          >
                            {tag.label}
                          </Badge>
                        ))}
                      </div>
                      
                      {/* Indicador de comentários */}
                      {dayData?.comments && dayData.comments.length > 0 && (
                        <div className="mt-3 relative z-10">
                          <div className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 rounded-full">
                            <MessageSquare className="w-3 h-3 text-primary" />
                            <span className="text-xs text-primary font-medium">
                              {dayData.comments.length} comentário{dayData.comments.length !== 1 ? 's' : ''}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Painel de comentários para o dia selecionado */}
              {selectedDay && (
                <div className="mt-6 p-4 border rounded-lg bg-muted/20">
                  <h4 className="font-medium mb-4">
                    Comentários para {formatDateForDisplay(selectedDay)}
                  </h4>
                  
                  {/* Lista de comentários existentes */}
                  <div className="space-y-3 mb-4">
                    {monthData[selectedDay]?.comments?.map((comment) => (
                      <div key={comment.id} className="bg-background rounded-lg p-3 border">
                        <div className="flex items-start gap-3">
                          <Avatar className="w-8 h-8">
                            <AvatarImage src={comment.authorAvatar || ''} />
                            <AvatarFallback className="text-xs">
                              {comment.authorName.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-sm">{comment.authorName}</span>
                                <span className="text-xs text-muted-foreground">
                                  {comment.createdAt.toLocaleString('pt-BR')}
                                  {comment.updatedAt > comment.createdAt && " (editado)"}
                                </span>
                              </div>
                              
                              {/* Botões de ação - apenas para o autor do comentário */}
                              {user?.id === comment.authorId && (
                                <div className="flex items-center gap-1">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-6 w-6 p-0"
                                    onClick={() => {
                                      setEditingComment(comment.id);
                                      setEditCommentText(comment.content);
                                    }}
                                  >
                                    <Edit2 className="w-3 h-3" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                                    onClick={() => deleteComment(selectedDay, comment.id)}
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </Button>
                                </div>
                              )}
                            </div>
                            
                            {/* Conteúdo do comentário ou campo de edição */}
                            {editingComment === comment.id ? (
                              <div className="mt-2 space-y-2">
                                <Textarea
                                  value={editCommentText}
                                  onChange={(e) => setEditCommentText(e.target.value)}
                                  className="resize-none text-sm"
                                  rows={2}
                                />
                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    onClick={() => editComment(selectedDay, comment.id, editCommentText)}
                                  >
                                    Salvar
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      setEditingComment(null);
                                      setEditCommentText("");
                                    }}
                                  >
                                    Cancelar
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <p className="text-sm mt-1">{comment.content}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Campo para novo comentário */}
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={profile?.avatar_url || ''} />
                        <AvatarFallback className="text-xs">
                          {(profile?.full_name || user?.email || "U").substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <Textarea
                          placeholder="Adicione um comentário..."
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          className="resize-none"
                          rows={3}
                        />
                        <div className="flex justify-end mt-2">
                          <Button
                            size="sm"
                            onClick={() => addComment(selectedDay)}
                            disabled={!newComment.trim()}
                          >
                            Comentar
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}