import { useState, useEffect, useRef } from "react";
import { loadSessions, SessionEntry, deleteSession, clearAllSessions } from "../utils/sessionStore";
import {
  groupSessionsByDate,
  getSessionStats,
  getEmotionName,
  getDayColor,
  SessionStats,
} from "../utils/calendarStore";
import { emotions } from "../data/dbtData";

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
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  // Генерация сетки календаря
  const firstDay = new Date(currentYear, currentMonth, 1);
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const startDayOfWeek = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1; // Пн=0, Вс=6
  const calendarDays: (number | null)[] = Array(startDayOfWeek).fill(null);
  for (let d = 1; d <= daysInMonth; d++) {
    calendarDays.push(d);
  }
  // Дозаполняем до конца недели (7 колонок)
  while (calendarDays.length % 7 !== 0) {
    calendarDays.push(null);
  }

  const weeks: (number | null)[][] = [];
  for (let i = 0; i < calendarDays.length; i += 7) {
    weeks.push(calendarDays.slice(i, i + 7));
  }

  function handleDayClick(day: number) {
    const dateKey = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    setSelectedDate(selectedDate === dateKey ? null : dateKey);
  }

  function getSessionsForDate(dateKey: string): SessionEntry[] {
    return grouped.get(dateKey) || [];
  }

  function handleRepeatSession(session: SessionEntry) {
    onNavigate("emotion-select", { emotionId: session.emotionId });
  }

  function getEmojiForEmotion(emotionId: string): string {
    const emotion = emotions.find((e) => e.id === emotionId);
    return emotion?.emoji || "❓";
  }

  function getAverageRating(session: SessionEntry): number {
    if (session.feedback.length === 0) return 0;
    return session.feedback.reduce((sum, f) => sum + f.rating, 0) / session.feedback.length;
  }

  function handleDeleteSession(timestamp: number) {
    deleteSession(timestamp);
    // Force re-render by reloading — просто используем window.location.reload
    // или обновим состояние через перерендер. Используем триггер.
    setSelectedDate(null);
    // Принудительно обновим — используем window.location.reload для простоты
    window.location.reload();
  }

  function handleClearAll() {
    clearAllSessions();
    window.location.reload();
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white p-4">
      {/* Хедер */}
      <div className="max-w-lg mx-auto mb-4 flex items-center justify-between">
        <button
          onClick={() => onNavigate("welcome")}
          className="text-gray-500 hover:text-gray-700 transition px-3 py-1.5 rounded-lg hover:bg-gray-100"
        >
          ← Назад
        </button>
        <h1 className="text-xl font-bold text-indigo-800">📅 Дневник сессий</h1>
        {sessions.length > 0 && (
          <button
            onClick={() => setShowClearConfirm(true)}
            className="text-gray-400 hover:text-red-500 transition text-sm"
            title="Очистить все записи"
          >
            🗑
          </button>
        )}
      </div>

      {/* Пустой календарь */}
      {sessions.length === 0 && (
        <div className="max-w-lg mx-auto text-center py-16 text-gray-400">
          <div className="text-6xl mb-4">📅</div>
          <p className="text-lg">Пока нет записей</p>
          <p className="text-sm mt-2">Пройдите сессию, чтобы увидеть календарь</p>
          <button
            onClick={() => onNavigate("emotion-select")}
            className="mt-4 bg-indigo-500 text-white px-6 py-2 rounded-xl hover:bg-indigo-600 transition"
          >
            Начать сессию
          </button>
        </div>
      )}

      {sessions.length > 0 && (
        <>
          {/* Статистика */}
          <div className="max-w-lg mx-auto mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <StatCard icon="🔥" label="Streak" value={`${stats.streak} дн.`} />
            <StatCard icon="📊" label="Сессии" value={`${stats.totalSessions} (${stats.thisMonthSessions} за мес.)`} />
            <StatCard icon="🏆" label="Частая эмоция" value={getEmotionName(stats.mostFrequentEmotion || "—").split(" ").slice(0, 2).join(" ")} />
            <StatCard icon="📈" label="Средняя" value={stats.averageIntensity.toFixed(1)} />
          </div>

          {/* Навигация по месяцам */}
          <div className="max-w-lg mx-auto mb-2 flex items-center justify-between">
            <button onClick={prevMonth} className="text-indigo-600 hover:text-indigo-800 px-3 py-1">
              ←
            </button>
            <h2 className="text-lg font-semibold text-gray-700">
              {MONTHS[currentMonth]} {currentYear}
            </h2>
            <button onClick={nextMonth} className="text-indigo-600 hover:text-indigo-800 px-3 py-1">
              →
            </button>
          </div>

          {/* Календарная сетка */}
          <div className="max-w-lg mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-3">
            {/* Дни недели */}
            <div className="grid grid-cols-7 mb-1">
              {DAYS_OF_WEEK.map((d) => (
                <div key={d} className="text-center text-xs font-medium text-gray-400 py-1">
                  {d}
                </div>
              ))}
            </div>

            {/* Недели */}
            {weeks.map((week, wi) => (
              <div key={wi} className="grid grid-cols-7">
                {week.map((day, di) => {
                  if (day === null) return <div key={di} className="aspect-square" />;
                  const dateKey = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                  const daySessions = getSessionsForDate(dateKey);
                  const isSelected = selectedDate === dateKey;
                  const isToday =
                    day === now.getDate() &&
                    currentMonth === now.getMonth() &&
                    currentYear === now.getFullYear();

                  let dayColor = "";
                  if (daySessions.length > 0) {
                    const intensities = daySessions.map((s) => s.intensity);
                    dayColor = getDayColor(intensities);
                  }

                  return (
                    <button
                      key={di}
                      onClick={() => handleDayClick(day)}
                      className={`aspect-square flex items-center justify-center text-sm rounded-lg transition relative
                        ${isSelected ? "ring-2 ring-indigo-400" : ""}
                        ${isToday ? "font-bold" : ""}
                        ${daySessions.length > 0 ? dayColor + " cursor-pointer" : "text-gray-600 hover:bg-gray-50"}
                      `}
                    >
                      {day}
                      {daySessions.length > 1 && (
                        <span className="absolute -top-1 -right-1 text-[10px]">{daySessions.length}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Выбранный день — список сессий */}
          {selectedDate && (
            <div className="max-w-lg mx-auto mt-3" ref={panelRef}>
              <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-700">
                    {selectedDate.split("-").reverse().join(".")}
                  </h3>
                  <button
                    onClick={() => setSelectedDate(null)}
                    className="text-gray-400 hover:text-gray-600 text-xl leading-none"
                  >
                    ✕
                  </button>
                </div>
                {getSessionsForDate(selectedDate).map((session) => {
                  const avgRating = getAverageRating(session);
                  return (
                    <div
                      key={session.timestamp}
                      className="border-b border-gray-50 last:border-0 py-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{getEmojiForEmotion(session.emotionId)}</span>
                          <div>
                            <div className="font-medium text-gray-800 text-sm">
                              {getEmotionName(session.emotionId)}
                            </div>
                            <div className="text-xs text-gray-400">
                              Интенсивность: {session.intensity}/10
                            </div>
                          </div>
                        </div>
                        <div className="text-right text-xs text-gray-400">
                          <div>{session.practicedSkills.length} навыков</div>
                          {avgRating > 0 && (
                            <div>★ {avgRating.toFixed(1)}</div>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={() => handleRepeatSession(session)}
                          className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full hover:bg-indigo-100 transition"
                        >
                          🔄 Повторить эту сессию
                        </button>
                        <button
                          onClick={() => handleDeleteSession(session.timestamp)}
                          className="text-xs text-gray-400 hover:text-red-500 px-2 py-1 transition"
                        >
                          ✕ Удалить
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* Подтверждение очистки */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Очистить все записи?</h3>
            <p className="text-sm text-gray-500 mb-4">Это действие нельзя отменить.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-xl hover:bg-gray-200 transition"
              >
                Отмена
              </button>
              <button
                onClick={handleClearAll}
                className="flex-1 bg-red-500 text-white py-2 rounded-xl hover:bg-red-600 transition"
              >
                Очистить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm">
      <div className="text-lg mb-1">{icon}</div>
      <div className="text-xs text-gray-400">{label}</div>
      <div className="text-sm font-semibold text-gray-700">{value}</div>
    </div>
  );
}