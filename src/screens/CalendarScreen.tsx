import { useState, useEffect, useRef } from "react";
import { loadSessions, SessionEntry, deleteSession, clearAllSessions } from "../utils/sessionStore";
import {
  groupSessionsByDate,
  getSessionStats,
  getEmotionName,
  getDayColor,
} from "../utils/calendarStore";
import { emotions } from "../data/dbtData";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

interface Props {
  onNavigate: (screen: string, params?: Record<string, string>) => void;
}

const MONTHS = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь",
];

const DAYS_OF_WEEK = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

export default function CalendarScreen({ onNavigate }: Props) {
  const sessions = loadSessions();
  const grouped = groupSessionsByDate(sessions);
  const stats = getSessionStats(sessions);

  const now = new Date();
  const [currentMonth, setCurrentMonth] = useState(now.getMonth());
  const [currentYear, setCurrentYear] = useState(now.getFullYear());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setSelectedDate(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const prevMonth = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(currentYear - 1); }
    else setCurrentMonth(currentMonth - 1);
  };
  const nextMonth = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(currentYear + 1); }
    else setCurrentMonth(currentMonth + 1);
  };

  const firstDay = new Date(currentYear, currentMonth, 1);
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const startDayOfWeek = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
  const calendarDays: (number | null)[] = Array(startDayOfWeek).fill(null);
  for (let d = 1; d <= daysInMonth; d++) calendarDays.push(d);
  while (calendarDays.length % 7 !== 0) calendarDays.push(null);
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < calendarDays.length; i += 7) weeks.push(calendarDays.slice(i, i + 7));

  function dateKey(day: number): string {
    return `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }
  function handleDayClick(day: number) {
    const dk = dateKey(day);
    setSelectedDate(selectedDate === dk ? null : dk);
  }
  function getSessionsForDate(dk: string) { return grouped.get(dk) || []; }

  function getEmojiForEmotion(emotionId: string): string {
    return emotions.find((e) => e.id === emotionId)?.emoji || "❓";
  }
  function getAverageRating(session: SessionEntry): number {
    if (session.feedback.length === 0) return 0;
    return session.feedback.reduce((sum, f) => sum + f.rating, 0) / session.feedback.length;
  }

  function handleDeleteSession(timestamp: number) {
    deleteSession(timestamp);
    setSelectedDate(null);
    window.location.reload();
  }
  function handleClearAll() {
    clearAllSessions();
    window.location.reload();
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate("welcome")}
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-theme hover-lift"
            style={{
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              color: "var(--color-text-secondary)",
            }}
          >←</button>
          <div>
            <h1 className="text-xl font-bold" style={{ color: "var(--color-text)" }}>
              📅 Дневник сессий
            </h1>
            <p className="text-sm" style={{ color: "var(--color-text-tertiary)" }}>
              История ваших практик
            </p>
          </div>
        </div>
        {sessions.length > 0 && (
          <button
            onClick={() => setShowClearConfirm(true)}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-theme hover-lift"
            style={{
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              color: "var(--color-text-tertiary)",
            }}
            title="Очистить всё">🗑</button>
        )}
      </div>

      {/* Empty state */}
      {sessions.length === 0 && (
        <div className="text-center py-20" style={{ color: "var(--color-text-tertiary)" }}>
          <span className="text-6xl mb-4 block">📅</span>
          <p className="text-lg font-medium">Пока нет записей</p>
          <p className="text-sm mt-1">Пройдите сессию, чтобы увидеть календарь</p>
          <Button variant="primary" size="md" className="mt-5" onClick={() => onNavigate("emotion-select")}>
            Начать сессию
          </Button>
        </div>
      )}

      {sessions.length > 0 && (
        <>
          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
            <StatCard icon="🔥" label="Streak" value={`${stats.streak} дн.`} />
            <StatCard icon="📊" label="Сессии" value={`${stats.totalSessions} (${stats.thisMonthSessions} за мес.)`} />
            <StatCard icon="🏆" label="Часто" value={getEmotionName(stats.mostFrequentEmotion || "—").split(" ").slice(0, 2).join(" ")} />
            <StatCard icon="📈" label="Средняя" value={stats.averageIntensity.toFixed(1)} />
          </div>

          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-3">
            <button onClick={prevMonth} className="px-3 py-1 text-sm rounded-lg transition-theme hover-lift"
              style={{ color: "var(--color-primary)" }}>←</button>
            <h2 className="font-semibold" style={{ color: "var(--color-text)" }}>
              {MONTHS[currentMonth]} {currentYear}
            </h2>
            <button onClick={nextMonth} className="px-3 py-1 rounded-lg transition-theme hover-lift"
              style={{ color: "var(--color-primary)" }}>→</button>
          </div>

          {/* Calendar Grid */}
          <Card className="p-3 mb-4">
            <div className="grid grid-cols-7 mb-1">
              {DAYS_OF_WEEK.map((d) => (
                <div key={d} className="text-center text-xs font-medium py-1"
                  style={{ color: "var(--color-text-tertiary)" }}>{d}</div>
              ))}
            </div>
            {weeks.map((week, wi) => (
              <div key={wi} className="grid grid-cols-7">
                {week.map((day, di) => {
                  if (day === null) return <div key={di} className="aspect-square" />;
                  const dk = dateKey(day);
                  const daySessions = getSessionsForDate(dk);
                  const isSelected = selectedDate === dk;
                  const isToday = day === now.getDate() && currentMonth === now.getMonth() && currentYear === now.getFullYear();
                  let dayBg = "transparent";
                  if (daySessions.length > 0) {
                    const intensities = daySessions.map((s) => s.intensity);
                    dayBg = getDayColor(intensities);
                  }
                  return (
                    <button
                      key={di}
                      onClick={() => handleDayClick(day)}
                      className={`aspect-square flex items-center justify-center text-sm rounded-lg transition-all relative ${
                        isSelected ? "ring-2" : ""} ${isToday ? "font-extrabold" : ""} hover-lift`}
                      style={{
                        color: "var(--color-text)",
                        backgroundColor: daySessions.length > 0 ? dayBg : "transparent",
                        ...(isSelected && { ringColor: "var(--color-primary)" }),
                      }}
                    >
                      {day}
                      {daySessions.length > 1 && (
                        <span className="absolute -top-0.5 -right-0.5 text-[10px] font-bold"
                          style={{ color: "var(--color-primary)" }}>{daySessions.length}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </Card>

          {/* Selected Date Sessions */}
          {selectedDate && (
            <div className="card mb-4 animate-fade-in-up" ref={panelRef}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold" style={{ color: "var(--color-text)" }}>
                  {selectedDate.split("-").reverse().join(".")}
                </h3>
                <button onClick={() => setSelectedDate(null)}
                  className="text-lg" style={{ color: "var(--color-text-tertiary)" }}>✕</button>
              </div>
              {getSessionsForDate(selectedDate).map((session) => {
                const avgRating = getAverageRating(session);
                return (
                  <div key={session.timestamp} className="py-3 border-t first:border-0"
                    style={{ borderColor: "var(--color-border-light)" }}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{getEmojiForEmotion(session.emotionId)}</span>
                        <div>
                          <div className="font-medium text-sm" style={{ color: "var(--color-text)" }}>
                            {getEmotionName(session.emotionId)}
                          </div>
                          <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                            Интенсивность: {session.intensity}/10
                          </div>
                        </div>
                      </div>
                      <div className="text-right text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                        <div>{session.practicedSkills.length} навык.</div>
                        {avgRating > 0 && <div>★ {avgRating.toFixed(1)}</div>}
                      </div>
                    </div>
                    <div className="flex gap-2 mt-2">
                      <button onClick={() => onNavigate("emotion-select", { emotionId: session.emotionId })}
                        className="text-xs px-3 py-1 rounded-full transition-theme"
                        style={{
                          backgroundColor: "var(--color-primary-light)",
                          color: "var(--color-primary)",
                        }}>🔄 Повторить</button>
                      <button onClick={() => handleDeleteSession(session.timestamp)}
                        className="text-xs px-2 py-1 rounded"
                        style={{ color: "var(--color-text-tertiary)" }}>✕ Удалить</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Clear confirm modal */}
          {showClearConfirm && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
              <Card className="max-w-sm w-full space-y-4">
                <h3 className="font-semibold" style={{ color: "var(--color-text)" }}>
                  Очистить все записи?
                </h3>
                <p className="text-sm" style={{ color: "var(--color-text-tertiary)" }}>
                  Это действие нельзя отменить.
                </p>
                <div className="flex gap-3">
                  <Button variant="secondary" size="md" className="flex-1" onClick={() => setShowClearConfirm(false)}>
                    Отмена
                  </Button>
                  <Button variant="danger" size="md" className="flex-1" onClick={handleClearAll}>
                    Очистить
                  </Button>
                </div>
              </Card>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <Card className="text-center p-3">
      <div className="text-lg mb-1">{icon}</div>
      <div className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>{label}</div>
      <div className="text-sm font-semibold" style={{ color: "var(--color-text)" }}>{value}</div>
    </Card>
  );
}