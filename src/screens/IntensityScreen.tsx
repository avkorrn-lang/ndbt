import { useState } from "react";
import { emotions } from "../data/dbtData";

interface Props {
  emotionId: string;
  currentStep: number;
  totalSteps: number;
  onSelect: (intensity: number) => void;
  onBack: () => void;
}

function getIntensityLabel(value: number): { label: string; color: string; description: string } {
  if (value <= 2) return { label: "Очень слабая", color: "text-green-600", description: "Едва заметно, фоновое ощущение" };
  if (value <= 4) return { label: "Слабая", color: "text-lime-600", description: "Заметно, но легко терпимо" };
  if (value <= 6) return { label: "Умеренная", color: "text-amber-600", description: "Ощутимо влияет на мысли и поведение" };
  if (value <= 8) return { label: "Сильная", color: "text-orange-600", description: "Трудно сосредоточиться на чём-то другом" };
  return { label: "Очень сильная", color: "text-red-600", description: "Захлёстывает, почти невозможно думать" };
}

function getIntensityEmoji(value: number): string {
  if (value <= 2) return "😌";
  if (value <= 4) return "😕";
  if (value <= 6) return "😟";
  if (value <= 8) return "😣";
  return "😫";
}

function getBarColor(value: number): string {
  if (value <= 2) return "from-green-400 to-green-500";
  if (value <= 4) return "from-lime-400 to-lime-500";
  if (value <= 6) return "from-amber-400 to-amber-500";
  if (value <= 8) return "from-orange-400 to-orange-500";
  return "from-red-400 to-red-500";
}

export default function IntensityScreen({ emotionId, currentStep, totalSteps, onSelect, onBack }: Props) {
  const [intensity, setIntensity] = useState<number>(5);
  const emotion = emotions.find((e) => e.id === emotionId);
  const { label, color, description } = getIntensityLabel(intensity);
  const barColor = getBarColor(intensity);
  const barWidth = (intensity / 10) * 100;

  if (!emotion) return null;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors flex-shrink-0"
          >
            ←
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Насколько сильно?</h1>
            <p className="text-sm text-slate-500">Оцените интенсивность</p>
          </div>
          {/* Breadcrumb */}
          <div className="ml-auto flex items-center gap-1 text-xs text-slate-400">
            <span className={currentStep >= 1 ? "text-indigo-600 font-medium" : ""}>🧭 {currentStep}/{totalSteps}</span>
          </div>
        </div>

        {/* Emotion Display */}
        <div className={`${emotion.color} border-2 rounded-2xl p-5 flex items-center gap-4`}>
          <span className="text-4xl">{emotion.emoji}</span>
          <div>
            <div className="font-semibold text-slate-800">{emotion.name}</div>
            <div className="text-xs text-slate-500 mt-0.5">выбранная эмоция</div>
          </div>
        </div>

        {/* Intensity Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-6">
          {/* Current Value Display */}
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-3">
              <span className="text-4xl">{getIntensityEmoji(intensity)}</span>
              <div className={`text-5xl font-black ${color} tabular-nums`}>{intensity}</div>
              <span className="text-slate-400 text-2xl font-light">/10</span>
            </div>
            <div className={`text-base font-semibold ${color}`}>{label}</div>
            <div className="text-sm text-slate-500">{description}</div>
          </div>

          {/* Progress Bar */}
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${barColor} rounded-full transition-all duration-200`}
              style={{ width: `${barWidth}%` }}
            />
          </div>

          {/* Slider */}
          <div className="space-y-3">
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-full appearance-none cursor-pointer accent-indigo-600"
              style={{
                accentColor: intensity <= 2 ? "#16a34a"
                  : intensity <= 4 ? "#65a30d"
                  : intensity <= 6 ? "#d97706"
                  : intensity <= 8 ? "#ea580c"
                  : "#dc2626"
              }}
            />
            <div className="flex justify-between text-xs text-slate-400">
              <span>1 — едва заметно</span>
              <span>10 — максимум</span>
            </div>
          </div>

          {/* Quick Select Buttons */}
          <div className="pt-2">
            <p className="text-xs text-slate-500 mb-2 text-center">Быстрый выбор:</p>
            <div className="flex gap-1.5 justify-center">
              {[1,2,3,4,5,6,7,8,9,10].map((n) => (
                <button
                  key={n}
                  onClick={() => setIntensity(n)}
                  className={`w-8 h-8 rounded-full text-xs font-bold transition-all duration-100 ${
                    intensity === n
                      ? "bg-indigo-600 text-white shadow-md scale-110"
                      : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Scale Description */}
          <div className="grid grid-cols-5 gap-1 pt-2">
            {[
              { range: "1–2", label: "Очень слабо", color: "bg-green-100 text-green-700" },
              { range: "3–4", label: "Слабо", color: "bg-lime-100 text-lime-700" },
              { range: "5–6", label: "Умеренно", color: "bg-amber-100 text-amber-700" },
              { range: "7–8", label: "Сильно", color: "bg-orange-100 text-orange-700" },
              { range: "9–10", label: "Крайне сильно", color: "bg-red-100 text-red-700" },
            ].map(({ range, label: l, color: c }) => {
              const rangeStart = parseInt(range.split("–")[0]);
              const rangeEnd = parseInt(range.split("–")[1]);
              const isActive = intensity >= rangeStart && intensity <= rangeEnd;
              return (
                <div
                  key={range}
                  className={`text-center rounded-lg py-1.5 px-1 transition-all ${
                    isActive ? `${c} ring-2 ring-offset-1 ring-current` : "bg-slate-50 text-slate-400"
                  }`}
                >
                  <div className="text-xs font-bold">{range}</div>
                  <div className="text-xs leading-tight mt-0.5">{l}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Submit */}
        <button
          onClick={() => onSelect(intensity)}
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold py-4 px-6 rounded-2xl shadow-lg shadow-indigo-200 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
        >
          Получить технику →
        </button>
      </div>
    </div>
  );
}
