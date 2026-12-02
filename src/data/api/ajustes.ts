/** Marca do mentor e regras do radar (tabela mentor_settings). */
import { supabase } from '../../lib/supabase'
import { DEFAULT_RULES } from '../radar'
import { fail, me } from './base'
import type { RadarRules } from '../types'

export interface StoredBrand {
  name: string
  hue: number | null
  saturation: number
}

/** Mentor: a própria marca. Aluno: a marca do seu mentor (as regras do banco escolhem a linha). */
export async function getBrand(): Promise<StoredBrand | null> {
  const { data, error } = await supabase.from('mentor_settings').select('brand_name, brand_hue, brand_saturation').limit(1).maybeSingle()
  if (error || !data) return null
  return { name: data.brand_name ?? '', hue: data.brand_hue, saturation: Number(data.brand_saturation ?? 1) }
}

export async function saveBrandSettings(b: StoredBrand): Promise<void> {
  const uid = await me()
  const { error } = await supabase
    .from('mentor_settings')
    .upsert({ mentor_id: uid, brand_name: b.name, brand_hue: b.hue, brand_saturation: b.saturation, updated_at: new Date().toISOString() })
  fail(error)
}

export async function getRadarRules(): Promise<RadarRules> {
  const uid = await me()
  const { data, error } = await supabase
    .from('mentor_settings')
    .select('attention_below_percent, attention_after_days, missing_after_days')
    .eq('mentor_id', uid)
    .maybeSingle()
  fail(error)
  if (!data) return DEFAULT_RULES
  return {
    attentionBelowPercent: data.attention_below_percent,
    attentionAfterDays: data.attention_after_days,
    missingAfterDays: data.missing_after_days,
  }
}

export async function saveRadarRules(r: RadarRules): Promise<void> {
  const uid = await me()
  const { error } = await supabase.from('mentor_settings').upsert({
    mentor_id: uid,
    attention_below_percent: r.attentionBelowPercent,
    attention_after_days: r.attentionAfterDays,
    missing_after_days: r.missingAfterDays,
    updated_at: new Date().toISOString(),
  })
  fail(error)
}
