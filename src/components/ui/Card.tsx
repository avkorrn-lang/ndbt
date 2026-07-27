import { type ReactNode, type HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  variant?: "default" | "accent" | "info";
  noPadding?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const variantBorders: Record<string, string> = {
  default: "var(--color-border)",
  accent: "var(--color-accent)",
  info: "var(--color-primary)",
};

export default function Card({
  children,
  variant = "default",
  noPadding = false,
  className = "",
  style,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-xl transition-theme hover-lift ${noPadding ? "" : "p-5"} ${className}`}
      style={{
        backgroundColor: "var(--color-surface)",
        border: `1px solid ${variantBorders[variant] || variantBorders.default}`,
        boxShadow: "var(--shadow-sm)",
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}