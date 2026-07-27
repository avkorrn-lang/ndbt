import { type ButtonHTMLAttributes, type ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  icon?: ReactNode;
  loading?: boolean;
  children: ReactNode;
}

const variantStyles: Record<string, React.CSSProperties> = {
  primary: {
    backgroundColor: "var(--color-primary)",
    color: "#ffffff",
    border: "none",
  },
  secondary: {
    backgroundColor: "var(--color-surface)",
    color: "var(--color-text)",
    border: "1px solid var(--color-border)",
  },
  ghost: {
    backgroundColor: "transparent",
    color: "var(--color-text-secondary)",
    border: "none",
  },
  danger: {
    backgroundColor: "#fef2f2",
    color: "#dc2626",
    border: "1px solid #fecaca",
  },
};

const sizeMap: Record<string, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-3 text-base",
};

export default function Button({
  variant = "primary",
  size = "md",
  icon,
  loading,
  children,
  className = "",
  style,
  disabled,
  ...props
}: ButtonProps) {
  const baseStyle = variantStyles[variant] || variantStyles.primary;

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 font-medium rounded-lg cursor-pointer transition-all duration-200 hover-lift focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${sizeMap[size]} ${className}`}
      style={{
        ...baseStyle,
        ...style,
        // Disable hover-lift when disabled
        opacity: disabled || loading ? 0.5 : undefined,
      }}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="animate-subtle-pulse mr-1">⏳</span>
      ) : icon ? (
        <span className="flex-shrink-0">{icon}</span>
      ) : null}
      {children}
    </button>
  );
}