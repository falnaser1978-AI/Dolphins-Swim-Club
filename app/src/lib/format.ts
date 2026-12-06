import { format } from "date-fns"
import { arSA, enGB } from "date-fns/locale"
import type { Lang } from "./data"

// arSA writes Arabic-Indic digits; the design system keeps Western digits in Arabic too.
const toWestern = (s: string) => s.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))

export const dateLocale = (lang: Lang) => (lang === "ar" ? arSA : enGB)

export function fmt(d: Date, pattern: string, lang: Lang) {
  return toWestern(format(d, pattern, { locale: dateLocale(lang) }))
}

export const range = (a: Date, b: Date, lang: Lang) => `${fmt(a, "d MMM", lang)} – ${fmt(b, "d MMM", lang)}`

export const money = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1))
