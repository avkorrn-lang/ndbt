import { SessionEntry } from "./sessionStore";
import { emotions } from "../data/dbtData";

// ================================================================
// Агрегация сессий для календаря
// ================================================================

export function groupSessionsByDate(sessions: SessionEntry[]): Map<string, SessionEntry[]> {
  const map = new Map<string, SessionEntry[]>();
  for (const session of sessions) {
    const dateKey = new Date(session.timestamp).toISOString().slice(0, 10); // "YYYY-MM-DD"
    const existing = map.get(dateKey);
    if (existing) {
      existing.push(session);
    } else {
      map.set(dateKey, [session]);
    }
  }
  return map;
}

export interface SessionStats {
  totalSessions: number;
  thisMonthSessions: number;
  streak: number;
  mostFrequentEmotion: string | null;
  averageIntensity: number;
}

export function getSessionStats(sessions: SessionEntry[]): SessionStats {
  const now = new Date();
  const thisMonth = now.getMonth();
  const thisYear = now.getFullYear();
  const thisMonthSessions = sessions.filter((s) => {
    const d = new Date(s.timestamp);
    return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
  }).length;

  // Streak — количество дней подряд, считая от вчера
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dateSet = new Set<string>();
  for (const s of sessions) {
    dateSet.add(new Date(s.timestamp).toISOString().slice(0, 10));
  }
  let checkDate = new Date(today);
  checkDate.setDate(checkDate.getDate() - 1); // начинаем со вчера
  while (dateSet.has(checkDate.toISOString().slice(0, 10))) {
    streak++;
    checkDate.setDate(checkDate.getDate() - 1);
  }
  // Проверяем сегодня
  if (dateSet.has(today.toISOString().slice(0, 10))) {
    streak++;
  }

  // Самая частая эмоция
  const emotionCount: Record<string, number> = {};
  for (const s of sessions) {
    emotionCount[s.emotionId] = (emotionCount[s.emotionId] || 0) + 1;
  }
  let mostFrequentEmotion: string | null = null;
  let maxCount = 0;
  for (const [emotionId, count] of Object.entries(emotionCount)) {
    if (count > maxCount) {
      maxCount = count;
      mostFrequentEmotion = emotionId;
    }
  }

  // Средняя интенсивность
  const totalIntensity = sessions.reduce((sum, s) => sum + s.intensity, 0);
  const averageIntensity = sessions.length > 0 ? totalIntensity / sessions.length : 0;

  return {
    totalSessions: sessions.length,
    thisMonthSessions,
    streak,
    mostFrequentEmotion,
    averageIntensity,
  };
}

export function getDateRange(sessions: SessionEntry[]): { minDate: Date; maxDate: Date } | null {
  if (sessions.length === 0) return null;
  let min = Infinity;
  let max = 0;
  for (const s of sessions) {
    if (s.timestamp < min) min = s.timestamp;
    if (s.timestamp > max) max = s.timestamp;
  }
  return { minDate: new Date(min), maxDate: new Date(max) };
}

export function getEmotionName(emotionId: string): string {
  const emotion = emotions.find((e) => e.id === emotionId);
  return emotion ? `${emotion.emoji} ${emotion.name}` : emotionId;
}

export function getDayColor(intensities: number[]): string {
  const avg = intensities.reduce((a, b) => a + b, 0) / intensities.length;
  if (avg <= 3) return "bg-green-200 text-green-900";
  if (avg <= 6) return "bg-orange-200 text-orange-900";
  return "bg-red-200 text-red-900";
}