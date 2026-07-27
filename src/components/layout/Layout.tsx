import { type ReactNode } from "react";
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
  return (
    <div
      className="flex h-screen w-screen overflow-hidden"
      style={{
        backgroundColor: "var(--color-surface-secondary)",
        transition: "background-color 0.3s ease",
      }}
    >
      {/* Mobile hamburger placeholder — hidden on desktop */}
      <Sidebar
        currentScreen={currentScreen}
        onNavigate={onNavigate}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onExport={onExport}
      />

      {/* Main content area */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-5xl animate-fade-in-up">
          {children}
        </div>
      </main>
    </div>
  );
}