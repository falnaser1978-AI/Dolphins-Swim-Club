import * as React from "react"
import { ArrowRightIcon, BellIcon, CheckIcon, LockIcon, MedalIcon, UsersIcon } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Item, ItemContent, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { CtaBar, Question, Screen } from "@/components/shell"
import { useT } from "@/lib/i18n"
import { periodPrice, SEASONS, seasonEnd, type Season } from "@/lib/data"
import { range } from "@/lib/format"
import { missing } from "@/lib/booking"
import type { ScreenProps } from "@/App"

export function SeasonsScreen({ b, set, go }: ScreenProps) {
  const { t, lang } = useT()
  const [loading, setLoading] = React.useState(true)
  React.useEffect(() => {
    const id = setTimeout(() => setLoading(false), 500)
    return () => clearTimeout(id)
  }, [])
  const hint = missing(b, 0, t)

  return (
    <>
      <Screen className="gap-6">
        <section className="relative h-[280px] overflow-hidden rounded-2xl bg-brand text-white">
          <img src="/img/hero-kid.jpg" alt="" className="absolute inset-0 size-full object-cover" style={{ objectPosition: "38% 40%" }} />
          <div className="scrim absolute inset-0" />
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-5">
            <h2 className="text-[34px] leading-[1.05] font-bold tracking-[-0.035em] text-balance rtl:text-[30px] rtl:leading-[1.25]">
              {t.seasons.heroTitle}
            </h2>
            <div className="flex items-center gap-3 rounded-xl border border-white/20 bg-[rgba(9,9,11,.35)] p-3 backdrop-blur-md">
              <div className="flex -space-x-2 rtl:space-x-reverse">
                {["/img/hero-kid.jpg", "/img/under.jpg", "/img/comp.jpg"].map((src) => (
                  <Avatar key={src} className="size-9 ring-2 ring-white/80">
                    <AvatarImage src={src} alt="" className="object-cover" />
                    <AvatarFallback>·</AvatarFallback>
                  </Avatar>
                ))}
              </div>
              <p className="text-base leading-snug">
                <strong className="font-semibold">300+</strong> {t.seasons.families}
              </p>
            </div>
          </div>
        </section>

        <section>
          <Question help={t.seasons.heroSub}>{t.seasons.title}</Question>
          <ScrollArea className="-mx-5 w-[calc(100%+2.5rem)]" dir={lang === "ar" ? "rtl" : "ltr"}>
            <div className="flex gap-3 px-5 pt-1 pb-4" role="radiogroup" aria-label={t.seasons.title}>
              {loading
                ? [0, 1, 2].map((i) => (
                    <div key={i} className="w-[280px] shrink-0 overflow-hidden rounded-xl border">
                      <Skeleton className="h-40 rounded-none" />
                      <div className="space-y-2.5 p-4">
                        <Skeleton className="h-6 w-2/3" />
                        <Skeleton className="h-5 w-1/2" />
                      </div>
                    </div>
                  ))
                : SEASONS.map((s) => (
                    seasonCard(s, b.season === s.id, () => set((x) => ({ ...x, season: s.id })))
                  ))}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </section>

        <ItemGroup className="gap-2">
          {[MedalIcon, UsersIcon, LockIcon].map((Icon, i) => (
            <Item key={i} variant="muted" size="sm" className="min-h-12">
              <ItemMedia variant="icon">
                <Icon />
              </ItemMedia>
              <ItemContent>
                <ItemTitle className="text-base font-medium">{t.seasons.trust[i]}</ItemTitle>
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>
      </Screen>

      <CtaBar hint={hint}>
        <Button size="lg" className="w-full" disabled={!!hint} onClick={() => go(1)}>
          {t.continue}
          <ArrowRightIcon className="flip-rtl" data-icon="inline-end" />
        </Button>
      </CtaBar>
    </>
  )

  function seasonCard(s: Season, selected: boolean, onSelect: () => void) {
    const full = s.status === "full"
    return (
      <Card
        key={s.id}
        role="radio"
        aria-label={`${s.name[lang]}, ${range(s.start, seasonEnd(s), lang)}${full ? ", " + t.seasons.full : ""}`}
        aria-checked={selected}
        aria-disabled={full}
        tabIndex={full ? -1 : 0}
        onClick={full ? undefined : onSelect}
        onKeyDown={(e) => {
          if (!full && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault()
            onSelect()
          }
        }}
        className={cn(
          "w-[280px] shrink-0 gap-0 overflow-hidden p-0 outline-none transition-shadow focus-visible:ring-3 focus-visible:ring-ring/50",
          full ? "border-dashed opacity-90" : "cursor-pointer",
          selected && "ring-2 ring-primary"
        )}
      >
        <div className="relative h-40 bg-brand">
          <img src={s.photo} alt="" className={cn("absolute inset-0 size-full object-cover", full && "grayscale")} style={{ objectPosition: s.photoPosition }} />
          <div className="scrim absolute inset-0" />
          <div className="absolute inset-x-3 top-3 flex justify-between gap-2">
            <Badge className="h-7 bg-white/92 px-2.5 text-base text-zinc-950">{s.name[lang]}</Badge>
            {full ? (
              <Badge className="h-7 bg-white/92 px-2.5 text-base text-red-700">{t.seasons.full}</Badge>
            ) : s.status === "few" ? (
              <Badge className="h-7 bg-white/92 px-2.5 text-base text-zinc-950">{t.seasons.few}</Badge>
            ) : null}
          </div>
          {selected ? (
            <span className="animate-pop absolute end-3 bottom-3 grid size-9 place-items-center rounded-full bg-white text-zinc-950">
              <CheckIcon className="size-5" strokeWidth={2.8} />
            </span>
          ) : null}
        </div>
        <div className="flex flex-col gap-1 p-4">
          <p className={cn("text-[21px] leading-tight font-semibold tracking-[-0.015em]", full && "line-through decoration-2")} dir="auto">
            {range(s.start, seasonEnd(s), lang)}
          </p>
          <p className="text-base text-muted-foreground">
            {t.seasons.weeks(s.weeks)} · {t.seasons.from(periodPrice(s, "full"))}
          </p>
          {full ? (
            <Button
              variant="outline"
              className="mt-3 w-full"
              onClick={(e) => {
                e.stopPropagation()
                toast.success(t.seasons.notified)
              }}
            >
              <BellIcon data-icon="inline-start" /> {t.seasons.notify}
            </Button>
          ) : null}
        </div>
      </Card>
    )
  }
}
