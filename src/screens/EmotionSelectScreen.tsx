import { emotions, Profile, getProfileLabel } from "../data/dbtData";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

interface Props {
  profile: Profile;
  onSelect: (emotionId: string) => void;
  onBack: () => void;
  onReprofiling: () => void;
  onProfileChoice: () => void;
}

export default function EmotionSelectScreen({
  profile,
  onSelect,
  onBack,
  onReprofiling,
  onProfileChoice,
}: Props) {
  const primaryEmotions = emotions.filter((e) => e.category === "primary");
  const secondaryEmotions = emotions.filter((e) => e.category === "secondary");

  return (
    <div>
      {/* Header with back button */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-theme hover-lift"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            color: "var(--color-text-secondary)",
          }}
          aria-label="Назад"
        >
          ←
        </button>
        <div>
          <h1
            className="text-xl font-bold"
            style={{ color: "var(--color-text)" }}
          >
            Что вы сейчас чувствуете?
          </h1>
          <p
            className="text-sm"
            style={{ color: "var(--color-text-tertiary)" }}
          >
            Выберите ближайшую эмоцию
          </p>
        </div>
      </div>

      {/* Profile badge */}
      {profile ? (
        <Card className="mb-6 animate-fade-in-up">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">{profile === "impulsive" ? "🌊" : "🏔️"}</span>
              <div>
                <p
                  className="text-sm font-semibold"
                  style={{ color: "var(--color-text)" }}
                >
                  {getProfileLabel(profile)}
                </p>
                <p
                  className="text-xs"
                  style={{ color: "var(--color-text-tertiary)" }}
                >
                  Рекомендации подобраны под ваш тип
                </p>
              </div>
            </div>
            <div className="flex gap-1.5">
              <Button variant="ghost" size="sm" onClick={onProfileChoice}>
                Вручную
              </Button>
              <Button variant="ghost" size="sm" onClick={onReprofiling}>
                Заново
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <div
          className="mb-4 p-4 rounded-xl flex items-center justify-between animate-fade-in-up"
          style={{
            backgroundColor: "var(--color-accent-light)",
            border: "1px solid var(--color-accent)",
          }}
        >
          <p
            className="text-sm"
            style={{ color: "var(--color-accent-text, #b45309)" }}
          >
            Профиль не определён — рекомендации будут общими
          </p>
          <Button variant="secondary" size="sm" onClick={onReprofiling}>
            Пройти
          </Button>
        </div>
      )}

      {/* Primary emotions */}
      <Section label="Основные эмоции">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {primaryEmotions.map((emotion) => (
            <EmotionCard
              key={emotion.id}
              emotion={emotion}
              onClick={() => onSelect(emotion.id)}
            />
          ))}
        </div>
      </Section>

      {/* Secondary emotions */}
      <Section label="Вторичные состояния">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {secondaryEmotions.map((emotion) => (
            <EmotionCard
              key={emotion.id}
              emotion={emotion}
              onClick={() => onSelect(emotion.id)}
            />
          ))}
        </div>
      </Section>

      {/* Tip */}
      <div
        className="rounded-xl p-4 flex items-start gap-3 mt-4 animate-fade-in-up"
        style={{
          backgroundColor: "var(--color-primary-light)",
          border: "1px solid var(--color-primary)",
        }}
      >
        <span className="text-lg flex-shrink-0 mt-0.5">💡</span>
        <p
          className="text-sm"
          style={{ color: "var(--color-text-secondary)" }}
        >
          Если чувствуете несколько эмоций одновременно — выберите самую сильную
          прямо сейчас.
        </p>
      </div>
    </div>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-5 animate-fade-in-up">
      <p
        className="text-xs font-semibold uppercase tracking-wider mb-3 ml-1"
        style={{ color: "var(--color-text-tertiary)" }}
      >
        {label}
      </p>
      {children}
    </div>
  );
}

/** Emotion color mapping into modern colour codes */
const emotionColorMap: Record<string, { bg: string; border: string; text: string }> = {
  anger:    { bg: "#fef2f2", border: "#fecaca", text: "#991b1b" },
  fear:     { bg: "#fffbeb",  border: "#fde68a", text: "#92400e" },
  sadness:  { bg: "#eff6ff",  border: "#bfdbfe", text: "#1e40af" },
  shame:    { bg: "#faf5ff",  border: "#e9d5ff", text: "#6b21a8" },
  disgust:  { bg: "#f0fdf4",  border: "#bbf7d0", text: "#166534" },
  joy:      { bg: "#fff7ed",  border: "#fed7aa", text: "#9a3412" },
  loneliness:{ bg: "#eef2ff", border: "#c7d2fe", text: "#4338ca" },
  envy:     { bg: "#f0fdfa",  border: "#99f6e4", text: "#115e59" },
  emptiness:{ bg: "#f8fafc",  border: "#e2e8f0", text: "#334155" },
  overwhelm:{ bg: "#fff1f2",  border: "#fecdd3", text: "#9f1239" },
};

function EmotionCard({
  emotion,
  onClick,
}: {
  emotion: (typeof emotions)[0];
  onClick: () => void;
}) {
  const colors = emotionColorMap[emotion.id] || { bg: "#f1f5f9", border: "#e2e8f0", text: "#475569" };
  return (
    <button
      onClick={onClick}
      className="relative rounded-xl border-2 p-4 flex flex-col items-center justify-center gap-2.5 hover-lift transition-all duration-200"
      style={{
        backgroundColor: colors.bg,
        borderColor: colors.border,
        minHeight: "6rem",
      }}
    >
      <span className="text-4xl leading-none">{emotion.emoji}</span>
      <span
        className="text-sm font-semibold text-center leading-snug"
        style={{ color: colors.text }}
      >
        {emotion.name}
      </span>
    </button>
  );
}