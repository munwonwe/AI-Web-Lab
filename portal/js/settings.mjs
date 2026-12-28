export const STORAGE_KEY = 'ai-web-lab.dreamscape.settings.v1';
export const themes = Object.freeze([
  { id: 'rain', name: 'Rainy City', label: '비', symbol: '☂', sound: 'rain' },
  { id: 'snow', name: 'Silent Snow', label: '눈', symbol: '❄', sound: 'winter' },
  { id: 'sun', name: 'Sunny Horizon', label: '화창한 날', symbol: '☀', sound: 'wind' },
  { id: 'stars', name: 'Starlight Universe', label: '별이 빛나는 밤', symbol: '✧', sound: 'city' },
  { id: 'twilight', name: 'Golden Twilight', label: '노을', symbol: '◒', sound: 'wind' },
  { id: 'fog', name: 'Dream Fog', label: '안개', symbol: '≋', sound: 'city' },
  { id: 'storm', name: 'Electric Storm', label: '폭풍우', symbol: 'ϟ', sound: 'storm' },
]);
export const defaults = Object.freeze({
  mode: 'manual', theme: 'rain', randomTheme: 'rain',
  motion: true, intensity: 65, lowPower: false, volume: 35,
  muted: false, audioRequested: false, explorer: 'list'
});
const validTheme = value => themes.some(theme => theme.id === value);
const numberInRange = (value, fallback) => typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : fallback;
export function normalizeSettings(value) {
  const saved = value && typeof value === 'object' ? value : {};
  return {
    mode: ['manual', 'auto', 'random'].includes(saved.mode) ? saved.mode : defaults.mode,
    theme: validTheme(saved.theme) ? saved.theme : defaults.theme,
    randomTheme: validTheme(saved.randomTheme) ? saved.randomTheme : defaults.randomTheme,
    motion: typeof saved.motion === 'boolean' ? saved.motion : defaults.motion,
    intensity: numberInRange(saved.intensity, defaults.intensity),
    lowPower: typeof saved.lowPower === 'boolean' ? saved.lowPower : defaults.lowPower,
    volume: numberInRange(saved.volume, defaults.volume),
    muted: saved.muted === true,
    audioRequested: saved.audioRequested === true,
    explorer: saved.explorer === 'map' ? 'map' : 'list'
  };
}
export function readSettings() {
  try { return normalizeSettings(JSON.parse(localStorage.getItem(STORAGE_KEY))); }
  catch { return { ...defaults }; }
}
export function storeSettings(value) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizeSettings(value))); }
  catch { /* The session still works when storage is unavailable. */ }
}
export function themeForTime(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 7) return 'fog';
  if (hour >= 7 && hour < 17) return 'sun';
  if (hour >= 17 && hour < 20) return 'twilight';
  return 'stars';
}
export function randomTheme(current, random = Math.random) {
  const choices = themes.filter(theme => theme.id !== current);
  return choices[Math.floor(random() * choices.length)].id;
}
export function activeTheme(settings, date = new Date()) {
  if (settings.mode === 'auto') return themeForTime(date);
  if (settings.mode === 'random') return settings.randomTheme;
  return settings.theme;
}
