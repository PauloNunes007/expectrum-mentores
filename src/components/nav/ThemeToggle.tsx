import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from '../../theme/ThemeProvider'
import type { ThemePreference } from '../../theme/theme'
import './Nav.css'

const options: Array<{ value: ThemePreference; label: string; icon: typeof Sun }> = [
  { value: 'light', label: 'Claro', icon: Sun },
  { value: 'dark', label: 'Escuro', icon: Moon },
  { value: 'system', label: 'Automático', icon: Monitor },
]

/** Seletor de tema: claro, escuro ou automático (segue o sistema). */
export function ThemeToggle({ showLabels = true, alwaysLabels = false }: { showLabels?: boolean; /** Mostra os nomes também no celular. */ alwaysLabels?: boolean }) {
  const { preference, setPreference } = useTheme()
  return (
    <fieldset className={alwaysLabels ? 'theme-toggle theme-toggle--labels' : 'theme-toggle'}>
      <legend className="sr-only">Tema</legend>
      {options.map(({ value, label, icon: Icon }) => (
        <label key={value} className="theme-toggle__option" title={label}>
          <input
            type="radio"
            name="tema"
            value={value}
            checked={preference === value}
            onChange={() => setPreference(value)}
            className="theme-toggle__input"
          />
          <span className="theme-toggle__face">
            <Icon aria-hidden="true" />
            <span className={showLabels ? 'theme-toggle__text' : 'sr-only'}>{label}</span>
          </span>
        </label>
      ))}
    </fieldset>
  )
}
