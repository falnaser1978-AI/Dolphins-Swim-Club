// Demo data for the sign-up journey. No database: everything lives here.
import { addDays, differenceInYears, eachDayOfInterval, isBefore } from "date-fns"

export type Lang = "en" | "ar"
export type Text = Record<Lang, string>

export type SeasonId = "winter" | "spring" | "summer"
export type PeriodId = "full" | "first" | "second"
export type ShiftId = "morning" | "afternoon" | "evening"
export type GroupId = "ducklings" | "dolphins" | "sharks"

export type Season = {
  id: SeasonId
  name: Text
  start: Date
  weeks: number
  photo: string
  photoPosition: string
  status: "open" | "few" | "full"
}

export const SEASONS: Season[] = [
  {
    id: "winter",
    name: { en: "Winter", ar: "الشتاء" },
    start: new Date(2027, 0, 2),
    weeks: 12,
    photo: "/img/under.jpg",
    photoPosition: "50% 60%",
    status: "open",
  },
  {
    id: "spring",
    name: { en: "Spring", ar: "الربيع" },
    start: new Date(2027, 3, 3),
    weeks: 12,
    photo: "/img/butterfly.jpg",
    photoPosition: "60% 50%",
    status: "few",
  },
  {
    id: "summer",
    name: { en: "Summer", ar: "الصيف" },
    start: new Date(2027, 6, 3),
    weeks: 8,
    photo: "/img/comp.jpg",
    photoPosition: "50% 30%",
    status: "full",
  },
]

export function seasonEnd(s: Season) {
  return addDays(s.start, s.weeks * 7 - 1)
}

export type Period = { id: PeriodId; name: Text; short: Text }

export const PERIODS: Period[] = [
  { id: "full", name: { en: "Full season", ar: "الموسم كامل" }, short: { en: "Full", ar: "كامل" } },
  { id: "first", name: { en: "First half", ar: "النصف الأول" }, short: { en: "1st half", ar: "الأول" } },
  { id: "second", name: { en: "Second half", ar: "النصف الثاني" }, short: { en: "2nd half", ar: "الثاني" } },
]

/** Price in KWD for one child, by period. Halves cost a little more per week. */
export function periodPrice(season: Season, period: PeriodId) {
  const perWeek = 5
  if (period === "full") return season.weeks * perWeek
  return Math.round((season.weeks / 2) * perWeek * 1.15)
}

export function periodRange(season: Season, period: PeriodId) {
  const half = (season.weeks / 2) * 7
  if (period === "first") return { from: season.start, to: addDays(season.start, half - 1) }
  if (period === "second") return { from: addDays(season.start, half), to: seasonEnd(season) }
  return { from: season.start, to: seasonEnd(season) }
}

export function periodWeeks(season: Season, period: PeriodId) {
  return period === "full" ? season.weeks : season.weeks / 2
}

export type Shift = {
  id: ShiftId
  name: Text
  days: number[] // 0 = Sunday
  daysLabel: Text
  time: string
  full: boolean
}

export const SHIFTS: Shift[] = [
  {
    id: "morning",
    name: { en: "Morning", ar: "صباحي" },
    days: [6, 1],
    daysLabel: { en: "Sat & Mon", ar: "السبت والاثنين" },
    time: "9:00 – 9:45",
    full: false,
  },
  {
    id: "afternoon",
    name: { en: "Afternoon", ar: "عصري" },
    days: [0, 2],
    daysLabel: { en: "Sun & Tue", ar: "الأحد والثلاثاء" },
    time: "16:00 – 16:45",
    full: false,
  },
  {
    id: "evening",
    name: { en: "Evening", ar: "مسائي" },
    days: [1, 3],
    daysLabel: { en: "Mon & Wed", ar: "الاثنين والأربعاء" },
    time: "18:30 – 19:15",
    full: true,
  },
]

export type Group = {
  id: GroupId
  name: Text
  minAge: number
  maxAge: number
  about: Text
  placesLeft: number | null
}

export const GROUPS: Group[] = [
  {
    id: "ducklings",
    name: { en: "Ducklings", ar: "البطّ الصغير" },
    minAge: 3,
    maxAge: 5,
    about: {
      en: "Water confidence with a parent nearby. Max 6 per coach.",
      ar: "الثقة في الماء بقرب أحد الوالدين. 6 أطفال كحد أقصى لكل مدرب.",
    },
    placesLeft: null,
  },
  {
    id: "dolphins",
    name: { en: "Dolphins", ar: "الدلافين" },
    minAge: 6,
    maxAge: 9,
    about: {
      en: "Floating, kicking and first strokes. Max 8 per coach.",
      ar: "الطفو والركل وأولى الضربات. 8 أطفال كحد أقصى لكل مدرب.",
    },
    placesLeft: null,
  },
  {
    id: "sharks",
    name: { en: "Sharks", ar: "القروش" },
    minAge: 10,
    maxAge: 14,
    about: {
      en: "Freestyle, backstroke and diving. Max 10 per coach.",
      ar: "السباحة الحرة والظهر والغطس. 10 أطفال كحد أقصى لكل مدرب.",
    },
    placesLeft: 3,
  },
]

export function groupForAge(age: number): Group | undefined {
  return GROUPS.find((g) => age >= g.minAge && age <= g.maxAge)
}

export function ageOn(dob: Date, on: Date) {
  return differenceInYears(on, dob)
}

export function lessonDates(season: Season, period: PeriodId, shift: ShiftId) {
  const { from, to } = periodRange(season, period)
  const days = SHIFTS.find((s) => s.id === shift)!.days
  return eachDayOfInterval({ start: from, end: to }).filter((d) => days.includes(d.getDay()))
}

export const AREAS = [
  "Salmiya",
  "Hawalli",
  "Jabriya",
  "Rumaithiya",
  "Mishref",
  "Bayan",
  "Mubarak Al-Kabeer",
  "Kuwait City",
  "Sharq",
  "Dasma",
  "Shaab",
  "Surra",
  "Yarmouk",
  "Qurtuba",
  "Abdullah Al-Salem",
  "Shuwaikh",
  "Farwaniya",
  "Khaitan",
  "Jahra",
  "Fahaheel",
  "Mangaf",
  "Abu Halifa",
  "Sabah Al-Salem",
  "Messila",
]

export const SIBLING_RATES = [0, 0.1, 0.15] // 1st child, 2nd, 3rd and later
export const PROMO_CODES: Record<string, number> = { SPLASH5: 5 }

export function siblingRate(index: number) {
  return SIBLING_RATES[Math.min(index, SIBLING_RATES.length - 1)]
}

export function isPast(d: Date, today = new Date()) {
  return isBefore(d, today)
}
