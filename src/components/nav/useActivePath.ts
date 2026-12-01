import { useLocation } from 'react-router-dom'

/** Decide se um item de navegação está ativo (inclui subpáginas). */
export function useIsActive(currentPath?: string) {
  const location = useLocation()
  const path = currentPath ?? location.pathname
  return (to: string, end = false) => path === to || (!end && to !== '/' && path.startsWith(`${to}/`))
}
