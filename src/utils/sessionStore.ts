import { Profile } from "../data/dbtData";

export interface SkillFeedback {
  skillId: string;
  rating: number; // 1-5
}

export interface SessionEntry {
  timestamp: number;
  profile: Profile;
  emotionId: string;
  intensity: number;
  practicedSkills: string[];
  feedback: SkillFeedback[];
}

const SESSION_KEY = "dbt_sessions";
const MAX_SESSIONS = 20;

export function loadSessions(): SessionEntry[] {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) return JSON.parse(raw) as SessionEntry[];
  } catch {}
  return [];
}

export function saveSession(entry: SessionEntry) {
  try {
    const sessions = loadSessions();
    sessions.unshift(entry);
    if (sessions.length > MAX_SESSIONS) sessions.length = MAX_SESSIONS;
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessions));
  } catch {}
}

export function saveSkillFeedback(
  emotionId: string,
  intensity: number,
  skillId: string,
  rating: number
) {
  try {
    const sessions = loadSessions();
    // Find most recent matching session
    const session = sessions.find(
      (s) => s.emotionId === emotionId && s.intensity === intensity
    );
    if (session) {
      const existing = session.feedback.findIndex((f) => f.skillId === skillId);
      if (existing >= 0) {
        session.feedback[existing].rating = rating;
      } else {
        session.feedback.push({ skillId, rating });
      }
      localStorage.setItem(SESSION_KEY, JSON.stringify(sessions));
    }
  } catch {}
}

export function getLastSession() {
  const sessions = loadSessions();
  return sessions.length > 0 ? sessions[0] : null;
}

export function deleteSession(timestamp: number) {
  try {
    const sessions = loadSessions();
    const filtered = sessions.filter((s) => s.timestamp !== timestamp);
    localStorage.setItem(SESSION_KEY, JSON.stringify(filtered));
  } catch {}
}

export function clearAllSessions() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {}
}
