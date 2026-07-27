import { useState } from "react";
import { emotions } from "../data/dbtData";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

interface Props {
  emotionId: string;
  currentStep: number;
  totalSteps: number;
  onSelect: (intensity: number) => void;
  onBack: () => void;
}

function getIntensityLabel(value: number): { label: string; color: string; description: string } {
  if (value <= 2) return { label: "Очень слабая", color: "#16a34a", description: "Едва заметно, фоновое ощущение" };
  if (value <= 4) return { label: "Слабая", color: "#65a30d", description: "Заметно, но легко терпимо" };
  if (value <= 6) return { label: "Умеренная", color: "#d97706", description: "Ощутимо влияет на мысли и поведение" };
  if (value <= 8) return { label: "Сильная", color: "#ea580c", description: "Трудно сосредоточиться на чём-то другом" };
  return { label: "Очень сильная", color: "#dc2626", description: "Захлёстывает, почти невозможно думать" };
}

function getIntensityEmoji(value: number): string {
  if (value <= 2) return "😌";
  if (value <= 4) return "😕";
  if (value <= 6) return "😟";
  if (value <= 8) return "😣";
  return "😫";
}

export default function IntensityScreen({ emotionId, currentStep, totalSteps, onSelect, onBack }: Props) {
  const [intensity, setIntensity] = useState<number>(5);
  const emotion = emotions.find((e) => e.id === emotionId);
  const { label, color, description } = getIntensityLabel(intensity);
  const barWidth = (intensity / 10) * 100;

  if (!emotion) return null;

  return (
    <div>
      {/* Header */}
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
        <div className="flex-1">
          <h1
            className="text-xl font-bold"
            style={{ color: "var(--color-text)" }}
          >
            Насколько сильно?
          </h1>
          <p
            className="text-sm"
            style={{ color: "var(--color-text-tertiary)" }}
          >
            Оцените интенсивность эмоции
          </p>
        </div>
        <span
          className="text-xs font-medium px-2.5 py-1 rounded-full"
          style={{
            backgroundColor: "var(--color-primary-light)",
            color: "var(--color-primary)",
          }}
        >
          {currentStep}/{totalSteps}
        </span>
      </div>

      {/* Emotion Chip */}
      <Card className="mb-6 animate-fade-in-up">
        <div className="flex items-center gap-4">
          <span className="text-4xl">{emotion.emoji}</span>
          <div>
            <p
              className="font-semibold text-sm"
              style={{ color: "var(--color-text)" }}
            >
              {emotion.name}
            </p>
            <p
              className="text-xs"
              style={{ color: "var(--color-text-tertiary)" }}
            >
              Выбранная эмоция
            </p>
          </div>
        </div>
      </Card>

      {/* Intensity meter */}
      <Card className="mb-6 space-y-5 animate-fade-in-up">
        {/* Current value */}
        <div className="text-center">
          <div className="flex items-center justify-center gap-2">
            <span className="text-5xl">{getIntensityEmoji(intensity)}</span>
            <span
              className="text-6xl font-black tabular-nums"
              style={{ color }}
            >
              {intensity}
            </span>
            <span
              className="text-3xl font-light"
              style={{ color: "var(--color-text-tertiary)" }}
            >
              /10
            </span>
          </div>
          <p
            className="text-base font-semibold mt-1"
            style={{ color }}
          >
            {label}
          </p>
          <p
            className="text-sm mt-0.5"
            style={{ color: "var(--color-text-tertiary)" }}
          >
            {description}
          </p>
        </div>

        {/* Progress Bar */}
        <div
          className="h-2.5 rounded-full overflow-hidden"
          style={{ backgroundColor: "var(--color-surface-secondary)" }}
        >
          <div
            className="h-full rounded-full transition-all duration-300 ease-out"
            style={{
              width: `${barWidth}%`,
              backgroundColor: color,
            }}
          />
        </div>

        {/* Discrete slider with labels */}
        <div className="space-y-2">
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={intensity}
            onChange={(e) => setIntensity(Number(e.target.value))}
            className="w-full h-2 rounded-full appearance-none cursor-pointer"
            style={{
              accentColor: color,
              backgroundColor: "var(--color-surface-secondary)",
            }}
          />
          <div className="flex justify-between text-xs" style={{ color: "var(--color-text-tertiary)" }}>
            <span>1 — едва заметно</span>
            <span>10 — максимум</span>
          </div>
        </div>

        {/* Quick select dots */}
        <div className="flex gap-1 justify-center">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <button
              key={n}
              onClick={() => setIntensity(n)}
              className="w-8 h-8 rounded-full text-xs font-bold transition-all duration-150 hover-lift"
              style={{
                backgroundColor:
                  intensity === n
                    ? "var(--color-primary)"
                    : "var(--color-surface-secondary)",
                color:
                  intensity === n
                    ? "#ffffff"
                    : "var(--color-text-tertiary)",
                transform: intensity === n ? "scale(1.15)" : undefined,
                boxShadow: intensity === n ? "var(--shadow-md)" : undefined,
              }}
            >
              {n}
            </button>
          ))}
        </div>

        {/* Scale categories */}
        <div className="grid grid-cols-5 gap-1">
          {[
            { range: "1–2", lbl: "Очень слабо", hex: "#16a34a" },
            { range: "3–4", lbl: "Слабо",        hex: "#65a30d" },
            { range: "5–6", lbl: "Умеренно",     hex: "#d97706" },
            { range: "7–8", lbl: "Сильно",       hex: "#ea580c" },
            { range: "9–10", lbl: "Крайне",       hex: "#dc2626" },
          ].map(({ range, lbl, hex }) => {
            const [lo, hi] = range.split("–").map(Number);
            const active = intensity >= lo && intensity <= hi;
            return (
              <div
                key={range}
                className="text-center rounded-lg py-1.5 px-1 transition-all duration-200"
                style={{
                  backgroundColor: active ? `${hex}15` : "var(--color-surface-secondary)",
                  border: active ? `1px solid ${hex}` : "1px solid transparent",
                  color: active ? hex : "var(--color-text-tertiary)",
                }}
              >
                <div className="text-xs font-bold">{range}</div>
                <div className="text-xs mt-0.5">{lbl}</div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Submit */}
      <Button
        variant="primary"
        size="lg"
        className="w-full animate-fade-in-up"
        icon={<span>🎯</span>}
        onClick={() => onSelect(intensity)}
      >
        Получить технику
      </Button>
    </div>
  );
}