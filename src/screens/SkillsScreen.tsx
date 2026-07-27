import { useState, useEffect, useRef, useCallback } from "react";
import confetti from "canvas-confetti";
import {
  emotions,
  Profile,
  Skill,
  getSkillsForContext,
  moduleIcons,
  getProfileLabel,
} from "../data/dbtData";
import {
  saveSession,
  saveSkillFeedback,
  type SessionEntry,
} from "../utils/sessionStore";
import { getFavorites, toggleFavorite } from "../utils/favoritesStore";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";

interface Props {
  emotionId: string;
  intensity: number;
  profile: Profile;
  onBack: () => void;
  onNewSession: () => void;
  onHome: () => void;
  onCalendar?: () => void;
}

function getIntensitySign(intensity: number): { label: string; color: string } {
  if (intensity <= 2) return { label: "Очень слабо", color: "#16a34a" };
  if (intensity <= 4) return { label: "Слабо", color: "#65a30d" };
  if (intensity <= 6) return { label: "Умеренно", color: "#d97706" };
  if (intensity <= 8) return { label: "Сильно", color: "#ea580c" };
  return { label: "Крайне сильно", color: "#dc2626" };
}

function parseDuration(duration: string | undefined): { min: number; max: number } | null {
  if (!duration) return null;
  const match = duration.match(/(\d+)\s*[–\-]\s*(\d+)/);
  if (match) return { min: parseInt(match[1]), max: parseInt(match[2]) };
  const single = duration.match(/(\d+)/);
  if (single) return { min: parseInt(single[1]), max: parseInt(single[1]) };
  return null;
}

// ─── Timer (with CSS variable theming) ─────────────────────────
function TimerDisplay({
  duration,
  onClose,
}: {
  duration: string;
  onClose: () => void;
}) {
  const parsed = parseDuration(duration);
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
            confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 }, colors: ["#6366f1", "#8b5cf6", "#a78bfa"] });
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
  const reset = () => { setRunning(false); setTimeLeft(totalTime); };
  const close = () => { setRunning(false); if (intervalRef.current) clearInterval(intervalRef.current); onClose(); };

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
    <Card className="space-y-3">
      <div className="flex items-center justify-between">
        <h4
          className="text-sm font-semibold"
          style={{ color: "var(--color-text)" }}
        >
          ⏱ Таймер
        </h4>
        <button onClick={close} className="text-slate-400 hover:text-slate-600 text-sm">✕</button>
      </div>

      {/* SVG Circle Timer */}
      <div className="flex justify-center">
        <div className="relative w-32 h-32">
          <svg width="128" height="128" viewBox="0 0 128 128" className="transform -rotate-90">
            <circle cx="64" cy="64" r={radius} fill="none" stroke="var(--color-border-light)" strokeWidth="8" />
            <circle
              cx="64" cy="64" r={radius} fill="none" stroke="url(#timerGrad)"
              strokeWidth="8" strokeLinecap="round"
              strokeDasharray={circumference} strokeDashoffset={offset}
              className="transition-all duration-1000 ease-linear"
            />
            <defs>
              <linearGradient id="timerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className="text-2xl font-bold"
              style={{ color: "var(--color-text)" }}
            >
              {formatTime(timeLeft)}
            </span>
            <span className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>
              {duration}
            </span>
          </div>
        </div>
      </div>

      {/* Presets */}
      {presetTimes && !running && timeLeft === 0 && (
        <div className="flex gap-2 justify-center">
          <button onClick={() => startTimer(presetTimes.min)} className="px-3 py-1.5 rounded-lg text-xs font-medium transition-theme"
            style={{ color: "var(--color-primary)", backgroundColor: "var(--color-primary-light)" }}>
            {parsed!.min} мин
          </button>
          <button onClick={() => startTimer(presetTimes.mid)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-theme"
            style={{ backgroundColor: "var(--color-surface-secondary)", color: "var(--color-text-secondary)" }}>
            {Math.round((parsed!.min + parsed!.max) / 2)} мин
          </button>
          <button onClick={() => startTimer(presetTimes.max)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-theme"
            style={{ backgroundColor: "var(--color-surface-secondary)", color: "var(--color-text-secondary)" }}>
            {parsed!.max} мин
          </button>
        </div>
      )}

      {/* Controls */}
      {timeLeft > 0 && (
        <div className="flex gap-2 justify-center">
          {running ? (
            <button onClick={pause}
              className="px-4 py-1.5 rounded-lg text-xs font-medium text-white"
              style={{ backgroundColor: "#f59e0b" }}>⏸ Пауза</button>
          ) : (
            <button onClick={() => setRunning(true)}
              className="px-4 py-1.5 rounded-lg text-xs font-medium text-white"
              style={{ backgroundColor: "var(--color-primary)" }}>▶ Продолжить</button>
          )}
          <button onClick={reset}
            className="px-4 py-1.5 rounded-lg text-xs font-medium"
            style={{ backgroundColor: "var(--color-surface-secondary)", color: "var(--color-text-secondary)" }}>
            ↺ Сброс
          </button>
        </div>
      )}
    </Card>
  );
}

