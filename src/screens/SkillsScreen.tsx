import { useState, useEffect, useRef, useCallback } from "react";
import confetti from "canvas-confetti";
import {
  emotions,
  Profile,
  Skill,
  getSkillsForContext,
  moduleColors,
  moduleIcons,
  getProfileLabel,
} from "../data/dbtData";
import {
  saveSession,
  saveSkillFeedback,
  type SessionEntry,
} from "../utils/sessionStore";
import { getFavorites, toggleFavorite } from "../utils/favoritesStore";

interface Props {
  emotionId: string;
  intensity: number;
  profile: Profile;
  onBack: () => void;
  onNewSession: () => void;
  onHome: () => void;
  onCalendar?: () => void;
}

function getIntensityBadge(intensity: number): { label: string; color: string } {
  if (intensity <= 2) return { label: `${intensity}/10 — Очень слабо`, color: "bg-green-100 text-green-700" };
  if (intensity <= 4) return { label: `${intensity}/10 — Слабо`, color: "bg-lime-100 text-lime-700" };
  if (intensity <= 6) return { label: `${intensity}/10 — Умеренно`, color: "bg-amber-100 text-amber-700" };
  if (intensity <= 8) return { label: `${intensity}/10 — Сильно`, color: "bg-orange-100 text-orange-700" };
  return { label: `${intensity}/10 — Крайне сильно`, color: "bg-red-100 text-red-700" };
}

/** Парсит длительность вида "5–10 минут" в { min, max } или null */
function parseDuration(duration: string | undefined): { min: number; max: number } | null {
  if (!duration) return null;
  const match = duration.match(/(\d+)\s*[–\-]\s*(\d+)/);
  if (match) return { min: parseInt(match[1]), max: parseInt(match[2]) };
  const single = duration.match(/(\d+)/);
  if (single) return { min: parseInt(single[1]), max: parseInt(single[1]) };
  return null;
}

