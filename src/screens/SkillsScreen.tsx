import { useState, useEffect, useRef, useMemo } from "react";
import { skills, emotions, type Profile, getProfileLabel } from "../data/dbtData";
import { getFavorites, toggleFavorite } from "../utils/favoritesStore";
import { saveSession } from "../utils/sessionStore";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";

// ─── Intensity labels ───
const intLabels: Record<number, { label: string; color: string; emoji: string }> = {
  1: { label: "Минимальная", color: "#22c55e", emoji: "😌" },
  2: { label: "Очень лёгкая", color: "#4ade80", emoji: "🙂" },
  3: { label: "Лёгкая", color: "#a3e635", emoji: "😊" },
  4: { label: "Умеренная", color: "#facc15", emoji: "🤔" },
  5: { label: "Средняя", color: "#fb923c", emoji: "😟" },
  6: { label: "Заметная", color: "#f87171", emoji: "😰" },
  7: { label: "Высокая", color: "#ef4444", emoji: "😥" },
  8: { label: "Очень высокая", color: "#dc2626", emoji: "😫" },
  9: { label: "Почти пик", color: "#b91c1c", emoji: "😩" },
  10: { label: "Пик", color: "#991b1b", emoji: "🤯" },
};

interface Props {
  emotionId: string;
  intensity: number;
  profile: Profile;
  onBack: () => void;
  onNewSession: () => void;
  onHome: () => void;
  onCalendar: () => void;
}

// ─── Timer ring SVG ───
function TimerRing({ seconds, total, running, toggle }: {
  seconds: number;
  total: number;
  running: boolean;
  toggle: () => void;
}) {
  const r = 48;
  const circ = 2 * Math.PI * r;
  const pct = total > 0 ? seconds / total : 0;
  const offset = circ * (1 - pct);

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return (
    <div className="flex flex-col items-center gap-3">
      <button onClick={toggle} className="relative w-28 h-28 flex items-center justify-center group cursor-pointer">
        <svg className="w-28 h-28 -rotate-90" viewBox="0 0 112 112">
          <circle cx="56" cy="56" r={r} fill="none" stroke="var(--color-border)" strokeWidth="6" />
          <circle cx="56" cy="56" r={r} fill="none" stroke="var(--color-primary)" strokeWidth="6"
            strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
            style={{ transition: `stroke-dashoffset 0.4s ease` }} />
        </svg>
        <span className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-extrabold tabular-nums" style={{ color: "var(--color-text)" }}>
            {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </span>
          <span className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>
            {running ? "пауза" : "старт"}
          </span>
        </span>
      </button>
    </div>
  );
}

// ─── Stars rating ───
function StarRating({ rating, onChange }: { rating: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button key={star} onClick={() => onChange(star)}
          className="text-2xl transition-transform duration-150 hover:scale-125 cursor-pointer"
          style={{ color: star <= rating ? "#f59e0b" : "var(--color-border)" }}
          aria-label={`Оценка ${star}`}>
          ★
        </button>
      ))}
    </div>
  );
}

// ─── Confetti burst ───
function confettiBurst() {
  for (let i = 0; i < 30; i++) {
    const el = document.createElement("div");
    el.className = "confetti-piece";
    el.style.left = `${Math.random() * 100}%`;
    el.style.setProperty("--x", `${(Math.random() - 0.5) * 200}px`);
    el.style.setProperty("--y", `${-Math.random() * 300 - 50}px`);
    el.style.setProperty("--r", `${Math.random() * 720}deg`);
    el.style.backgroundColor = ["#6366f1", "#f59e0b", "#22c55e", "#ef4444", "#8b5cf6"][Math.floor(Math.random() * 5)];
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 900);
  }
}

