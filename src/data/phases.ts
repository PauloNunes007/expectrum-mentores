import type { Phase } from './types'

/** Fases da preparação, na ordem. Textos curtos e diretos. */
export const PHASES: Array<{ id: Phase; label: string; description: string }> = [
  { id: 'base', label: 'Base', description: 'Construir os fundamentos de cada matéria.' },
  { id: 'aprofundamento', label: 'Aprofundamento', description: 'Mais exercícios e temas que mais caem.' },
  { id: 'reta-final', label: 'Reta final', description: 'Revisão, simulados e ritmo de prova.' },
  { id: 'segunda-fase', label: '2ª fase', description: 'Questões discursivas e redação.' },
]
