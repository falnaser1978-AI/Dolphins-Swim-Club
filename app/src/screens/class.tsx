import { ArrowRightIcon, BellIcon, ClockIcon } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { CtaBar, Question, Screen } from "@/components/shell"
import { useT } from "@/lib/i18n"
import { GROUPS, lessonDates, PERIODS, periodPrice, periodRange, SHIFTS, type GroupId, type PeriodId, type ShiftId } from "@/lib/data"
import { dateLocale, fmt, range } from "@/lib/format"
import { missing, seasonOf } from "@/lib/booking"
import type { ScreenProps } from "@/App"

const optionCard =
  "flex min-h-16 cursor-pointer items-start gap-3 rounded-xl border bg-card p-4 shadow-hair transition-colors hover:bg-muted/50 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:shadow-[inset_0_0_0_1px_var(--primary)] has-focus-visible:ring-3 has-focus-visible:ring-ring/50"

export function ClassScreen({ b, set, go }: ScreenProps) {
  const { t, lang } = useT()
  const season = seasonOf(b)!
  const hint = missing(b, 1, t)
  const period = b.period ?? "full"
  const { from, to } = periodRange(season, period)
  const lessons = b.shift ? lessonDates(season, period, b.shift) : []

  return (
    <>
      <Screen>
        {/* 1 · Period */}
        <section>
          <Question n={1} help={t.klass.periodHelp}>{t.klass.periodQ}</Question>
          <ButtonGroup className="w-full" aria-label={t.klass.periodQ}>
            {PERIODS.map((p) => (
              <Button
                key={p.id}
                variant={period === p.id ? "default" : "outline"}
                aria-pressed={period === p.id}
                className="flex-1 px-2"
                onClick={() => set((x) => ({ ...x, period: p.id as PeriodId }))}
              >
                {p.short[lang]}
              </Button>
            ))}
          </ButtonGroup>
          <Card className="mt-3 gap-0 py-0 shadow-hair">
            <CardContent className="flex items-center justify-between gap-3 p-4">
              <div>
                <p className="text-[17px] font-semibold">{PERIODS.find((p) => p.id === period)!.name[lang]}</p>
                <p className="text-base text-muted-foreground" dir="auto">{range(from, to, lang)}</p>
              </div>
              <div className="text-end">
                <p className="text-[17px] font-semibold whitespace-nowrap">{t.kwd(periodPrice(season, period))}</p>
                <p className="text-base text-muted-foreground">{t.klass.perChild}</p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* 2 · Shift */}
        <section>
          <Question n={2}>{t.klass.shiftQ}</Question>
          <RadioGroup value={b.shift ?? ""} onValueChange={(v) => set((x) => ({ ...x, shift: v as ShiftId }))} className="gap-2.5">
            {SHIFTS.map((s) => (
              <Label
                key={s.id}
                htmlFor={`shift-${s.id}`}
                className={cn(optionCard, "font-normal", s.full && "cursor-default border-dashed bg-transparent shadow-none hover:bg-transparent")}
              >
                <RadioGroupItem id={`shift-${s.id}`} value={s.id} disabled={s.full} className="mt-0.5" />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex items-center justify-between gap-2">
                    <span className={cn("text-[17px] font-semibold", s.full && "text-muted-foreground line-through")}>{s.name[lang]}</span>
                    {s.full ? <Badge variant="destructive" className="h-7 border border-destructive-border bg-destructive-bg px-2.5 text-base">{t.klass.full}</Badge> : null}
                  </span>
                  <span className="flex items-center gap-1.5 text-base text-muted-foreground">
                    <ClockIcon className="size-4" />
                    {s.daysLabel[lang]} · <span dir="ltr">{s.time}</span>
                  </span>
                  {s.full ? (
                    <Button
                      variant="outline"
                      className="mt-2 w-fit"
                      onClick={(e) => {
                        e.preventDefault()
                        toast.success(t.seasons.notified)
                      }}
                    >
                      <BellIcon data-icon="inline-start" /> {t.seasons.notify}
                    </Button>
                  ) : null}
                </div>
              </Label>
            ))}
          </RadioGroup>
        </section>

        {/* 3 · Group */}
        <section>
          <Question n={3} help={t.klass.groupHelp}>{t.klass.groupQ}</Question>
          <RadioGroup value={b.group ?? ""} onValueChange={(v) => set((x) => ({ ...x, group: v as GroupId }))} className="gap-2.5">
            {GROUPS.map((g) => (
              <Label key={g.id} htmlFor={`group-${g.id}`} className={cn(optionCard, "font-normal")}>
                <RadioGroupItem id={`group-${g.id}`} value={g.id} className="mt-0.5" />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-[17px] font-semibold">{g.name[lang]}</span>
                    <Badge variant="secondary" className="h-7 px-2.5 text-base">{t.klass.years(g.minAge, g.maxAge)}</Badge>
                    {g.placesLeft ? (
                      <Badge variant="outline" className="h-7 border-warning-border bg-warning-bg px-2.5 text-base text-warning">
                        {t.klass.placesLeft(g.placesLeft)}
                      </Badge>
                    ) : null}
                  </span>
                  <span className="text-base text-muted-foreground">{g.about[lang]}</span>
                </div>
              </Label>
            ))}
          </RadioGroup>
        </section>

        {/* Schedule preview */}
        {b.shift ? (
          <section>
            <Question help={t.klass.scheduleHelp}>
              {t.klass.scheduleTitle} · {t.klass.lessons(lessons.length)}
            </Question>
            <Card className="px-1 py-2 shadow-hair">
              <Calendar
                key={period + b.shift}
                defaultMonth={from}
                startMonth={from}
                endMonth={to}
                locale={dateLocale(lang)}
                dir={lang === "ar" ? "rtl" : "ltr"}
                weekStartsOn={6}
                showOutsideDays={false}
                modifiers={{ lesson: lessons }}
                modifiersClassNames={{
                  lesson: "bg-primary! text-primary-foreground! font-semibold opacity-100! rounded-full! ring-4 ring-inset ring-card",
                }}
                disabled={{ before: from, after: to }}
                formatters={{
                  formatCaption: (d) => fmt(d, "LLLL y", lang),
                  formatWeekdayName: (d) => fmt(d, "EEEEE", lang),
                  formatDay: (d) => fmt(d, "d", lang),
                }}
                className="w-full bg-transparent text-base"
                classNames={{ root: "w-full" }}
              />
            </Card>
          </section>
        ) : null}
      </Screen>

      <CtaBar hint={hint}>
        <Button size="lg" className="w-full" disabled={!!hint} onClick={() => go(2)}>
          {t.continue}
          <ArrowRightIcon className="flip-rtl" data-icon="inline-end" />
        </Button>
      </CtaBar>
    </>
  )
}
