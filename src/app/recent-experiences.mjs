export const recentExperiencesKey = 'many-doors:recent:v1';
const limit = 12;

export function recentExperiences() {
  try {
    const stored = JSON.parse(localStorage.getItem(recentExperiencesKey));
    if (!Array.isArray(stored)) return [];
    return [...new Set(stored.filter(id => typeof id === 'string'))].slice(0, limit);
  } catch {
    return [];
  }
}

export function rememberExperience(id) {
  if (!id) return;
  try {
    const recent = [id, ...recentExperiences().filter(previous => previous !== id)].slice(0, limit);
    localStorage.setItem(recentExperiencesKey, JSON.stringify(recent));
  } catch {
    // Browsing remains available when local storage is disabled.
  }
}
