import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, AlertTriangle, Info, Loader2 } from "lucide-react";

interface StatusIndicatorProps {
  status: 'success' | 'error' | 'warning' | 'loading' | 'info';
  title: string;
  description?: string;
  showIcon?: boolean;
}

export default function StatusIndicator({ 
  status, 
  title, 
  description, 
  showIcon = true 
}: StatusIndicatorProps) {
  const getStatusConfig = () => {
    switch (status) {
      case 'success':
        return {
          icon: CheckCircle,
          color: 'text-green-600',
          bgColor: 'bg-green-50 border-green-200',
          badgeVariant: 'default' as const
        };
      case 'error':
        return {
          icon: AlertTriangle,
          color: 'text-red-600',
          bgColor: 'bg-red-50 border-red-200',
          badgeVariant: 'destructive' as const
        };
      case 'warning':
        return {
          icon: AlertTriangle,
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50 border-yellow-200',
          badgeVariant: 'secondary' as const
        };
      case 'loading':
        return {
          icon: Loader2,
          color: 'text-blue-600',
          bgColor: 'bg-blue-50 border-blue-200',
          badgeVariant: 'outline' as const
        };
      case 'info':
      default:
        return {
          icon: Info,
          color: 'text-blue-600',
          bgColor: 'bg-blue-50 border-blue-200',
          badgeVariant: 'outline' as const
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <Card className={`${config.bgColor} border`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          {showIcon && (
            <div className={`${config.color} ${status === 'loading' ? 'animate-spin' : ''}`}>
              <Icon className="h-5 w-5" />
            </div>
          )}
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <h4 className="font-medium text-gray-900">{title}</h4>
              <Badge variant={config.badgeVariant} className="text-xs">
                {status.toUpperCase()}
              </Badge>
            </div>
            {description && (
              <p className="text-sm text-gray-600">{description}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}