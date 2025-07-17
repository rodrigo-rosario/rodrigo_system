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
          icon: <Crown className="w-2.5 h-2.5" />,
          label: permissions.getLevelDisplayName(),
          className: "bg-gradient-to-r from-red-500/10 to-red-600/10 text-red-700 border-red-200/50"
        };
      case 'level_3':
        return {
          icon: <Star className="w-2.5 h-2.5" />,
          label: "L3",
          className: "bg-gradient-to-r from-blue-500/10 to-blue-600/10 text-blue-700 border-blue-200/50"
        };
      case 'level_2':
        return {
          icon: <Shield className="w-2.5 h-2.5" />,
          label: "L2",
          className: "bg-gradient-to-r from-green-500/10 to-green-600/10 text-green-700 border-green-200/50"
        };
      case 'level_1':
        return {
          icon: <User className="w-2.5 h-2.5" />,
          label: "L1",
          className: "bg-gradient-to-r from-slate-500/10 to-slate-600/10 text-slate-700 border-slate-200/50"
        };
      case 'external':
        return {
          icon: <Globe className="w-2.5 h-2.5" />,
          label: "Ext",
          className: "bg-gradient-to-r from-orange-500/10 to-orange-600/10 text-orange-700 border-orange-200/50"
        };
      default:
        return {
          icon: <User className="w-2.5 h-2.5" />,
          label: "User",
          className: "bg-gradient-to-r from-gray-500/10 to-gray-600/10 text-gray-700 border-gray-200/50"
        };
    }
  };

  const config = getLevelConfig();

  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium ${config.className}`}>
      {config.icon}
      <span>{config.label}</span>
    </div>
  );
}