// ─── Main Screen ───────────────────────────────────────────────
export default function SkillsScreen({
  emotionId, intensity, profile, onBack, onNewSession, onHome, onCalendar,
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

  useEffect(() => {
    const entry: SessionEntry = {
      timestamp: Date.now(), profile, emotionId, intensity, practicedSkills: [], feedback: [],
    };
    saveSession(entry);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const emotion = emotions.find((e) => e.id === emotionId);
  const { skills, rationale } = getSkillsForContext(emotionId, intensity, profile);
  const intSign = getIntensitySign(intensity);

  const sortedSkills = showFavoritesFirst
    ? [...skills].sort((a, b) => { const aF = favorites.includes(a.id) ? 0 : 1; const bF = favorites.includes(b.id) ? 0 : 1; return aF - bF; })
    : skills;

  const allPracticed = skills.length > 0 && practicedSkills.size === skills.length;

  useEffect(() => {
    if (allPracticed && !confettiShown) {
      confetti({ particleCount: 50, spread: 360, origin: { x: 0.2, y: 0.6 }, colors: ["#6366f1", "#a78bfa"] });
      confetti({ particleCount: 50, spread: 360, origin: { x: 0.8, y: 0.6 }, colors: ["#f59e0b", "#fbbf24"] });
      setConfettiShown(true);
    }
  }, [allPracticed, confettiShown]);

  const toggleExpand = (skillId: string) => {
    setExpandedSkill(expandedSkill === skillId ? null : skillId);
    setShowTimer(null);
  };

  const handlePracticed = (skillId: string) => {
    setPracticedSkills((prev) => {
      const next = new Set(prev);
      next.has(skillId) ? next.delete(skillId) : next.add(skillId);
      return next;
    });
  };

  const handleStepToggle = (skillId: string, stepIndex: number) => {
    setCompletedSteps((prev) => {
      const next = { ...prev };
      const steps = new Set(prev[skillId] || []);
      steps.has(stepIndex) ? steps.delete(stepIndex) : steps.add(stepIndex);
      next[skillId] = steps;
      return next;
    });

    const skill = skills.find((s) => s.id === skillId);
    if (skill) {
      const cur = completedSteps[skillId] || new Set();
      const newSet = new Set(cur);
      newSet.has(stepIndex) ? newSet.delete(stepIndex) : newSet.add(stepIndex);
      if (newSet.size === skill.steps.length) {
        setPracticedSkills((prev) => new Set(prev).add(skillId));
      } else {
        setPracticedSkills((prev) => { const n = new Set(prev); n.delete(skillId); return n; });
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

  const skillStepCounts: Record<string, number> = {};
  skills.forEach((skill) => { skillStepCounts[skill.id] = (completedSteps[skill.id]?.size) || 0; });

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
        >←</button>
        <div className="flex-1">
          <h1 className="text-xl font-bold" style={{ color: "var(--color-text)" }}>Ваши навыки</h1>
          <p className="text-sm" style={{ color: "var(--color-text-tertiary)" }}>Подобрано под вашу ситуацию</p>
        </div>
        {onCalendar && (
          <button onClick={onCalendar}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-theme hover-lift"
            style={{ backgroundColor: "var(--color-surface)", border: "1px solid var(--color-border)" }}
            title="Календарь">📅</button>
        )}
      </div>

      {/* Context Summary */}
      <Card className="mb-5 animate-fade-in-up">
        <p className="text-xs uppercase tracking-wider font-semibold mb-2" style={{ color: "var(--color-text-tertiary)" }}>
          Ваша ситуация
        </p>
        <div className="flex flex-wrap gap-2 mb-2">
          <Badge variant="default">{emotion.emoji} {emotion.name}</Badge>
          <Badge variant="default">
            {intSign.label} ({intensity}/10)
          </Badge>
          {profile && (
            <Badge variant="info">
              {profile === "impulsive" ? "🌊" : "🏔️"} {getProfileLabel(profile)}
            </Badge>
          )}
        </div>
        {rationale && (
          <p
            className="text-sm rounded-lg p-3 italic"
            style={{
              backgroundColor: "var(--color-surface-secondary)",
              color: "var(--color-text-secondary)",
            }}
          >
            💬 {rationale}
          </p>
        )}
      </Card>

      {/* High intensity warning */}
      {intensity >= 8 && (
        <div
          className="mb-5 p-4 rounded-xl animate-pulse-slow"
          style={{
            backgroundColor: "rgba(239, 68, 68, 0.08)",
            border: "1px solid rgba(239, 68, 68, 0.3)",
            color: "var(--color-text)",
          }}
        >
          <p className="flex items-start gap-2 text-sm">
            <span className="flex-shrink-0">🚨</span>
            <span>
              <strong>Высокая интенсивность.</strong> Начните с первого навыка — он поможет успокоить
              нервную систему через тело. Остальные используйте после.
            </span>
          </p>
        </div>
      )}

      {/* Skills list */}
      {sortedSkills.length > 0 ? (
        <div className="space-y-3 mb-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold" style={{ color: "var(--color-text)" }}>
              Рекомендованные техники ({skills.length})
            </h3>
            <button
              onClick={() => setShowFavoritesFirst(!showFavoritesFirst)}
              className="text-xs px-3 py-1.5 rounded-full border transition-theme"
              style={{
                backgroundColor: showFavoritesFirst ? "var(--color-accent-light)" : "transparent",
                borderColor: showFavoritesFirst ? "var(--color-accent)" : "var(--color-border)",
                color: showFavoritesFirst ? "var(--color-accent-text)" : "var(--color-text-secondary)",
              }}
            >
              {showFavoritesFirst ? "⭐ Избранные вверх" : "По порядку"}
            </button>
          </div>

          {sortedSkills.map((skill, i) => (
            <SkillCard
              key={skill.id}
              skill={skill}
              index={i}
              isExpanded={expandedSkill === skill.id}
              isPracticed={practicedSkills.has(skill.id)}
              isFavorite={favorites.includes(skill.id)}
              skillRating={ratings[skill.id]}
              stepCount={skillStepCounts[skill.id] || 0}
              showTimer={showTimer === skill.id}
              onToggle={() => toggleExpand(skill.id)}
              onPracticed={() => handlePracticed(skill.id)}
              onStepToggle={(si) => handleStepToggle(skill.id, si)}
              onFeedback={(r) => handleFeedback(skill.id, r)}
              onToggleFavorite={() => handleToggleFavorite(skill.id)}
              onTimerToggle={() => setShowTimer(showTimer === skill.id ? null : skill.id)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16" style={{ color: "var(--color-text-tertiary)" }}>
          <p className="text-lg font-medium">Навыки не найдены</p>
          <p className="text-sm mt-1">Попробуйте пройти профилирование.</p>
        </div>
      )}

      {/* Progress */}
      {skills.length > 0 && practicedSkills.size > 0 && (
        <div
          className="mb-5 rounded-xl p-4 text-center animate-fade-in-up"
          style={{
            backgroundColor: "var(--color-success-light)",
            border: "1px solid var(--color-success)",
          }}
        >
          <p className="text-sm font-medium" style={{ color: "var(--color-success-text)" }}>
            ✅ Отработано {practicedSkills.size} из {skills.length} техник. Отличная работа!
          </p>
          {allPracticed && !showEvaluation && (
            <Button
              variant="primary"
              size="md"
              className="mt-3"
              onClick={() => setShowEvaluation(true)}
            >
              Завершить сессию и оценить
            </Button>
          )}
        </div>
      )}

      {/* Evaluation Modal */}
      {showEvaluation && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <Card className="max-w-sm w-full shadow-2xl space-y-4">
            <h2 className="text-lg font-bold text-center" style={{ color: "var(--color-text)" }}>
              Как вам эти техники?
            </h2>
            <p className="text-sm text-center" style={{ color: "var(--color-text-tertiary)" }}>
              Оцените каждый навык от 1 до 5
            </p>
            <div className="space-y-4">
              {skills.map((skill) => (
                <div key={skill.id} className="flex items-center justify-between">
                  <span className="text-sm font-medium" style={{ color: "var(--color-text)" }}>
                    {skill.name}
                  </span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => handleFeedback(skill.id, star)}
                        className="w-8 h-8 rounded-full text-sm transition-all duration-150 hover-lift"
                        style={{
                          backgroundColor:
                            (ratings[skill.id] || 0) >= star
                              ? "var(--color-accent)"
                              : "var(--color-surface-secondary)",
                          color:
                            (ratings[skill.id] || 0) >= star
                              ? "#ffffff"
                              : "var(--color-text-tertiary)",
                        }}
                      >★</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <Button variant="primary" size="md" className="w-full" onClick={onNewSession}>
              Завершить сессию
            </Button>
          </Card>
        </div>
      )}

      {/* Module Legend */}
      <Card className="mb-5 animate-fade-in-up">
        <h3 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--color-text-tertiary)" }}>
          Модули в этой сессии
        </h3>
        <div className="flex flex-wrap gap-2">
          {[...new Set(skills.map((s) => s.module))].map((mod) => (
            <Badge key={mod} variant="default">
              {moduleIcons[mod]} {skills.find((s) => s.module === mod)?.moduleLabel}
            </Badge>
          ))}
        </div>
      </Card>

      {/* Actions */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <Button variant="primary" size="md" className="w-full" onClick={onNewSession}>
          Другая эмоция
        </Button>
        <Button variant="secondary" size="md" className="w-full" onClick={onHome}>
          На главную
        </Button>
      </div>

      {/* Footer */}
      <p className="text-center text-xs pb-4" style={{ color: "var(--color-text-tertiary)" }}>
        ДБТ Навигатор · Техники по протоколам Linehan (1993) и Lynch (2018)
      </p>
    </div>
  );
}

// ─── SkillCard ──────────────────────────────────────────────────
function SkillCard({
  skill, index, isExpanded, isPracticed, isFavorite, skillRating,
  stepCount, showTimer, onToggle, onPracticed, onStepToggle, onFeedback,
  onToggleFavorite, onTimerToggle,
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
  const moduleGradientMap: Record<string, string> = {
    mindfulness: "linear-gradient(90deg, #6366f1, #8b5cf6)",
    distress: "linear-gradient(90deg, #ef4444, #f97316)",
    emotion: "linear-gradient(90deg, #f59e0b, #eab308)",
    interpersonal: "linear-gradient(90deg, #10b981, #34d399)",
    "ro-dbt": "linear-gradient(90deg, #8b5cf6, #c084fc)",
  };
  const gradient = moduleGradientMap[skill.module] || "linear-gradient(90deg, #6366f1, #8b5cf6)";

  return (
    <div
      className="rounded-xl overflow-hidden transition-all duration-300 animate-fade-in-up cursor-pointer hover-lift"
      style={{
        backgroundColor: "var(--color-surface)",
        border: isPracticed ? "2px solid var(--color-success)" : "2px solid var(--color-border)",
        boxShadow: isExpanded ? "var(--shadow-lg)" : "var(--shadow-sm)",
      }}
    >
      {/* Color accent bar */}
      <div className="h-1.5 w-full" style={{ background: gradient }} />

      {/* Header */}
      <div className="p-4" onClick={onToggle}>
        <div className="flex items-start gap-3">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
            style={{
              backgroundColor: isPracticed ? "var(--color-success-light)" : "var(--color-primary-light)",
              color: isPracticed ? "var(--color-success-text)" : "var(--color-primary)",
            }}
          >
            {isPracticed ? "✓" : index + 1}
          </div>
          <div className="flex-1 min-w-0">
            <div className="mb-1.5">
              <Badge variant={
                skill.module === "mindfulness" ? "info" :
                skill.module === "distress" ? "warning" :
                skill.module === "emotion" ? "accent" :
                skill.module === "interpersonal" ? "success" :
                "error"
              } size="sm">
                {moduleIcons[skill.module]} {skill.moduleLabel}
              </Badge>
            </div>
            <h3
              className="font-semibold text-sm leading-snug flex items-center gap-1"
              style={{ color: "var(--color-text)" }}
            >
              {isFavorite && <span className="text-amber-400">★</span>}
              {skill.name}
            </h3>
            <p className="text-xs leading-relaxed mt-1" style={{ color: "var(--color-text-secondary)" }}>
              {skill.shortDescription}
            </p>
          </div>
          <div className="flex-shrink-0 flex flex-col items-end gap-1.5">
            <button
              onClick={(e) => { e.stopPropagation(); onToggleFavorite(); }}
              className="text-lg transition-transform hover:scale-125"
              style={{ color: isFavorite ? "var(--color-accent)" : "var(--color-text-tertiary)" }}
            >{isFavorite ? "★" : "☆"}</button>
            {skill.duration && (
              <span className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                ⏱ {skill.duration}
              </span>
            )}
            <span className="text-sm" style={{ color: "var(--color-text-tertiary)" }}>
              {isExpanded ? "▲" : "▼"}
            </span>
          </div>
        </div>
      </div>

      {/* Expanded */}
      <div
        className={`transition-all duration-300 overflow-hidden ${
          isExpanded ? "max-h-[3000px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        {isExpanded && (
          <div className="px-4 pb-5 pt-2 space-y-4" style={{ borderTop: "1px solid var(--color-border-light)" }}>
            <p className="text-sm leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
              {skill.fullDescription}
            </p>

            {/* Steps */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--color-text-tertiary)" }}>
                Шаги выполнения ({stepCount}/{totalSteps})
              </p>
              {skill.steps.map((step, i) => {
                const done = stepCount > 0 && i < stepCount;
                return (
                  <div
                    key={i}
                    className="flex items-start gap-3 rounded-xl p-3 cursor-pointer transition-theme"
                    style={{
                      backgroundColor: done ? "var(--color-success-light)" : "var(--color-surface-secondary)",
                    }}
                    onClick={(e) => { e.stopPropagation(); onStepToggle(i); }}
                  >
                    <span
                      className="w-5 h-5 rounded flex items-center justify-center text-xs font-bold flex-shrink-0"
                      style={{
                        backgroundColor: done ? "var(--color-success)" : "transparent",
                        border: done ? "none" : "2px solid var(--color-border)",
                        color: done ? "#ffffff" : "var(--color-text-tertiary)",
                      }}
                    >
                      {done ? "✓" : i + 1}
                    </span>
                    <p className="text-sm leading-relaxed" style={{ color: done ? "var(--color-text-tertiary)" : "var(--color-text-secondary)" }}>
                      {step}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Tip */}
            {skill.tip && (
              <div
                className="rounded-xl p-3"
                style={{
                  backgroundColor: "var(--color-accent-light)",
                  border: "1px solid var(--color-accent)",
                }}
              >
                <p className="text-sm" style={{ color: "var(--color-text-secondary)" }}>
                  <span className="font-semibold">💡 Совет:</span> {skill.tip}
                </p>
              </div>
            )}

            {/* Timer */}
            {skill.duration && (
              <button
                onClick={(e) => { e.stopPropagation(); onTimerToggle(); }}
                className="w-full py-2.5 rounded-xl text-sm font-medium transition-theme"
                style={{
                  backgroundColor: showTimer ? "var(--color-primary-light)" : "var(--color-surface-secondary)",
                  color: showTimer ? "var(--color-primary)" : "var(--color-text-secondary)",
                }}
              >
                {showTimer ? "✕ Скрыть таймер" : "⏱ Запустить таймер"}
              </button>
            )}
            {showTimer && skill.duration && <TimerDisplay duration={skill.duration} onClose={onTimerToggle} />}

            {/* Practice button */}
            <Button
              variant={isPracticed ? "secondary" : "primary"}
              size="md"
              className="w-full"
              onClick={() => onPracticed()}
            >
              {isPracticed ? "✅ Выполнено (отменить)" : "Отметить как выполненное"}
            </Button>

            {/* Quick rating */}
            {isPracticed && !isRated && (
              <div className="flex items-center gap-2 justify-center pt-1">
                <span className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>Помогло?</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={(e) => { e.stopPropagation(); onFeedback(star); }}
                    className="text-lg transition-transform hover:scale-125"
                    style={{ color: "var(--color-text-tertiary)" }}
                  >☆</button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}