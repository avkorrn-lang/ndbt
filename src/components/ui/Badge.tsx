import { type ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  variant?: "default" | "accent" | "success" | "warning" | "error" | "info";
  size?: "sm" | "md";
}

const colorMap: Record<string, { bg: string; text: string; border: string }> = {
  default: { bg: "#f1f5f9", text: "#475569", border: "#e2e8f0" },
  accent: { bg: "#fffbeb", text: "#b45309", border: "#fde68a" },
  success: { bg: "#f0fdf4", text: "#166534", border: "#bbf7d0" },
  info: { bg: "#eef2ff", text: "#4338ca", border: "#c7d2fe" },
  warning: { bg: "#fffbeb", text: "#b45309", border: "#fde68a" },
  error: { bg: "#fef2f2", text: "#991b1b", border: "#fecaca" },
};

export default function Badge({ children, variant = "default", size = "sm" }: BadgeProps) {
  const colors = colorMap[variant] || colorMap.default;
  const sizeClass = size === "sm" ? "px-2.5 py-0.5 text-xs" : "px-3 py-1 text-sm";

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full ${sizeClass}`}
      style={{
        backgroundColor: colors.bg,
        color: colors.text,
        border: `1px solid ${colors.border}`,
      }}
    >
      {children}
    </span>
  );
}