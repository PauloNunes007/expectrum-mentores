import { useCallback, useEffect, useState } from 'react'

type State<T> = { status: 'loading' } | { status: 'error'; error: Error } | { status: 'success'; data: T }

/**
 * Carrega dados e expõe os três estados que toda tela precisa desenhar:
 * carregando, erro e sucesso. `reload` tenta de novo.
 */
/** `deps`: quando mudam, carrega de novo (ex.: semana escolhida). */
export function useAsync<T>(load: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<State<T>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    setState({ status: 'loading' })
    load().then(
      (data) => active && setState({ status: 'success', data }),
      (error: unknown) => active && setState({ status: 'error', error: error instanceof Error ? error : new Error(String(error)) }),
    )
    return () => {
      active = false
    }
  }, [attempt, ...deps])

  const reload = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((n) => n + 1)
  }, [])

  return { ...state, reload }
}