// ─── Main component ───
export default function SkillsScreen({
  emotionId,
  intensity,
  profile,
  onBack,
  onNewSession,
  onHome,
  onCalendar,
}: Props) {
  const emotion = emotions.find((e) => e.id === emotionId)!;
  const intSign = intLabels[intensity] ?? { label: `Интенсивность`, color: "#6366f1", emoji: "📊" };
  const [favorites, setFavorites] = useState<string[]>(() => getFavorites());

  const favSet = useMemo(() => new Set(favorites), [favorites]);

  const toggleFav = (id: string) => {
    const updated = toggleFavorite(id);
    setFavorites([...updated]);
  };

  const [showFavoritesFirst, setShowFavoritesFirst] = useState(true);

  // Determine skills
  const matchedSkills = useMemo(() =>
    skills.filter((s) => {
      if (s.profile === "both") return true;
      const p = profile === "impulsive" ? "impulsive" : "hypercontrol";
      return s.profile === p;
    }),
  [profile]);

  const sortedSkills = useMemo(() => {
    const list = [...matchedSkills];
    if (showFavoritesFirst) {
      list.sort((a, b) => {
        const aFav = favSet.has(a.id) ? 0 : 1;
        const bFav = favSet.has(b.id) ? 0 : 1;
        return aFav - bFav;
      });
    }
    return list;
  }, [matchedSkills, showFavoritesFirst, favSet]);

  // Expanded skill
  const [expandedSkill, setExpandedSkill] = useState<string | null>(null);

  // Completed
  const [completed, setCompleted] = useState<Set<string>>(new Set());

  // Rating
  const [ratings, setRatings] = useState<Record<string, number>>({});

  // Timer
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const totalSeconds = 300;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev >= totalSeconds) {
            setTimerRunning(false);
            return totalSeconds;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerRunning, totalSeconds]);

  const toggleTimer = () => setTimerRunning((p) => !p);

  const handleComplete = (skillId: string) => {
    const newCompleted = new Set(completed);
    newCompleted.add(skillId);
    setCompleted(newCompleted);

    if (!ratings[skillId]) {
      setRatings((prev) => ({ ...prev, [skillId]: 3 }));
    }

    saveSession({
      timestamp: Date.now(),
      profile: profile ?? "impulsive",
      emotionId,
      intensity,
      practicedSkills: [...newCompleted],
      feedback: Object.entries(ratings).map(([skillId, rating]) => ({
        skillId,
        rating,
      })),
    });

    confettiBurst();
  };

  const rationaleLine = intensity >= 7
    ? "Высокая интенсивность — начните с навыков Осознанности для заземления."
    : "Подобраны техники под ваше состояние. Выберите навык чтобы увидеть инструкцию.";

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={onBack}
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-theme hover-lift"
          style={{ backgroundColor: "var(--color-surface)", border: "1px solid var(--color-border)", color: "var(--color-text-secondary)" }}
          aria-label="Назад">←</button>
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

      {/* Context */}
      <div className="mb-5 p-4 rounded-xl animate-fade-in-up flex flex-wrap items-center gap-3"
        style={{ backgroundColor: intSign.color + "10", border: `1px solid ${intSign.color}30` }}>
        <span className="text-2xl">{emotion.emoji}</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold" style={{ color: "var(--color-text)" }}>{emotion.name} · {intSign.label}</p>
          <p className="text-xs" style={{ color: "var(--color-text-secondary)" }}>{rationaleLine}</p>
        </div>
        <div className="flex items-center gap-1.5">
          <Badge variant="default">{intSign.emoji} {intensity}/10</Badge>
          {profile && <Badge variant="info">{profile === "impulsive" ? "🌊" : "🏔️"} {getProfileLabel(profile)}</Badge>}
        </div>
      </div>

      {/* Timer */}
      <div className="mb-6 flex justify-center">
        <TimerRing seconds={timerSeconds} total={totalSeconds} running={timerRunning} toggle={toggleTimer} />
      </div>

      {/* High intensity warning */}
      {intensity >= 8 && (
        <div className="mb-5 p-4 rounded-xl animate-pulse-slow flex items-start gap-3"
          style={{ backgroundColor: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.3)", color: "var(--color-text)" }}>
          <span>🚨</span>
          <p className="text-sm"><strong>Высокая интенсивность.</strong> Начните с первого навыка — он поможет успокоить нервную систему через тело.</p>
        </div>
      )}

      {/* Skills list */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold" style={{ color: "var(--color-text)" }}>Рекомендованные техники ({sortedSkills.length})</h3>
          <button onClick={() => setShowFavoritesFirst(!showFavoritesFirst)}
            className="text-xs px-3 py-1.5 rounded-full border transition-theme"
            style={{
              backgroundColor: showFavoritesFirst ? "var(--color-accent-light)" : "transparent",
              borderColor: showFavoritesFirst ? "var(--color-accent)" : "var(--color-border)",
              color: showFavoritesFirst ? "var(--color-accent-text)" : "var(--color-text-secondary)",
            }}>
            {showFavoritesFirst ? "⭐ Избранные вверх" : "По порядку"}
          </button>
        </div>

        <div className="space-y-3">
          {sortedSkills.map((skill, i) => {
            const isExpanded = expandedSkill === skill.id;
            const isCompleted = completed.has(skill.id);
            const isFavorite = favSet.has(skill.id);

            return (
              <div key={skill.id}
                className="rounded-2xl border transition-all duration-300 hover-lift animate-fade-in-up overflow-hidden"
                style={{
                  backgroundColor: "var(--color-surface)",
                  borderColor: isCompleted ? "var(--color-success-border)" : isExpanded ? "var(--color-primary)" : "var(--color-border)",
                  boxShadow: isCompleted ? "0 0 0 1px rgba(34,197,94,0.3)" : "var(--shadow-sm)",
                  animationDelay: `${i * 0.06}s`,
                }}>
                {/* Header */}
                <button onClick={() => setExpandedSkill(isExpanded ? null : skill.id)}
                  className="w-full text-left p-4 flex items-center gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 transition-transform duration-300 ${isExpanded ? "scale-110" : ""} ${isCompleted ? "animate-complete-bounce" : ""}`}
                      style={{
                        background: isCompleted
                          ? "linear-gradient(135deg, #22c55e20, #16a34a20)"
                          : "linear-gradient(135deg, var(--color-surface-secondary), var(--color-surface))",
                        border: `1px solid ${isCompleted ? "var(--color-success-border)" : "var(--color-border)"}`,
                      }}>
                      {isCompleted ? "✅" : "🧠"}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-semibold truncate" style={{ color: "var(--color-text)" }}>{skill.name}</h4>
                        {isFavorite && <span className="text-xs" title="Избранное">⭐</span>}
                      </div>
                      <p className="text-xs mt-0.5 truncate" style={{ color: "var(--color-text-tertiary)" }}>{skill.shortDescription}</p>
                    </div>
                  </div>
                  <span className="text-lg flex-shrink-0 transition-transform duration-200"
                    style={{ transform: isExpanded ? "rotate(90deg)" : "rotate(0deg)", color: "var(--color-text-tertiary)" }}>▸</span>
                </button>

                {/* Expanded content */}
                {isExpanded && (
                  <div className="px-4 pb-4 space-y-3 pt-1">
                    <p className="text-sm" style={{ color: "var(--color-text-secondary)", lineHeight: 1.6 }}>{skill.fullDescription}</p>
                    <div>
                      <h5 className="text-xs font-semibold mb-2 uppercase tracking-wider"
                        style={{ color: "var(--color-text-tertiary)" }}>Пошаговая инструкция</h5>
                      <div className="space-y-2">
                        {skill.steps.map((step, si) => (
                          <div key={si} className="flex gap-2 items-start">
                            <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5"
                              style={{ backgroundColor: "var(--color-primary-light)", color: "var(--color-primary)", border: "1px solid var(--color-primary)" }}>
                              {si + 1}
                            </span>
                            <p className="text-sm" style={{ color: "var(--color-text-secondary)" }}>{step}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                    {skill.tip && (
                      <div className="rounded-lg p-3 flex items-start gap-2 text-sm"
                        style={{ backgroundColor: "var(--color-accent-light)", border: "1px solid var(--color-accent)", color: "var(--color-text-secondary)" }}>
                        <span>💡</span><span>{skill.tip}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 pt-2 flex-wrap">
                      <button onClick={(e) => { e.stopPropagation(); toggleFav(skill.id); }}
                        className="text-base p-1.5 rounded-lg transition-theme hover-lift"
                        style={{ backgroundColor: "var(--color-surface-secondary)" }} title="В избранное">
                        {isFavorite ? "⭐" : "☆"}
                      </button>
                      {!isCompleted ? (
                        <Button size="sm" variant="primary" onClick={(e) => { e.stopPropagation(); handleComplete(skill.id); }}
                          className="animate-pulse-glow">✅ Выполнено</Button>
                      ) : (
                        <Badge variant="success">✓ Выполнено</Badge>
                      )}
                    </div>
                    {isCompleted && (
                      <div className="flex items-center gap-2 text-xs" style={{ color: "var(--color-text-secondary)" }}>
                        <span>Оценить:</span>
                        <StarRating rating={ratings[skill.id] || 0}
                          onChange={(v) => setRatings((prev) => ({ ...prev, [skill.id]: v }))} />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Empty */}
      {sortedSkills.length === 0 && (
        <div className="text-center py-12" style={{ color: "var(--color-text-tertiary)" }}>
          <p className="text-4xl mb-3">📭</p>
          <p className="text-lg font-medium">Нет подходящих навыков</p>
          <p className="text-sm mt-1">Попробуйте изменить профиль</p>
        </div>
      )}

      {/* Bottom */}
      <div className="flex items-center gap-3 mt-6 pt-4 border-t" style={{ borderColor: "var(--color-border)" }}>
        <Button variant="secondary" onClick={onNewSession} className="flex-1 text-sm" size="sm">Новая сессия</Button>
        <Button variant="primary" onClick={onHome} className="flex-1 text-sm" size="sm">На главную</Button>
      </div>
    </div>
  );
}