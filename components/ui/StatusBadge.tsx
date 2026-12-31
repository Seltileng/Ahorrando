import { AlertCircle, CheckCircle2, Clock } from "lucide-react";
import type { PaymentStatus } from "@/lib/types";
import { Badge, type BadgeVariant } from "./Badge";

const config: Record<PaymentStatus, { label: string; variant: BadgeVariant; Icon: typeof CheckCircle2 }> = {
  paid: { label: "Paid", variant: "green", Icon: CheckCircle2 },
  pending: { label: "Pending", variant: "gold", Icon: Clock },
  late: { label: "Late", variant: "red", Icon: AlertCircle },
};

export function StatusBadge({
  status,
  size = "sm",
  className,
}: {
  status: PaymentStatus;
  size?: "sm" | "md";
  className?: string;
}) {
  const { label, variant, Icon } = config[status];
  return (
    <Badge variant={variant} size={size} className={className}>
      <Icon className="size-3.5" aria-hidden="true" />
      {label}
    </Badge>
  );
}
