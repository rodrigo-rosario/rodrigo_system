import { useUpdateDateTime } from "@/contexts/UpdateDateTimeContext";
export default function UpdateDateTime() {
  const {
    lastUpdateDateTime,
    formatDateTime
  } = useUpdateDateTime();
  if (!lastUpdateDateTime) {
    return null;
  }
  return;
}