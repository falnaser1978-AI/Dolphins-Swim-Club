import * as React from "react"
import { AlertTriangleIcon, ArrowRightIcon, CheckCircle2Icon, GiftIcon, PencilIcon, PlusIcon, Trash2Icon, XCircleIcon } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardAction } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel, FieldDescription } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination"
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireError,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@/components/ui/questionnaire"
import { Separator } from "@/components/ui/separator"
import { CtaBar, Question, Screen } from "@/components/shell"
import { useT } from "@/lib/i18n"
import { GROUPS, groupForAge } from "@/lib/data"
import { fmt } from "@/lib/format"
import { ageFit, childAge, childGroup, firstChildWithIssue, missing, newChild, seasonOf, type Child } from "@/lib/booking"
import type { ScreenProps } from "@/App"

const MAX_CHILDREN = 4

export function ChildrenScreen({ b, set, go }: ScreenProps) {
  const { t } = useT()
  const [page, setPage] = React.useState(() => Math.max(0, firstChildWithIssue(b)))
  const index = Math.min(page, b.children.length - 1)
  const child = b.children[index]
  const hint = missing(b, 2, t)

  const update = (patch: Partial<Child>) =>
    set((x) => ({ ...x, children: x.children.map((c) => (c.id === child.id ? { ...c, ...patch } : c)) }))

  const addChild = () => {
    set((x) => ({ ...x, children: [...x.children, newChild()] }))
    setPage(b.children.length)
  }
  const removeChild = () => {
    set((x) => ({ ...x, children: x.children.filter((c) => c.id !== child.id) }))
    setPage(Math.max(0, index - 1))
  }

  // Continue jumps to the first child that still needs something.
  const onContinue = () => {
    const issue = firstChildWithIssue(b)
    if (issue >= 0) setPage(issue)
    else go(3)
  }

  return (
    <>
      <Screen className="gap-5">
        {b.children.length > 1 ? (
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  text={t.children.previous}
                  aria-label={t.children.previous}
                  aria-disabled={index === 0}
                  className="h-12 aria-disabled:pointer-events-none aria-disabled:opacity-40"
                  onClick={(e) => {
                    e.preventDefault()
                    setPage(Math.max(0, index - 1))
                  }}
                />
              </PaginationItem>
              {b.children.map((c, i) => (
                <PaginationItem key={c.id}>
                  <PaginationLink
                    href="#"
                    isActive={i === index}
                    aria-label={t.children.childN(i + 1)}
                    onClick={(e) => {
                      e.preventDefault()
                      setPage(i)
                    }}
                  >
                    {i + 1}
                  </PaginationLink>
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext
                  href="#"
                  text={t.children.next}
                  aria-label={t.children.next}
                  aria-disabled={index === b.children.length - 1}
                  className="h-12 aria-disabled:pointer-events-none aria-disabled:opacity-40"
                  onClick={(e) => {
                    e.preventDefault()
                    setPage(Math.min(b.children.length - 1, index + 1))
                  }}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        ) : null}

        <ChildCard key={child.id} b={b} child={child} n={index + 1} update={update} onRemove={b.children.length > 1 ? removeChild : undefined} />

        {b.children.length < MAX_CHILDREN ? (
          <Button variant="outline" size="lg" className="w-full border-dashed" onClick={addChild}>
            <PlusIcon data-icon="inline-start" /> {t.children.add}
          </Button>
        ) : null}
        {b.children.length === 1 ? (
          <p className="-mt-2 flex items-center justify-center gap-2 text-base text-success">
            <GiftIcon className="size-5" /> {t.children.saveTip}
          </p>
        ) : null}
      </Screen>

      <CtaBar hint={hint}>
        <Button size="lg" className="w-full" disabled={!!hint} onClick={onContinue}>
          {t.continue}
          <ArrowRightIcon className="flip-rtl" data-icon="inline-end" />
        </Button>
      </CtaBar>
    </>
  )
}

function ChildCard({
  b,
  child: c,
  n,
  update,
  onRemove,
}: {
  b: ScreenProps["b"]
  child: Child
  n: number
  update: (p: Partial<Child>) => void
  onRemove?: () => void
}) {
  const { t, lang } = useT()
  const season = seasonOf(b)!
  const startYear = season.start.getFullYear()
  const years = Array.from({ length: 13 }, (_, i) => String(startYear - 2 - i))
  const months = Array.from({ length: 12 }, (_, i) => ({ v: String(i + 1), label: fmt(new Date(2020, i, 1), "LLLL", lang) }))
  const days = Array.from({ length: 31 }, (_, i) => String(i + 1))
  const age = childAge(b, c)
  const fit = ageFit(b, c)
  const group = childGroup(b, c)
  const fitting = age !== null ? groupForAge(age) : undefined
  const label = c.name.trim() || t.children.childN(n)

  return (
    <Card className="gap-5 shadow-hair">
      <CardHeader>
        <CardTitle className="text-[18px] font-semibold">{t.children.childN(n)}</CardTitle>
        {onRemove ? (
          <CardAction>
            <Button variant="ghost" className="-my-2 text-muted-foreground" onClick={onRemove}>
              <Trash2Icon data-icon="inline-start" /> {t.children.remove}
            </Button>
          </CardAction>
        ) : null}
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <FieldGroup className="gap-6">
          <Field>
            <FieldLabel htmlFor={`name-${c.id}`} className="text-[20px] leading-tight font-semibold tracking-[-0.015em]">
              {t.children.nameQ}
            </FieldLabel>
            <Input
              id={`name-${c.id}`}
              value={c.name}
              placeholder={t.children.namePh}
              autoComplete="off"
              autoCapitalize="words"
              enterKeyHint="next"
              className="h-14 text-[18px]"
              onChange={(e) => update({ name: e.target.value })}
            />
          </Field>

          <Field>
            <FieldLabel className="text-[20px] leading-tight font-semibold tracking-[-0.015em]">{t.children.dobQ}</FieldLabel>
            <div className="grid grid-cols-[1fr_1.6fr_1.2fr] gap-2">
              <NativeSelect className="w-full" aria-label={t.children.day} value={c.day} onChange={(e) => update({ day: e.target.value })}>
                <NativeSelectOption value="">{t.children.day}</NativeSelectOption>
                {days.map((d) => (
                  <NativeSelectOption key={d} value={d}>{d}</NativeSelectOption>
                ))}
              </NativeSelect>
              <NativeSelect className="w-full" aria-label={t.children.month} value={c.month} onChange={(e) => update({ month: e.target.value })}>
                <NativeSelectOption value="">{t.children.month}</NativeSelectOption>
                {months.map((m) => (
                  <NativeSelectOption key={m.v} value={m.v}>{m.label}</NativeSelectOption>
                ))}
              </NativeSelect>
              <NativeSelect className="w-full" aria-label={t.children.year} value={c.year} onChange={(e) => update({ year: e.target.value })}>
                <NativeSelectOption value="">{t.children.year}</NativeSelectOption>
                {years.map((y) => (
                  <NativeSelectOption key={y} value={y}>{y}</NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
            {age !== null ? (
              <FieldDescription className="flex flex-wrap items-center gap-2">
                <span>{t.children.ageOnStart(age)}</span>
                {fit === "fits" ? (
                  <Badge className="h-7 border border-success-border bg-success-bg px-2.5 text-base text-success">
                    <CheckCircle2Icon /> {t.children.inGroup(group.name[lang])}
                  </Badge>
                ) : null}
              </FieldDescription>
            ) : null}
          </Field>
        </FieldGroup>

        {fit === "wrong" && fitting ? (
          <Alert className="border-warning-border bg-warning-bg text-warning">
            <AlertTriangleIcon />
            <AlertTitle className="text-base">{t.children.wrongGroup(label, group.name[lang], age!)}</AlertTitle>
            <AlertDescription className="text-warning">
              <p>{fitting.about[lang]}</p>
              <Button variant="outline" className="mt-2 w-full border-warning-border bg-background text-foreground" onClick={() => update({ group: fitting.id })}>
                {t.children.moveTo(fitting.name[lang])}
              </Button>
            </AlertDescription>
          </Alert>
        ) : null}
        {fit === "none" ? (
          <Alert className="border-destructive-border bg-destructive-bg text-destructive">
            <XCircleIcon />
            <AlertTitle className="text-base">{age! < GROUPS[0].minAge ? t.children.tooYoung : t.children.tooOld}</AlertTitle>
          </Alert>
        ) : null}

        <Separator />

        <SwimQuiz child={c} update={update} />
      </CardContent>
    </Card>
  )
}

function SwimQuiz({ child: c, update }: { child: Child; update: (p: Partial<Child>) => void }) {
  const { t, lang } = useT()
  const a = c.answers
  const setA = (p: Partial<Child["answers"]>) => update({ answers: { ...a, ...p } })
  const notes = [
    { v: "asthma", label: t.children.asthma },
    { v: "allergy", label: t.children.allergy },
    { v: "nervous", label: t.children.nervous },
    { v: "none", label: t.children.nothing },
  ]
  const answerLabel = (v?: string) => (v === "yes" ? t.children.yes : v === "no" ? t.children.no : t.children.notSure)

  if (c.quizDone) {
    return (
      <div className="flex flex-col gap-3">
        <p className="flex items-center gap-2 text-[17px] font-semibold text-success">
          <CheckCircle2Icon className="size-5" /> {t.children.answered}
        </p>
        <ul className="flex flex-col gap-1 text-base text-muted-foreground">
          <li>{t.children.q1} <strong className="font-semibold text-foreground">{answerLabel(a.face)}</strong></li>
          <li>{t.children.q2} <strong className="font-semibold text-foreground">{answerLabel(a.swim)}</strong></li>
          <li>
            {t.children.q3}{" "}
            <strong className="font-semibold text-foreground">
              {a.notes.length ? a.notes.map((v) => notes.find((x) => x.v === v)!.label).join(lang === "ar" ? "، " : ", ") : t.children.nothing}
            </strong>
          </li>
        </ul>
        <Button variant="outline" className="w-fit" onClick={() => update({ quizDone: false })}>
          <PencilIcon data-icon="inline-start" /> {t.children.edit}
        </Button>
      </div>
    )
  }

  const choice = (name: "face" | "swim") =>
    ["yes", "no", "unsure"].map((v) => (
      <QuestionnaireChoice key={v} value={v} checked={a[name] === v} onChange={() => setA({ [name]: v })} className="min-h-12 items-center text-[17px]">
        {answerLabel(v)}
      </QuestionnaireChoice>
    ))

  return (
    <div>
      <Question help={t.children.swimHelp} className="mb-4">{t.children.swimQ}</Question>
      <Questionnaire
        onSubmit={(e) => {
          e.preventDefault()
          update({ quizDone: true })
        }}
      >
        <QuestionnaireProgress />
        <QuestionnaireItem name="face" required>
          <QuestionnaireTitle className="text-[18px] font-semibold">{t.children.q1}</QuestionnaireTitle>
          <QuestionnaireChoices>{choice("face")}</QuestionnaireChoices>
          <QuestionnaireError>{t.children.pickOne}</QuestionnaireError>
        </QuestionnaireItem>
        <QuestionnaireItem name="swim" required>
          <QuestionnaireTitle className="text-[18px] font-semibold">{t.children.q2}</QuestionnaireTitle>
          <QuestionnaireChoices>{choice("swim")}</QuestionnaireChoices>
          <QuestionnaireError>{t.children.pickOne}</QuestionnaireError>
        </QuestionnaireItem>
        <QuestionnaireItem name="notes" multiple required>
          <QuestionnaireTitle className="text-[18px] font-semibold">{t.children.q3}</QuestionnaireTitle>
          <QuestionnaireChoices>
            {notes.map((nt) => (
              <QuestionnaireChoice
                key={nt.v}
                value={nt.v}
                checked={a.notes.includes(nt.v)}
                onChange={(e) => {
                  const on = e.target.checked
                  let next = on ? [...a.notes, nt.v] : a.notes.filter((x) => x !== nt.v)
                  next = nt.v === "none" ? (on ? ["none"] : []) : next.filter((x) => x !== "none")
                  setA({ notes: next })
                }}
                className="min-h-12 items-center text-[17px]"
              >
                {nt.label}
              </QuestionnaireChoice>
            ))}
          </QuestionnaireChoices>
          <QuestionnaireError>{t.children.pickOne}</QuestionnaireError>
        </QuestionnaireItem>
        <QuestionnaireActions>
          <QuestionnairePrevious>{t.children.previous}</QuestionnairePrevious>
          <QuestionnaireNext>{t.children.next}</QuestionnaireNext>
          <QuestionnaireSubmit>{t.children.done}</QuestionnaireSubmit>
        </QuestionnaireActions>
      </Questionnaire>
    </div>
  )
}
