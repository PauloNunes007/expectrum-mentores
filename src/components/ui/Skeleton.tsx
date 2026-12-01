import { cx } from './cx'
import './Skeleton.css'

interface SkeletonProps {
  width?: string
  height?: string
  /** text: linha de texto; block: cartão/área. */
  shape?: 'text' | 'block' | 'circle'
  className?: string
}

/** Marcador de carregamento. Leitores de tela ouvem o texto do contêiner (aria-busy). */
export function Skeleton({ width = '100%', height, shape = 'text', className }: SkeletonProps) {
  return <span aria-hidden="true" className={cx('skeleton', `skeleton--${shape}`, className)} style={{ width, height }} />
}
