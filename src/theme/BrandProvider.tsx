import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { applyBrand, readBrand, saveBrand, type BrandSettings } from './brand'

interface BrandContextValue {
  brand: BrandSettings
  /** Salva e aplica a marca na plataforma inteira (mentor e alunos). */
  setBrand: (b: BrandSettings) => void
}

const BrandContext = createContext<BrandContextValue | null>(null)

export function BrandProvider({ children }: { children: ReactNode }) {
  const [brand, setState] = useState<BrandSettings>(readBrand)

  useEffect(() => {
    applyBrand(brand)
  }, [brand])

  const setBrand = useCallback((b: BrandSettings) => {
    saveBrand(b)
    setState(b)
  }, [])

  return <BrandContext.Provider value={{ brand, setBrand }}>{children}</BrandContext.Provider>
}

export function useBrand() {
  const ctx = useContext(BrandContext)
  if (!ctx) throw new Error('useBrand precisa estar dentro de <BrandProvider>')
  return ctx
}
