import { THEMES, songOf } from "./themes.js";

export const themesOf = (L) => [L.theme, ...(L.backs || []).map((b) => b.theme)];

export async function loadShows(themes) {
  const missing = [];
  for (const t of themes) {
    if (THEMES[t]) continue;
    const id = songOf(t);
    const there = id && (await fetch(`/gen/shows/${id}.js`, { method: "HEAD" })).ok;
    const show = there ? (await import(`/gen/shows/${id}.js`).catch((e) => Promise.reject(new Error(`shows/${id}.js: ${e.message}`)))).default : null;
    const nth = Math.floor((t - 12) / 10);
    const look = show && nth ? (show.looks || [])[nth - 1] : show;
    if (!look) missing.push(show ? `${id}, look ${nth + 1}` : id || `theme ${t}`);
    THEMES[t] = look ? { ...look.theme, id, base: look.base ?? show.base ?? 0, show: nth ? { ...show, ...look } : show } : { ...THEMES[0], base: 0 };
  }
  return missing;
}
