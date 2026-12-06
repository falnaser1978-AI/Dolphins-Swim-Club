import {
  ageOn,
  GROUPS,
  groupForAge,
  periodPrice,
  PROMO_CODES,
  SEASONS,
  siblingRate,
  type GroupId,
  type PeriodId,
  type SeasonId,
  type ShiftId,
} from "./data"

export type SwimAnswers = { face?: string; swim?: string; notes: string[] }

export type Child = {
  id: string
  name: string
  day: string
  month: string
  year: string
  group?: GroupId // overrides the booking's group when their age needs it
  answers: SwimAnswers
  quizDone: boolean
}

export type Parent = {
  name: string
  relation: string
  mobile: string
  area: string | null
}

export type Payment = {
  method: "card" | "knet"
  number: string
  holder: string
  mm: string
  yy: string
  cvc: string
  terms: boolean
  photos: boolean
}

export type Booking = {
  step: number // 0 season · 1 class · 2 children · 3 discount · 4 pay · 5 done
  season?: SeasonId
  period?: PeriodId
  shift?: ShiftId
  group?: GroupId
  children: Child[]
  promo: string | null
  parent: Parent
  payment: Payment
  reference?: string
}

let nextId = 1
export function newChild(): Child {
  return { id: `c${nextId++}`, name: "", day: "", month: "", year: "", answers: { notes: [] }, quizDone: false }
}

export function initialBooking(): Booking {
  return {
    step: 0,
    period: "full",
    children: [newChild()],
    promo: null,
    parent: { name: "", relation: "", mobile: "", area: null },
    payment: { method: "card", number: "", holder: "", mm: "", yy: "", cvc: "", terms: false, photos: false },
  }
}

export const seasonOf = (b: Booking) => SEASONS.find((s) => s.id === b.season)

export function childDob(c: Child): Date | null {
  if (!c.day || !c.month || !c.year) return null
  const d = new Date(Number(c.year), Number(c.month) - 1, Number(c.day))
  return d.getMonth() === Number(c.month) - 1 ? d : null
}

export function childAge(b: Booking, c: Child): number | null {
  const dob = childDob(c)
  const s = seasonOf(b)
  return dob && s ? ageOn(dob, s.start) : null
}

export function childGroup(b: Booking, c: Child) {
  return GROUPS.find((g) => g.id === (c.group ?? b.group))!
}

/** "fits" | "wrong" (another group fits) | "none" (no class for this age) | null (no age yet) */
export function ageFit(b: Booking, c: Child) {
  const age = childAge(b, c)
  if (age === null) return null
  const g = childGroup(b, c)
  if (age >= g.minAge && age <= g.maxAge) return "fits" as const
  return groupForAge(age) ? ("wrong" as const) : ("none" as const)
}

export function prices(b: Booking) {
  const s = seasonOf(b)
  const each = s && b.period ? periodPrice(s, b.period) : 0
  // Sibling discount goes on the 2nd child onwards.
  const lines = b.children.map((c, i) => {
    const rate = siblingRate(i)
    return { child: c, base: each, rate, off: Math.round(each * rate * 10) / 10 }
  })
  const subtotal = lines.reduce((n, l) => n + l.base, 0)
  const sibling = lines.reduce((n, l) => n + l.off, 0)
  const promo = b.promo ? PROMO_CODES[b.promo] ?? 0 : 0
  const total = Math.max(0, Math.round((subtotal - sibling - promo) * 10) / 10)
  return { each, lines, subtotal, sibling, promo, total }
}

/** First thing missing on a step, or null when the step is complete. */
export function missing(b: Booking, step: number, t: import("./i18n").Dict): string | null {
  if (step === 0) return b.season ? null : t.seasons.hintPick
  if (step === 1) {
    if (!b.period) return t.klass.hintPeriod
    if (!b.shift) return t.klass.hintShift
    if (!b.group) return t.klass.hintGroup
    return null
  }
  if (step === 2) {
    for (const [i, c] of b.children.entries()) {
      const n = i + 1
      if (!c.name.trim()) return t.children.hintName(n)
      if (!childDob(c)) return t.children.hintDob(n)
      const fit = ageFit(b, c)
      if (fit === "wrong") return t.children.hintMove(c.name.trim(), groupForAge(childAge(b, c)!)!.name)
      if (fit !== "fits") return t.children.hintAge(n)
      if (!c.quizDone) return t.children.hintQuiz(n)
    }
    return null
  }
  if (step === 4) {
    const p = b.parent
    if (!p.name.trim()) return t.pay.hintName
    if (!p.relation) return t.pay.hintRelation
    if (p.mobile.replace(/\D/g, "").length !== 8) return t.pay.hintMobile
    if (!p.area) return t.pay.hintArea
    const pay = b.payment
    if (pay.method === "card") {
      const digits = pay.number.replace(/\D/g, "")
      if (digits.length < 15 || !pay.holder.trim() || !pay.mm || !pay.yy || pay.cvc.length < 3) return t.pay.hintCard
    }
    if (!pay.terms) return t.pay.hintTerms
    return null
  }
  return null
}

/** Which step a child problem lives on, for jumping back. */
export function firstChildWithIssue(b: Booking) {
  return b.children.findIndex(
    (c) => !c.name.trim() || !childDob(c) || ageFit(b, c) !== "fits" || !c.quizDone
  )
}
