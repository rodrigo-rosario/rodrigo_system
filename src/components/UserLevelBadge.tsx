import { Badge } from '@/components/ui/badge';
import { useUserLevel } from '@/hooks/useUserLevel';
import { Shield, Star, User, Globe } from 'lucide-react';

export function UserLevelBadge() {
  const { userLevel, permissions, loading } = useUserLevel();

  if (loading) {
    return (
      <Badge variant="secondary" className="animate-pulse">
        <div className="w-4 h-4 bg-current rounded mr-2" />
        Carregando...
      </Badge>
    );
  }

  if (!userLevel) return null;

  const getIcon = () => {
    switch (userLevel) {
      case 'admin':
        return <Shield className="w-4 h-4 mr-1" />;
      case 'level_3':
        return <Star className="w-4 h-4 mr-1" />;
      case 'level_2':
        return <User className="w-4 h-4 mr-1" />;
      case 'level_1':
        return <User className="w-4 h-4 mr-1" />;
      case 'external':
        return <Globe className="w-4 h-4 mr-1" />;
      default:
        return <User className="w-4 h-4 mr-1" />;
    }
  };

  const getVariant = () => {
    switch (userLevel) {
      case 'admin':
        return 'destructive';
      case 'level_3':
        return 'default';
      case 'level_2':
        return 'secondary';
      case 'level_1':
        return 'outline';
      case 'external':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  return (
    <Badge variant={getVariant()} className="text-xs">
      {getIcon()}
      {permissions.getLevelDisplayName()}
    </Badge>
  );
}