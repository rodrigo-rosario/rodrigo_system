import { useUpdateDateTime } from "@/contexts/UpdateDateTimeContext";

export default function UpdateDateTime() {
  const { lastUpdateDateTime, formatDateTime } = useUpdateDateTime();

  if (!lastUpdateDateTime) {
    return null;
  }

  return (
    <div className="text-xs text-muted-foreground bg-muted/20 px-3 py-1 rounded-full">
      Última atualização: {formatDateTime(lastUpdateDateTime)}
    </div>
  );
}