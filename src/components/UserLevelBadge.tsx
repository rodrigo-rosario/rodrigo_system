import { useUserLevel } from '@/hooks/useUserLevel';
import { Shield, Star, User, Globe, Crown } from 'lucide-react';

export function UserLevelBadge() {
  const { userLevel, permissions, loading } = useUserLevel();

  if (loading) {
    return (
      <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-muted/50 animate-pulse">
        <div className="w-2 h-2 bg-muted-foreground/30 rounded-full" />
        <span className="text-xs text-muted-foreground">...</span>
      </div>
    );
  }

  if (!userLevel) return null;

  const getLevelConfig = () => {
    switch (userLevel) {
      case 'admin':
        return {
          icon: <Crown className="w-2 h-2" />,
          label: permissions.getLevelDisplayName(),
          className: "bg-muted text-muted-foreground"
        };
      case 'level_3':
        return {
          icon: <Star className="w-2 h-2" />,
          label: "L3",
          className: "bg-muted text-muted-foreground"
        };
      case 'level_2':
        return {
          icon: <Shield className="w-2 h-2" />,
          label: "L2",
          className: "bg-muted text-muted-foreground"
        };
      case 'level_1':
        return {
          icon: <User className="w-2 h-2" />,
          label: "L1",
          className: "bg-muted text-muted-foreground"
        };
      case 'external':
        return {
          icon: <Globe className="w-2 h-2" />,
          label: "Ext",
          className: "bg-muted text-muted-foreground"
        };
      default:
        return {
          icon: <User className="w-2 h-2" />,
          label: "User",
          className: "bg-muted text-muted-foreground"
        };
    }
  };

  const config = getLevelConfig();

  return (
    <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${config.className}`}>
      {config.icon}
      <span>{config.label}</span>
    </div>
  );
}