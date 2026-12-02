import { useCallback, useEffect, useRef, useState } from 'react'

type State<T> = { status: 'loading' } | { status: 'error'; error: Error } | { status: 'success'; data: T }

/**
 * Carrega dados e expõe os três estados que toda tela precisa desenhar:
 * carregando, erro e sucesso. `reload` tenta de novo.
 */
/** `deps`: quando mudam, carrega de novo (ex.: semana escolhida). */
export function useAsync<T>(load: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<State<T>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const silent = useRef(false)

  useEffect(() => {
    let active = true
    // "refresh" atualiza sem trocar a tela pelo carregamento (mantém o que já está visível).
    if (!silent.current) setState({ status: 'loading' })
    silent.current = false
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

  /** Recarrega em segundo plano, sem mostrar o estado de carregamento. */
  const refresh = useCallback(() => {
    silent.current = true
    setAttempt((n) => n + 1)
  }, [])

  return { ...state, reload, refresh }
}