// ─── Встроенный таймер ─────────────────────────────────────────
function TimerDisplay({
  duration,
  onClose,
}: {
  duration: string;
  onClose: () => void;
}) {
  const parsed = parseDuration(duration);
  const [mode, setMode] = useState<"min" | "mid" | "max">("mid");
  const [timeLeft, setTimeLeft] = useState(0);
  const [totalTime, setTotalTime] = useState(0);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<AudioContext | null>(null);

  const presetTimes = parsed
    ? { min: parsed.min * 60, mid: Math.round((parsed.min + parsed.max) / 2) * 60, max: parsed.max * 60 }
    : null;

  const startTimer = useCallback((seconds: number) => {
    setTimeLeft(seconds);
    setTotalTime(seconds);
    setRunning(true);
  }, []);

  const playBeep = useCallback(() => {
    try {
      if (!audioRef.current) audioRef.current = new AudioContext();
      const osc = audioRef.current.createOscillator();
      const gain = audioRef.current.createGain();
      osc.connect(gain);
      gain.connect(audioRef.current.destination);
      osc.frequency.value = 880;
      osc.type = "sine";
      gain.gain.setValueAtTime(0.5, audioRef.current.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioRef.current.currentTime + 0.5);
      osc.start();
      osc.stop(audioRef.current.currentTime + 0.5);
    } catch {}
  }, []);

  useEffect(() => {
    if (running && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setRunning(false);
            playBeep();
            // confetti on finish
            confetti({
              particleCount: 60,
              spread: 70,
              origin: { y: 0.6 },
              colors: ["#6366f1", "#8b5cf6", "#a78bfa"],
            });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, timeLeft, playBeep]);

  const pause = () => setRunning(false);
  const reset = () => {
    setRunning(false);
    setTimeLeft(totalTime);
  };
  const close = () => {
    setRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    onClose();
  };

  const progress = totalTime > 0 ? 1 - timeLeft / totalTime : 0;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-slate-700">⏱ Таймер</h4>
        <button onClick={close} className="text-slate-400 hover:text-slate-600 text-sm">✕</button>
      </div>

      {/* SVG Circle Timer */}
      <div className="flex justify-center">
        <div className="relative w-32 h-32">
          <svg width="128" height="128" viewBox="0 0 128 128" className="transform -rotate-90">
            <circle cx="64" cy="64" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="8" />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="url(#timerGradient)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="transition-all duration-1000 ease-linear"
            />
            <defs>
              <linearGradient id="timerGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-slate-900">{formatTime(timeLeft)}</span>
            <span className="text-xs text-slate-400">{duration}</span>
          </div>
        </div>
      </div>

      {/* Presets */}
      {presetTimes && !running && timeLeft === 0 && (
        <div className="flex gap-2 justify-center">
          <button onClick={() => startTimer(presetTimes.min)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${mode === "min" ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`} onMouseEnter={() => setMode("min")} onMouseLeave={() => setMode("mid")}>
            {parsed!.min} мин
          </button>
          <button onClick={() => startTimer(presetTimes.mid)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${mode === "mid" ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`} onMouseEnter={() => setMode("mid")} onMouseLeave={() => setMode("mid")}>
            {Math.round((parsed!.min + parsed!.max) / 2)} мин
          </button>
          <button onClick={() => startTimer(presetTimes.max)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${mode === "max" ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`} onMouseEnter={() => setMode("max")} onMouseLeave={() => setMode("mid")}>
            {parsed!.max} мин
          </button>
        </div>
      )}

      {/* Controls */}
      {timeLeft > 0 && (
        <div className="flex gap-2 justify-center">
          {running ? (
            <button onClick={pause} className="px-4 py-1.5 bg-amber-500 text-white rounded-lg text-xs font-medium hover:bg-amber-600 transition-colors">
              ⏸ Пауза
            </button>
          ) : (
            <button onClick={() => setRunning(true)} className="px-4 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-medium hover:bg-indigo-700 transition-colors">
              ▶ Продолжить
            </button>
          )}
          <button onClick={reset} className="px-4 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-medium hover:bg-slate-200 transition-colors">
            ↺ Сброс
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Confetti burst ────────────────────────────────────────────
function fireConfetti() {
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };
  confetti({ ...defaults, particleCount: 50, origin: { x: 0.2, y: 0.6 }, colors: ["#6366f1", "#a78bfa", "#c4b5fd"] });
  confetti({ ...defaults, particleCount: 50, origin: { x: 0.8, y: 0.6 }, colors: ["#f59e0b", "#fbbf24", "#fde68a"] });
  setTimeout(() => {
    confetti({ ...defaults, particleCount: 30, origin: { x: 0.5, y: 0.4 }, colors: ["#10b981", "#34d399", "#6ee7b7"] });
  }, 300);
}

// ─── Main Screen ───────────────────────────────────────────────
export default function SkillsScreen({
  emotionId,
  intensity,
  profile,
  onBack,
  onNewSession,
  onHome,
  onCalendar,
}: Props) {
  const [expandedSkill, setExpandedSkill] = useState<string | null>(null);
  const [practicedSkills, setPracticedSkills] = useState<Set<string>>(new Set());
  const [completedSteps, setCompletedSteps] = useState<Record<string, Set<number>>>({});
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [showEvaluation, setShowEvaluation] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() => getFavorites());
  const [showFavoritesFirst, setShowFavoritesFirst] = useState(false);
  const [showTimer, setShowTimer] = useState<string | null>(null);
  const [confettiShown, setConfettiShown] = useState(false);

  // Auto-save session on mount
  useEffect(() => {
    const entry: SessionEntry = {
      timestamp: Date.now(),
      profile,
      emotionId,
      intensity,
      practicedSkills: [],
      feedback: [],
    };
    saveSession(entry);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const emotion = emotions.find((e) => e.id === emotionId);
  const { skills, rationale } = getSkillsForContext(emotionId, intensity, profile);
  const intensityBadge = getIntensityBadge(intensity);

  // Sort skills: favorites first if toggle is on
  const sortedSkills = showFavoritesFirst
    ? [...skills].sort((a, b) => {
        const aFav = favorites.includes(a.id) ? 0 : 1;
        const bFav = favorites.includes(b.id) ? 0 : 1;
        return aFav - bFav;
      })
    : skills;

  const allPracticed = skills.length > 0 && practicedSkills.size === skills.length;

  // Fire confetti when allPracticed becomes true
  useEffect(() => {
    if (allPracticed && !confettiShown) {
      fireConfetti();
      setConfettiShown(true);
    }
  }, [allPracticed, confettiShown]);

  const handleToggle = (skillId: string) => {
    setExpandedSkill(expandedSkill === skillId ? null : skillId);
    setShowTimer(null);
  };

  const handlePracticed = (skillId: string) => {
    setPracticedSkills((prev) => {
      const next = new Set(prev);
      if (next.has(skillId)) {
        next.delete(skillId);
      } else {
        next.add(skillId);
      }
      return next;
    });
  };

  const handleStepToggle = (skillId: string, stepIndex: number) => {
    setCompletedSteps((prev) => {
      const next = { ...prev };
      const steps = new Set(prev[skillId] || []);
      if (steps.has(stepIndex)) {
        steps.delete(stepIndex);
      } else {
        steps.add(stepIndex);
      }
      next[skillId] = steps;
      return next;
    });

    // Check if all steps are completed
    const skill = skills.find((s) => s.id === skillId);
    if (skill) {
      const currentSteps = completedSteps[skillId] || new Set();
      const newSteps = new Set(currentSteps);
      if (newSteps.has(stepIndex)) {
        newSteps.delete(stepIndex);
      } else {
        newSteps.add(stepIndex);
      }
      if (newSteps.size === skill.steps.length) {
        setPracticedSkills((prev) => new Set(prev).add(skillId));
      } else {
        setPracticedSkills((prev) => {
          const next = new Set(prev);
          next.delete(skillId);
          return next;
        });
      }
    }
  };

  const handleFeedback = (skillId: string, rating: number) => {
    setRatings((prev) => ({ ...prev, [skillId]: rating }));
    saveSkillFeedback(emotionId, intensity, skillId, rating);
  };

  const handleToggleFavorite = (skillId: string) => {
    const updated = toggleFavorite(skillId);
    setFavorites(updated);
  };

  if (!emotion) return null;

  // Compute a per-skill step completion count for use in the list
  const skillStepCounts: Record<string, number> = {};
  skills.forEach((skill) => {
    const steps = completedSteps[skill.id];
    skillStepCounts[skill.id] = steps ? steps.size : 0;
  });

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-10">
      <div className="max-w-lg w-full space-y-5">
        {/* Header */}
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors flex-shrink-0"
          >
            ←
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Ваши навыки</h1>
            <p className="text-sm text-slate-500">Подобрано под вашу ситуацию</p>
          </div>
          {/* Breadcrumb + Calendar icon */}
          <div className="ml-auto flex items-center gap-2 text-xs text-slate-400">
            {onCalendar && (
              <button
                onClick={onCalendar}
                className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-sm hover:bg-indigo-50 hover:border-indigo-200 transition-all duration-200"
                title="Календарь сессий"
              >
                📅
              </button>
            )}
            <span className="text-indigo-600 font-medium">🧭 3/3</span>
          </div>
        </div>

        {/* Context Summary */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Ваша ситуация
          </h2>
          <div className="flex flex-wrap gap-2">
            <span className={`${emotion.color} border text-sm font-medium px-3 py-1 rounded-full`}>
              {emotion.emoji} {emotion.name}
            </span>
            <span className={`${intensityBadge.color} text-sm font-medium px-3 py-1 rounded-full`}>
              {intensityBadge.label}
            </span>
            {profile && (
              <span className="bg-indigo-100 text-indigo-800 text-sm font-medium px-3 py-1 rounded-full">
                {profile === "impulsive" ? "🌊" : "🏔️"} {getProfileLabel(profile)}
              </span>
            )}
          </div>
          {rationale && (
            <p className="text-sm text-slate-600 bg-slate-50 rounded-xl px-3 py-2 italic">
              💬 {rationale}
            </p>
          )}
        </div>

        {/* Urgency Banner for high intensity */}
        {intensity >= 8 && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-800">
            <p className="font-semibold mb-1">🚨 Высокая интенсивность</p>
            <p>
              При очень сильных эмоциях начните с первого навыка в списке — он поможет
              успокоить нервную систему через тело. Остальные используйте после.
            </p>
          </div>
        )}

        {/* Skills List */}
        {sortedSkills.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-700">
                Рекомендованные техники ({skills.length}):
              </h2>
              <button
                onClick={() => setShowFavoritesFirst(!showFavoritesFirst)}
                className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                  showFavoritesFirst
                    ? "bg-amber-50 border-amber-300 text-amber-700"
                    : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
                }`}
              >
                {showFavoritesFirst ? "⭐ Сначала избранные" : "Все"}
              </button>
            </div>
            {sortedSkills.map((skill, index) => (
              <SkillCard
                key={skill.id}
                skill={skill}
                index={index}
                isExpanded={expandedSkill === skill.id}
                isPracticed={practicedSkills.has(skill.id)}
                isFavorite={favorites.includes(skill.id)}
                skillRating={ratings[skill.id]}
                stepCount={skillStepCounts[skill.id] || 0}
                showTimer={showTimer === skill.id}
                onToggle={() => handleToggle(skill.id)}
                onPracticed={() => handlePracticed(skill.id)}
                onStepToggle={(stepIndex: number) => handleStepToggle(skill.id, stepIndex)}
                onFeedback={(rating) => handleFeedback(skill.id, rating)}
                onToggleFavorite={() => handleToggleFavorite(skill.id)}
                onTimerToggle={() => setShowTimer(showTimer === skill.id ? null : skill.id)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-slate-50 rounded-2xl p-8 text-center">
            <p className="text-slate-500">
              Для данной комбинации навыки не найдены. Попробуйте пройти профилирование.
            </p>
          </div>
        )}

        {/* Progress */}
        {skills.length > 0 && practicedSkills.size > 0 && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
            <p className="text-emerald-800 text-sm font-medium">
              ✅ Вы отработали {practicedSkills.size} из {skills.length} техник. Отличная работа!
            </p>
            {allPracticed && !showEvaluation && (
              <button
                onClick={() => setShowEvaluation(true)}
                className="mt-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold py-2.5 px-5 rounded-xl text-sm hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
              >
                Завершить сессию и оценить
              </button>
            )}
          </div>
        )}

        {/* Self-Evaluation Modal */}
        {showEvaluation && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
              <h2 className="text-lg font-bold text-slate-900 text-center">
                Как вам эти техники?
              </h2>
              <p className="text-sm text-slate-500 text-center">
                Оцените каждый навык от 1 до 5
              </p>
              <div className="space-y-4">
                {skills.map((skill) => (
                  <div key={skill.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-700">
                        {skill.name}
                      </span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onClick={() => handleFeedback(skill.id, star)}
                            className={`w-8 h-8 rounded-full text-sm transition-all duration-100 ${
                              (ratings[skill.id] || 0) >= star
                                ? "bg-amber-400 text-white scale-110"
                                : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                            }`}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={onNewSession}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold py-3 px-4 rounded-xl hover:shadow-md active:scale-[0.98] transition-all duration-200"
              >
                Завершить сессию
              </button>
            </div>
          </div>
        )}

        {/* Module Legend */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 space-y-3">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Модули ДБТ в этой сессии
          </h3>
          <div className="flex flex-wrap gap-2">
            {[...new Set(skills.map((s) => s.module))].map((mod) => (
              <span
                key={mod}
                className={`${moduleColors[mod]} border text-xs font-medium px-2.5 py-1 rounded-full`}
              >
                {moduleIcons[mod]} {skills.find((s) => s.module === mod)?.moduleLabel}
              </span>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={onNewSession}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold py-3.5 px-4 rounded-2xl shadow-lg shadow-indigo-200 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 text-sm"
          >
            Другая эмоция
          </button>
          <button
            onClick={onHome}
            className="bg-white text-slate-700 font-medium py-3.5 px-4 rounded-2xl border border-slate-200 hover:bg-slate-50 transition-all duration-200 text-sm"
          >
            На главную
          </button>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-slate-400 pb-4">
          ДБТ Навигатор · Техники по протоколам Linehan (1993) и Lynch (2018)
        </p>
      </div>
    </div>
  );
}

// ─── SkillCard Component ──────────────────────────────────────
function SkillCard({
  skill,
  index,
  isExpanded,
  isPracticed,
  isFavorite,
  skillRating,
  stepCount,
  showTimer,
  onToggle,
  onPracticed,
  onStepToggle,
  onFeedback,
  onToggleFavorite,
  onTimerToggle,
}: {
  skill: Skill;
  index: number;
  isExpanded: boolean;
  isPracticed: boolean;
  isFavorite: boolean;
  skillRating?: number;
  stepCount: number;
  showTimer: boolean;
  onToggle: () => void;
  onPracticed: () => void;
  onStepToggle: (stepIndex: number) => void;
  onFeedback: (rating: number) => void;
  onToggleFavorite: () => void;
  onTimerToggle: () => void;
}) {
  const isRated = typeof skillRating === "number";
  const totalSteps = skill.steps.length;
  const allStepsDone = totalSteps > 0 && stepCount === totalSteps;
  const hasDuration = !!skill.duration;

  // Duration icon
  const durationIcon = hasDuration ? "⏱" : "📄";

  return (
    <div
      className={`bg-white rounded-2xl border-2 shadow-sm transition-all duration-300 hover:shadow-md hover:scale-[1.01] overflow-hidden ${
        isPracticed ? "border-emerald-300" : "border-slate-100"
      }`}
    >
      {/* Color bar */}
      <div
        className={`h-1.5 w-full ${moduleColors[skill.module]} border-0`}
        style={{ background: skill.module === "mindfulness" ? "#6366f1" : skill.module === "distress" ? "#ef4444" : skill.module === "emotion" ? "#f59e0b" : skill.module === "interpersonal" ? "#10b981" : "#8b5cf6" }}
      />

      {/* Card Header */}
      <div
        className="p-4 cursor-pointer hover:bg-slate-50/50 transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-start gap-3">
          {/* Index / Check */}
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5 ${
              allStepsDone || isPracticed
                ? "bg-emerald-100 text-emerald-700"
                : "bg-indigo-100 text-indigo-700"
            }`}
          >
            {allStepsDone || isPracticed ? "✓" : index + 1}
          </div>

          <div className="flex-1 min-w-0">
            {/* Module badge */}
            <span
              className={`${moduleColors[skill.module]} border text-xs font-medium px-2 py-0.5 rounded-full mb-2 inline-block`}
            >
              {moduleIcons[skill.module]} {skill.moduleLabel}
            </span>
            {/* Skill name */}
            <h3 className="font-semibold text-slate-900 text-sm leading-snug flex items-center gap-1">
              {isFavorite && <span className="text-amber-400">⭐</span>}
              {skill.name}
            </h3>
            {/* Short desc */}
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {skill.shortDescription}
            </p>
            {/* Step progress when expanded */}
            {isExpanded && totalSteps > 0 && (
              <p className="text-xs text-indigo-600 font-medium mt-1">
                {stepCount}/{totalSteps} шагов выполнено
              </p>
            )}
          </div>

          {/* Right side: Favorite Star + Duration + Expand */}
          <div className="flex-shrink-0 flex flex-col items-end gap-1">
            {/* Favorite Toggle */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite();
              }}
              className={`text-sm transition-all duration-200 hover:scale-125 ${
                isFavorite ? "text-amber-400 scale-110" : "text-slate-300 hover:text-amber-400"
              }`}
              title={isFavorite ? "Убрать из избранного" : "Добавить в избранное"}
            >
              {isFavorite ? "★" : "☆"}
            </button>
            {/* Duration */}
            {skill.duration && (
              <span className="text-xs text-slate-400 whitespace-nowrap">
                {durationIcon} {skill.duration}
              </span>
            )}
            <span className="text-slate-400 text-sm">{isExpanded ? "▲" : "▼"}</span>
          </div>
        </div>
      </div>

      {/* Expanded Content with max-height transition */}
      <div
        className={`transition-all duration-300 overflow-hidden ${
          isExpanded ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        {isExpanded && (
          <div className="px-4 pb-5 space-y-4 border-t border-slate-100 pt-4">
            {/* Full Description */}
            <p className="text-sm text-slate-700 leading-relaxed">{skill.fullDescription}</p>

            {/* Steps with checkboxes */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Шаги выполнения
              </h4>
              <div className="space-y-2">
                {skill.steps.map((step, i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-3 rounded-xl p-3 cursor-pointer transition-colors ${
                      (stepCount > 0 || isPracticed) && (completedSteps(skill, stepCount, i))
                        ? "bg-emerald-50 border border-emerald-200"
                        : "bg-slate-50 hover:bg-slate-100"
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onStepToggle(i);
                    }}
                  >
                    <span
                      className={`w-5 h-5 rounded flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5 transition-all ${
                        stepCount > 0 && i < stepCount
                          ? "bg-emerald-500 text-white"
                          : "bg-white border-2 border-slate-300 text-slate-300"
                      }`}
                    >
                      {stepCount > 0 && i < stepCount ? "☑" : "☐"}
                    </span>
                    <p className={`text-sm leading-relaxed ${
                      stepCount > 0 && i < stepCount ? "text-slate-500 line-through" : "text-slate-700"
                    }`}>
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Tip */}
            {skill.tip && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                <p className="text-sm text-amber-800">
                  <span className="font-semibold">💡 Совет:</span> {skill.tip}
                </p>
              </div>
            )}

            {/* Timer Button */}
            {hasDuration && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onTimerToggle();
                }}
                className={`w-full py-2.5 px-4 rounded-xl font-medium text-sm transition-all duration-200 ${
                  showTimer
                    ? "bg-indigo-100 text-indigo-700 border border-indigo-200"
                    : "bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200"
                }`}
              >
                {showTimer ? "✕ Скрыть таймер" : "⏱ Запустить таймер"}
              </button>
            )}

            {/* Timer Display */}
            {showTimer && skill.duration && (
              <TimerDisplay duration={skill.duration} onClose={onTimerToggle} />
            )}

            {/* Practice Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onPracticed();
              }}
              className={`w-full py-3 px-4 rounded-xl font-medium text-sm transition-all duration-200 ${
                isPracticed
                  ? "bg-emerald-100 text-emerald-700 border border-emerald-300 hover:bg-emerald-200"
                  : "bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-md active:scale-[0.98]"
              }`}
            >
              {isPracticed ? "✅ Выполнено! Нажмите, чтобы отменить" : "Отметить как выполненное"}
            </button>

            {/* Quick Rating */}
            {isPracticed && !isRated && (
              <div className="flex items-center gap-2 justify-center pt-1">
                <span className="text-xs text-slate-400">Помогло?</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={(e) => {
                      e.stopPropagation();
                      onFeedback(star);
                    }}
                    className="text-lg transition-all duration-100 hover:scale-110"
                  >
                    ☆
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Helper for step visual status (used in the JSX for checkboxes)
// Since we can't call a function inside JSX well, inline the logic
function completedSteps(skill: Skill, stepCount: number, i: number): boolean {
  return stepCount > 0 && i < stepCount;
}