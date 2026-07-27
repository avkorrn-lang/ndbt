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

export default function WelcomeScreen({ onStart, onSkipProfiling, onProfileChoice, onCalendar, profile }: Props) {
  const lastSession = getLastSession();
  const lastEmotion = lastSession ? emotions.find((e) => e.id === lastSession.emotionId) : null;

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] max-w-xl mx-auto space-y-6 px-2">
      {/* Logo */}
      <div className="flex flex-col items-center gap-4 animate-fade-in-scale">
        <div
          className="w-24 h-24 rounded-3xl flex items-center justify-center animate-breathing-glow"
          style={{
            background: "linear-gradient(135deg, var(--color-primary), #8b5cf6)",
            boxShadow: "0 8px 32px rgba(99, 102, 241, 0.35)",
          }}
        >
          <span className="text-5xl">🧭</span>
        </div>
        <div className="text-center">
          <h1
            className="text-3xl font-extrabold tracking-tight"
            style={{ color: "var(--color-text)" }}
          >
            ДБТ <span style={{ color: "var(--color-primary)" }}>Навигатор</span>
          </h1>
          <p
            className="text-sm mt-1"
            style={{ color: "var(--color-text-tertiary)" }}
          >
            Диалектическая поведенческая терапия
          </p>
        </div>
      </div>

      {/* Calendar quick-access */}
      <div className="w-full animate-fade-in-up stagger-1">
        <Button
          variant="secondary"
          size="md"
          icon={<span>📅</span>}
          className="w-full"
          onClick={onCalendar}
        >
          Дневник сессий
        </Button>
      </div>

      {/* Last Session */}
      {lastSession && lastEmotion && (
        <div className="w-full animate-fade-in-up stagger-2">
          <Card className="w-full text-left">
            <p
              className="text-xs font-semibold uppercase tracking-wider mb-2"
              style={{ color: "var(--color-text-tertiary)" }}
            >
              Последняя сессия
            </p>
            <div className="flex items-center gap-3">
              <span className="text-3xl">{lastEmotion.emoji}</span>
              <div className="flex-1">
                <div
                  className="font-medium text-sm"
                  style={{ color: "var(--color-text)" }}
                >
                  {lastEmotion.name} · {lastSession.intensity}/10
                </div>
                <div
                  className="text-xs"
                  style={{ color: "var(--color-text-tertiary)" }}
                >
                  Отработано {lastSession.practicedSkills.length} навык(ов){" · "}
                  {lastSession.profile ? getProfileLabel(lastSession.profile) : "Без профиля"}
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* How it works */}
      <div className="w-full animate-fade-in-up stagger-3">
        <Card className="w-full text-left space-y-4">
          <p
            className="text-sm leading-relaxed"
            style={{ color: "var(--color-text)" }}
          >
            Этот инструмент поможет вам найти подходящий ДБТ-навык в{" "}
            <strong>любой эмоциональной ситуации</strong>.
          </p>
          <div className="space-y-3">
            <Step num={1} text="Пройдите профилирование — узнайте свой тип" />
            <Step num={2} text="Выберите эмоцию, которую сейчас переживаете" />
            <Step num={3} text="Оцените её интенсивность" />
            <Step num={4} text="Получите технику и начните практику" />
          </div>
        </Card>
      </div>

      {/* Disclaimer */}
      <div
        className="w-full rounded-xl p-4 text-left text-sm animate-fade-in-up stagger-4"
        style={{
          backgroundColor: "var(--color-accent-light)",
          border: "1px solid var(--color-accent)",
          color: "var(--color-text-secondary)",
        }}
      >
        <span
          className="font-semibold"
          style={{ color: "var(--color-text)" }}
        >
          ⚠️ Важно:
        </span>{" "}
        Этот инструмент создан для образовательных целей и не заменяет работу с
        психотерапевтом. При наличии мыслей о самоповреждении обратитесь за
        профессиональной помощью.
      </div>

      {/* Main CTA */}
      <div className="w-full space-y-2.5 animate-fade-in-up stagger-5">
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          onClick={onStart}
          icon={<span className="text-lg">🧬</span>}
        >
          Начать с профилирования
        </Button>

        <Button
          variant="secondary"
          size="md"
          className="w-full"
          onClick={onProfileChoice}
        >
          Я знаю свой тип →
        </Button>

        {profile ? (
          <Button variant="secondary" size="md" className="w-full" onClick={onSkipProfiling}>
            Продолжить как{" "}
            <span style={{ color: "var(--color-primary)", fontWeight: 600 }}>
              {getProfileLabel(profile)}
            </span>
          </Button>
        ) : (
          <Button variant="ghost" size="md" className="w-full" onClick={onSkipProfiling}>
            Пропустить профилирование →
          </Button>
        )}
      </div>

      {/* Footer */}
      <p
        className="text-xs pt-4 animate-fade-in-up stagger-6"
        style={{ color: "var(--color-text-tertiary)" }}
      >
        Основано на протоколах ДБТ (Linehan, 1993) и RO-ДБТ (Lynch, 2018)
      </p>
    </div>
  );
}

function Step({ num, text }: { num: number; text: string }) {
  return (
    <div className="flex items-start gap-3">
      <div
        className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold"
        style={{
          backgroundColor: "var(--color-primary-light)",
          color: "var(--color-primary)",
          border: "1px solid var(--color-primary)",
        }}
      >
        {num}
      </div>
      <p
        className="text-sm pt-0.5"
        style={{ color: "var(--color-text-secondary)" }}
      >
        {text}
      </p>
    </div>
  );
}