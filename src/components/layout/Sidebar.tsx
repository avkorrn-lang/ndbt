import { type Theme } from "../../hooks/useTheme";

interface NavItem {
  id: string;
  label: string;
  icon: string;
  color: string;
}

const navItems: NavItem[] = [
  { id: "welcome", label: "Главная", icon: "🏠", color: "#6366f1" },
  { id: "emotion", label: "Эмоции", icon: "🎭", color: "#f59e0b" },
  { id: "intensity", label: "Интенсивность", icon: "📊", color: "#ef4444" },
  { id: "skills", label: "Навыки", icon: "🧠", color: "#8b5cf6" },
  { id: "profile", label: "Профилирование", icon: "🧩", color: "#06b6d4" },
  { id: "calendar", label: "Календарь", icon: "📅", color: "#10b981" },
  { id: "library", label: "Библиотека", icon: "📚", color: "#f97316" },
];

interface SidebarProps {
  currentScreen: string;
  onNavigate: (screen: string) => void;
  theme: Theme;
  onToggleTheme: () => void;
  onExport?: () => void;
}

export default function Sidebar({
  currentScreen,
  onNavigate,
  theme,
  onToggleTheme,
  onExport,
}: SidebarProps) {
  return (
    <aside
      className="flex flex-col h-full"
      style={{
        backgroundColor: "var(--color-surface)",
        borderRight: "1px solid var(--color-border)",
        width: "260px",
        transition: "background-color 0.3s ease, border-color 0.3s ease",
      }}
    >
      {/* Logo / Brand */}
      <div
        className="px-5 py-5 border-b"
        style={{ borderColor: "var(--color-border-light)" }}
      >
        <h1
          className="text-lg font-bold tracking-tight"
          style={{ color: "var(--color-text)" }}
        >
          <span style={{ color: "var(--color-primary)" }}>DBT</span> Navigator
        </h1>
        <p
          className="text-xs mt-0.5"
          style={{ color: "var(--color-text-tertiary)" }}
        >
          Дневник навыков
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
        {navItems.map((item, i) => {
          const isActive = currentScreen === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 text-left animate-fade-in-right stagger-${i + 1}`}
              style={{
                backgroundColor: isActive
                  ? item.color + "15"
                  : "transparent",
                color: isActive ? item.color : "var(--color-text-secondary)",
                borderLeft: isActive ? `3px solid ${item.color}` : "3px solid transparent",
                transition: "background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease",
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  (e.target as HTMLElement).style.backgroundColor = "var(--color-surface-hover)";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  (e.target as HTMLElement).style.backgroundColor = "transparent";
                }
              }}
            >
              <span className="text-lg flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-md"
                style={{ background: isActive ? item.color + "20" : "transparent" }}
              >
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom actions */}
      <div
        className="px-4 py-3 border-t space-y-1.5"
        style={{ borderColor: "var(--color-border-light)" }}
      >
        <button
          onClick={onToggleTheme}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover-lift"
          style={{
            backgroundColor: "var(--color-surface-hover)",
            color: "var(--color-text-secondary)",
          }}
        >
          <span className="text-lg flex-shrink-0">
            {theme === "light" ? "🌙" : "☀️"}
          </span>
          <span>{theme === "light" ? "Тёмная тема" : "Светлая тема"}</span>
        </button>
        {onExport && (
          <button
            onClick={onExport}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover-lift"
            style={{
              backgroundColor: "var(--color-surface-hover)",
              color: "var(--color-text-secondary)",
            }}
          >
            <span className="text-lg flex-shrink-0">💾</span>
            <span>Экспорт данных</span>
          </button>
        )}
      </div>
    </aside>
  );
}