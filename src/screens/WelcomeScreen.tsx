import { Profile, getProfileLabel, emotions } from "../data/dbtData";
import { getLastSession } from "../utils/sessionStore";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

interface Props {
  onStart: () => void;
  onSkipProfiling: () => void;
  onProfileChoice: () => void;
  onCalendar: () => void;
  profile: Profile;
}

function HeroIcon({ emoji, gradient }: { emoji: string; gradient: string }) {
  return (
    <div
      className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl mx-auto animate-float"
      style={{
        background: gradient,
        boxShadow: "var(--shadow-lg)",
      }}
    >
      {emoji}
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  desc,
  onClick,
  accent,
}: {
  icon: string;
  title: string;
  desc: string;
  onClick: () => void;
  accent: string;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left p-5 rounded-2xl border transition-all duration-300 hover-lift group cursor-pointer"
      style={{
        backgroundColor: "var(--color-surface)",
        borderColor: "var(--color-border)",
        boxShadow: "var(--shadow-sm)",
      }}
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-3 transition-transform duration-300 group-hover:scale-110"
        style={{ backgroundColor: accent + "18" }}
      >
        {icon}
      </div>
      <h3
        className="font-semibold text-sm mb-1"
        style={{ color: "var(--color-text)" }}
      >
        {title}
      </h3>
      <p className="text-xs leading-relaxed" style={{ color: "var(--color-text-tertiary)" }}>
        {desc}
      </p>
    </button>
  );
}

export default function WelcomeScreen({
  onStart,
  onSkipProfiling,
  onProfileChoice,
  onCalendar,
  profile,
}: Props) {
  const lastSession = getLastSession();
  const lastEmotion = lastSession
    ? emotions.find((e) => e.id === lastSession.emotionId)
    : null;

  return (
    <div className="flex flex-col items-center text-center">
      {/* Hero */}
      <div className="mb-8">
        <HeroIcon emoji="🧘" gradient="linear-gradient(135deg, #6366f1, #8b5cf6)" />
        <h1
          className="text-3xl font-extrabold tracking-tight mt-5 mb-2 leading-tight"
          style={{ color: "var(--color-text)" }}
        >
          ДБТ Навигатор
        </h1>
        <p
          className="text-sm max-w-xs mx-auto leading-relaxed"
          style={{ color: "var(--color-text-secondary)" }}
        >
          Найди подходящий навык диалектической поведенческой терапии под твоё текущее состояние
        </p>
      </div>

      {/* Quick session resume — compact chip, dismissible */}
      {lastSession && lastEmotion && (
        <div
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium mb-5 animate-fade-in-up"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            color: "var(--color-text-secondary)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <span className="text-base">{lastEmotion.emoji}</span>
          <span>Недавно: {lastEmotion.name} · {lastSession.intensity}/10</span>
          <span
            className="ml-1 opacity-50 text-xs cursor-pointer"
            onClick={() => {
              try {
                const sessions = JSON.parse(localStorage.getItem("dbt_sessions") || "[]");
                localStorage.setItem("dbt_sessions", JSON.stringify(sessions.slice(0, -1)));
                window.location.reload();
              } catch {}
            }}
            title="Закрыть"
          >
            ✕
          </span>
        </div>
      )}

      {/* Feature cards — 2×2 grid */}
      <div className="grid grid-cols-2 gap-3 w-full max-w-md mb-6">
        <FeatureCard
          icon="🧬"
          title="Профилирование"
          desc="Узнайте ваш тип: импульсивный или гиперконтроль"
          onClick={onStart}
          accent="#6366f1"
        />
        <FeatureCard
          icon="📚"
          title="Библиотека"
          desc="20+ техник ДБТ и RO-ДБТ"
          onClick={() => onCalendar()} // будет заменено на библиотеку при клике из sidebar
          accent="#f97316"
        />
        <FeatureCard
          icon="🎭"
          title="Практика"
          desc="Начните с выбора эмоции прямо сейчас"
          onClick={onSkipProfiling}
          accent="#f59e0b"
        />
        <FeatureCard
          icon="📅"
          title="Календарь"
          desc="Журнал всех ваших практик"
          onClick={onCalendar}
          accent="#10b981"
        />
      </div>

      {/* Quick actions */}
      <div className="w-full max-w-xs space-y-2.5">
        <Button
          variant="primary"
          size="lg"
          className="w-full animate-pulse-slow"
          onClick={onStart}
          icon={<span className="text-lg">🧬</span>}
        >
          Начать с профилирования
        </Button>

        {profile ? (
          <Button
            variant="secondary"
            size="md"
            className="w-full"
            onClick={onSkipProfiling}
          >
            Продолжить как{" "}
            <span style={{ color: "var(--color-primary)", fontWeight: 600 }}>
              {getProfileLabel(profile)}
            </span>
          </Button>
        ) : (
          <Button variant="secondary" size="md" className="w-full" onClick={onProfileChoice}>
            Я знаю свой тип →
          </Button>
        )}
      </div>

      {/* Footer */}
      <p
        className="text-xs pt-6 animate-fade-in-up"
        style={{ color: "var(--color-text-tertiary)" }}
      >
        Основано на протоколах ДБТ (Linehan, 1993) и RO-ДБТ (Lynch, 2018)
      </p>
    </div>
  );
}