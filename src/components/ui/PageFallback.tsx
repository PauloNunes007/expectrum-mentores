import { Skeleton } from './Skeleton'

/** Espaço reservado enquanto o código de uma tela carrega (só na primeira visita). */
export function PageFallback() {
  return (
    <div aria-busy="true" aria-label="Carregando a tela" style={{ display: 'grid', gap: 'var(--space-4)' }}>
      <Skeleton width="40%" height="2rem" />
      <Skeleton shape="block" height="10rem" />
      <Skeleton shape="block" height="6rem" />
    </div>
  )
}
