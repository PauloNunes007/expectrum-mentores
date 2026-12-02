import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { useAuth } from '../auth/AuthProvider'
import { getBrand, saveBrandSettings } from '../data/api'
import { applyBrand, DEFAULT_BRAND, type BrandSettings } from './brand'

interface BrandContextValue {
  brand: BrandSettings
  /** Salva no banco e aplica (vale para o mentor e para todos os alunos dele). */
  setBrand: (b: BrandSettings) => Promise<void>
}

const BrandContext = createContext<BrandContextValue | null>(null)

/**
 * Marca exibida para quem está conectado: o mentor vê a dele; o aluno vê a
 * do mentor dele; sem login, a marca padrão. Vem do banco, nunca do navegador.
 */
export function BrandProvider({ children }: { children: ReactNode }) {
  const { profile } = useAuth()
  const [brand, setState] = useState<BrandSettings>(DEFAULT_BRAND)

  useEffect(() => {
    let active = true
    if (!profile) {
      setState(DEFAULT_BRAND)
      return
    }
    getBrand().then((b) => {
      if (active) setState(b ? { name: b.name, hue: b.hue, saturation: b.saturation } : DEFAULT_BRAND)
    })
    return () => {
      active = false
    }
  }, [profile?.id, profile?.mentor_id])

  useEffect(() => {
    applyBrand(brand)
  }, [brand])

  const setBrand = useCallback(async (b: BrandSettings) => {
    await saveBrandSettings({ name: b.name, hue: b.hue, saturation: b.saturation })
    setState(b)
  }, [])

  return <BrandContext.Provider value={{ brand, setBrand }}>{children}</BrandContext.Provider>
}

export function useBrand() {
  const ctx = useContext(BrandContext)
  if (!ctx) throw new Error('useBrand precisa estar dentro de <BrandProvider>')
  return ctx
}
