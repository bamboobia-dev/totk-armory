import { useParams } from 'react-router'
import { vi, type Dict } from './vi'
import { en } from './en'

export type { Dict }
export type Lang = 'vi' | 'en'
export const LANGS: Lang[] = ['vi', 'en']
export const DICTS: Record<Lang, Dict> = { vi, en }

const STORAGE_KEY = 'totk-lang'

export function isLang(v: unknown): v is Lang {
  return v === 'vi' || v === 'en'
}

/** Language remembered from the last visit, falling back to Vietnamese. */
export function storedLang(): Lang {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    if (isLang(v)) return v
  } catch {
    /* storage unavailable */
  }
  return 'vi'
}

export function rememberLang(lang: Lang): void {
  try {
    localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    /* storage unavailable */
  }
}

/** Current language from the `/:lang` route segment. */
export function useLang(): { lang: Lang; t: Dict } {
  const { lang } = useParams()
  const l: Lang = isLang(lang) ? lang : 'vi'
  return { lang: l, t: DICTS[l] }
}
