/**
 * Preferência de tema da pessoa.
 * - 'light' / 'dark': força o tema.
 * - 'system': segue o sistema operacional (tema automático).
 * A escolha fica salva no navegador. O index.html aplica antes da tela
 * aparecer, para não "piscar" o tema errado.
 */
export type ThemePreference = 'light' | 'dark' | 'system'

export const THEME_STORAGE_KEY = 'tema'

export function readThemePreference(): ThemePreference {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY)
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved
  } catch {
    /* navegador sem armazenamento: usa o automático */
  }
  return 'system'
}

export function applyThemePreference(pref: ThemePreference) {
  const root = document.documentElement
  if (pref === 'system') root.removeAttribute('data-theme')
  else root.setAttribute('data-theme', pref)
  try {
    localStorage.setItem(THEME_STORAGE_KEY, pref)
  } catch {
    /* ignora */
  }
}
