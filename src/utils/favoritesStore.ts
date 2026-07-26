const STORAGE_KEY = "dbt_favorites";

export function getFavorites(): string[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

export function toggleFavorite(skillId: string): string[] {
  const favorites = getFavorites();
  const updated = favorites.includes(skillId)
    ? favorites.filter((id) => id !== skillId)
    : [...favorites, skillId];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {}
  return updated;
}

export function isFavorite(skillId: string): boolean {
  return getFavorites().includes(skillId);
}