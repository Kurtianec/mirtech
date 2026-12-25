// Flat UI status badge — solid colored pills, matching ConditionBadge style
// Used for order statuses in admin

interface StatusConfig {
  bgClass: string;
  label: string;
  icon: string;
}

export function getStatusConfig(status: string): StatusConfig {
  switch (status) {
    case "new":
      return {
        bgClass: "bg-gray-800 text-white",
        label: "Нове",
        icon: "●",
      };
    case "contacted":
      return {
        bgClass: "bg-amber-400 text-white",
        label: "Контактовано",
        icon: "◐",
      };
    case "completed":
      return {
        bgClass: "bg-emerald-500 text-white",
        label: "Завершено",
        icon: "✓",
      };
    case "cancelled":
      return {
        bgClass: "bg-red-500 text-white",
        label: "Скасовано",
        icon: "✕",
      };
    default:
      return {
        bgClass: "bg-gray-400 text-white",
        label: status,
        icon: "·",
      };
  }
}

// Legacy config for Select dropdown in orders page
export function getStatusDotColor(status: string): string {
  switch (status) {
    case "new": return "#1f2937";
    case "contacted": return "#f59e0b";
    case "completed": return "#10b981";
    case "cancelled": return "#ef4444";
    default: return "#9ca3af";
  }
}

interface StatusBadgeProps {
  status: string;
  size?: "sm" | "default";
}

export default function StatusBadge({ status, size = "default" }: StatusBadgeProps) {
  const config = getStatusConfig(status);

  const sizeClasses =
    size === "sm"
      ? "text-[10px] px-2 py-0.5 gap-0.5"
      : "text-xs px-2.5 py-1 gap-1";

  return (
    <span
      className={`inline-flex items-center rounded-md font-semibold tracking-wide uppercase ${sizeClasses} ${config.bgClass}`}
    >
      <span className="opacity-80 text-[0.85em]">{config.icon}</span>
      {config.label}
    </span>
  );
}
