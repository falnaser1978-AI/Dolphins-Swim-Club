import { CalendarPlusIcon, CheckIcon, MessageSquareIcon, RotateCcwIcon } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemSeparator, ItemTitle } from "@/components/ui/item"
import { Message, MessageAvatar, MessageContent, MessageGroup, MessageHeader } from "@/components/ui/message"
import { CtaBar, Screen, WaveMark } from "@/components/shell"
import { useT } from "@/lib/i18n"
import { lessonDates, PERIODS, SHIFTS } from "@/lib/data"
import { fmt, money } from "@/lib/format"
import { childGroup, prices, seasonOf } from "@/lib/booking"
import type { ScreenProps } from "@/App"
import * as React from "react"

export function DoneScreen({ b, onRestart }: ScreenProps & { onRestart: () => void }) {
  const { t, lang } = useT()
  const season = seasonOf(b)!
  const shift = SHIFTS.find((s) => s.id === b.shift)!
  const lessons = lessonDates(season, b.period!, b.shift!)
  const first = lessons[0]
  const total = prices(b).total
  const names = b.children.map((c) => c.name.trim())
  const namesText = names.length > 1 ? names.slice(0, -1).join(", ") + (lang === "ar" ? " و" : " & ") + names.at(-1) : names[0]

  const downloadIcs = () => {
    const [h, m] = shift.time.split("–")[0].trim().split(":").map(Number)
    const stamp = (d: Date, hh: number, mm: number) =>
      `${fmt(d, "yyyyMMdd", "en")}T${String(hh).padStart(2, "0")}${String(mm).padStart(2, "0")}00`
    const events = lessons
      .map(
        (d, i) =>
          `BEGIN:VEVENT\r\nUID:${b.reference}-${i}@dolphins-swim-club\r\nDTSTAMP:${stamp(new Date(), 0, 0)}\r\nDTSTART:${stamp(d, h, m)}\r\nDTEND:${stamp(d, h, m + 45)}\r\nSUMMARY:Swimming – ${namesText}\r\nLOCATION:Dolphins Swim Club\r\nEND:VEVENT`
      )
      .join("\r\n")
    const ics = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Dolphins Swim Club//EN\r\n${events}\r\nEND:VCALENDAR`
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }))
    const a = Object.assign(document.createElement("a"), { href: url, download: `swim-lessons-${b.reference}.ics` })
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <Screen className="gap-6 pt-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="animate-pop grid size-20 place-items-center rounded-full bg-success-bg text-success ring-1 ring-success-border">
            <CheckIcon className="size-10" strokeWidth={2.8} />
          </span>
          <h2 className="text-[30px] leading-[1.15] font-bold tracking-[-0.025em]">{t.done.title}</h2>
          <p className="text-[17px] text-muted-foreground">{t.done.sub(season.name[lang])}</p>
        </div>

        <Card className="gap-0 py-0 shadow-hair">
          <CardContent className="flex items-center justify-between gap-3 p-4">
            <div>
              <p className="text-base text-muted-foreground">{t.done.ref}</p>
              <p className="text-[20px] font-semibold tracking-wide" dir="ltr">{b.reference}</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <Badge className="h-7 border border-success-border bg-success-bg px-2.5 text-base text-success">
                <CheckIcon /> {t.done.paid}
              </Badge>
              <span className="text-[17px] font-semibold">{t.kwd(Number(money(total)))}</span>
            </div>
          </CardContent>
        </Card>

        <ItemGroup className="gap-0 rounded-xl border shadow-hair">
          {b.children.map((c, i) => (
            <React.Fragment key={c.id}>
              {i > 0 ? <ItemSeparator className="my-0" /> : null}
              <Item className="min-h-16">
                <ItemMedia>
                  <Avatar className="size-10">
                    <AvatarFallback className="text-base font-semibold">{c.name.trim().charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </ItemMedia>
                <ItemContent>
                  <ItemTitle className="text-[17px] font-semibold">{c.name}</ItemTitle>
                  <ItemDescription className="text-base">
                    {childGroup(b, c).name[lang]} · {PERIODS.find((p) => p.id === b.period)!.name[lang]}
                  </ItemDescription>
                </ItemContent>
              </Item>
            </React.Fragment>
          ))}
          <ItemSeparator className="my-0" />
          <Item className="min-h-16">
            <ItemMedia variant="icon">
              <CalendarPlusIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle className="text-base text-muted-foreground">{t.done.firstLesson}</ItemTitle>
              <ItemDescription className="text-[17px] font-semibold text-foreground">
                {fmt(first, "EEEE d MMMM", lang)} · <span dir="ltr">{shift.time}</span>
              </ItemDescription>
            </ItemContent>
          </Item>
        </ItemGroup>

        <Button variant="outline" size="lg" className="w-full" onClick={downloadIcs}>
          <CalendarPlusIcon data-icon="inline-start" /> {t.done.calendar}
        </Button>

        <section className="rounded-xl bg-muted p-4">
          <p className="mb-3 flex items-center gap-2 text-base text-muted-foreground">
            <MessageSquareIcon className="size-4" /> {t.done.sms} <span dir="ltr" className="font-semibold text-foreground">+965 {b.parent.mobile}</span>
          </p>
          <MessageGroup className="gap-3">
            <Message>
              <MessageAvatar className="size-9 bg-background">
                <WaveMark className="size-5" />
              </MessageAvatar>
              <MessageContent>
                <MessageHeader className="text-base">{t.done.coach}</MessageHeader>
                <Bubble variant="outline">
                  <BubbleContent className="text-base">
                    {t.done.coachMsg(namesText, fmt(first, "EEEE d MMM", lang), `\u2066${shift.time}\u2069`)}
                  </BubbleContent>
                </Bubble>
              </MessageContent>
            </Message>
            <Message align="end">
              <MessageAvatar className="size-9">
                <Avatar className="size-9">
                  <AvatarFallback className="text-base font-semibold">{b.parent.name.trim().charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
              </MessageAvatar>
              <MessageContent>
                <MessageHeader className="text-base">{t.done.you}</MessageHeader>
                <Bubble variant="default" align="end">
                  <BubbleContent className="text-base">{t.done.youMsg}</BubbleContent>
                </Bubble>
              </MessageContent>
            </Message>
          </MessageGroup>
        </section>
      </Screen>

      <CtaBar>
        <Button variant="outline" size="lg" className="w-full" onClick={onRestart}>
          <RotateCcwIcon data-icon="inline-start" /> {t.done.another}
        </Button>
      </CtaBar>
    </>
  )
}
