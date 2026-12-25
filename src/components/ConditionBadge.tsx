// Modern condition badge — glass/soft style with subtle gradients and icons
// Design: soft rounded pill with light bg, colored left accent bar, icon + text
// Отличное: emerald accent + sparkle icon
// Хорошее: amber/gold accent + check icon
// Среднее: cool slate accent + minus icon

interface ConditionConfig {
  containerClass: string;
  accentClass: string;
  label: string;
  icon: string;
}

export function getConditionConfig(condition: string): ConditionConfig {
  switch (condition) {
    case "Отличное":
      return {
        containerClass: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200/60 dark:border-emerald-800/40",
        accentClass: "bg-emerald-400 dark:bg-emerald-500",
        label: "Отличное",
        icon: "✦",
      };
    case "Хорошее":
      return {
        containerClass: "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200/60 dark:border-amber-800/40",
        accentClass: "bg-amber-400 dark:bg-amber-500",
        label: "Хорошее",
        icon: "✓",
      };
    case "Среднее":
      return {
        containerClass: "bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-300 border-slate-200/60 dark:border-slate-700/40",
        accentClass: "bg-slate-400 dark:bg-slate-500",
        label: "Среднее",
        icon: "−",
      };
    default:
      return {
        containerClass: "bg-gray-50 dark:bg-gray-800/40 text-gray-600 dark:text-gray-300 border-gray-200/60 dark:border-gray-700/40",
        accentClass: "bg-gray-400 dark:bg-gray-500",
        label: condition,
        icon: "·",
      };
  }
}

// For filter pills in ProductGrid — modern variant with colored bg + white text when active
export function getConditionFilterConfig(condition: string): {
  dotColor: string;
  bgColor: string;
  textColor: string;
  activeBg: string;
  label: string;
} {
  switch (condition) {
    case "Отличное":
      return {
        dotColor: "#10b981",
        bgColor: "#ecfdf5",
        textColor: "#059669",
        activeBg: "#10b981",
        label: "Отличное",
      };
    case "Хорошее":
      return {
        dotColor: "#f59e0b",
        bgColor: "#fffbeb",
        textColor: "#d97706",
        activeBg: "#f59e0b",
        label: "Хорошее",
      };
    case "Среднее":
      return {
        dotColor: "#64748b",
        bgColor: "#f8fafc",
        textColor: "#475569",
        activeBg: "#64748b",
        label: "Среднее",
      };
    default:
      return {
        dotColor: "#9ca3af",
        bgColor: "#f9fafb",
        textColor: "#4b5563",
        activeBg: "#6b7280",
        label: condition,
      };
  }
}

interface ConditionBadgeProps {
  condition: string;
  size?: "sm" | "default" | "lg";
}

export default function ConditionBadge({ condition, size = "default" }: ConditionBadgeProps) {
  const config = getConditionConfig(condition);

  const sizeClasses =
    size === "sm"
      ? "text-[10px] px-1.5 py-0.5 gap-1"
      : size === "lg"
      ? "text-sm px-3 py-1.5 gap-2"
      : "text-xs px-2 py-1 gap-1.5";

  const accentSize =
    size === "sm"
      ? "w-[3px] rounded-full"
      : size === "lg"
      ? "w-[4px] rounded-full"
      : "w-[3px] rounded-full";

  const iconSize =
    size === "sm"
      ? "text-[9px]"
      : size === "lg"
      ? "text-sm"
      : "text-[11px]";

  return (
    <span
      className={`inline-flex items-center rounded-lg font-semibold tracking-wide border ${sizeClasses} ${config.containerClass} transition-all duration-200`}
    >
      <span className={`${accentSize} h-[60%] ${config.accentClass} rounded-full shrink-0`} />
      <span className={`${iconSize} opacity-70`}>{config.icon}</span>
      {config.label}
    </span>
  );
}
