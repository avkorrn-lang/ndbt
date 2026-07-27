import { type ReactNode, useState } from "react";
import Sidebar from "./Sidebar";
import { type Theme } from "../../hooks/useTheme";

interface LayoutProps {
  children: ReactNode;
  currentScreen: string;
  onNavigate: (screen: string) => void;
  theme: Theme;
  onToggleTheme: () => void;
  onExport?: () => void;
}

export default function Layout({
  children,
  currentScreen,
  onNavigate,
  theme,
  onToggleTheme,
  onExport,
}: LayoutProps) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div
      className="flex h-screen w-screen overflow-hidden"
      style={{
        backgroundColor: "var(--color-surface-secondary)",
        transition: "background-color 0.3s ease",
      }}
    >
      {/* Desktop sidebar — always visible on lg+ */}
      <div className="hidden lg:block flex-shrink-0">
        <Sidebar
          currentScreen={currentScreen}
          onNavigate={onNavigate}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onExport={onExport}
        />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileSidebarOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40 lg:hidden"
            style={{ backgroundColor: "rgba(0,0,0,0.4)" }}
            onClick={() => setMobileSidebarOpen(false)}
          />
          {/* Sidebar panel */}
          <div className="fixed left-0 top-0 bottom-0 z-50 lg:hidden animate-fade-in-up">
            <Sidebar
              currentScreen={currentScreen}
              onNavigate={(screen) => {
                onNavigate(screen);
                setMobileSidebarOpen(false);
              }}
              theme={theme}
              onToggleTheme={onToggleTheme}
              onExport={onExport}
            />
          </div>
        </>
      )}

      {/* Main content area */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden">
        {/* Mobile top bar with burger */}
        <div className="sticky top-0 z-30 lg:hidden flex items-center gap-3 px-4 py-3"
          style={{
            backgroundColor: "var(--color-surface-secondary)",
            borderBottom: "1px solid var(--color-border)",
            backdropFilter: "blur(8px)",
          }}>
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="w-9 h-9 rounded-lg flex flex-col items-center justify-center gap-1.5"
            style={{
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-border)",
            }}
            aria-label="Меню"
          >
            <span className="block w-4 h-0.5 rounded-full" style={{ backgroundColor: "var(--color-text)" }} />
            <span className="block w-4 h-0.5 rounded-full" style={{ backgroundColor: "var(--color-text)" }} />
            <span className="block w-3 h-0.5 rounded-full" style={{ backgroundColor: "var(--color-text)" }} />
          </button>
          <span className="text-sm font-bold" style={{ color: "var(--color-text)" }}>
            🧘 DBT Navigator
          </span>
        </div>

        <div className="mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-5xl animate-fade-in-up">
          {children}
        </div>
      </main>
    </div>
  );
}