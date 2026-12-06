import * as React from "react"
import { ArrowRightIcon, GiftIcon, PlusIcon, TagIcon, XIcon } from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemSeparator, ItemTitle } from "@/components/ui/item"
import { Separator } from "@/components/ui/separator"
import { CtaBar, Question, Screen } from "@/components/shell"
import { useT } from "@/lib/i18n"
import { PERIODS, PROMO_CODES } from "@/lib/data"
import { money } from "@/lib/format"
import { childGroup, newChild, prices, seasonOf } from "@/lib/booking"
import type { ScreenProps } from "@/App"

export function DiscountScreen({ b, set, go }: ScreenProps) {
  const { t, lang } = useT()
  const season = seasonOf(b)!
  const p = prices(b)
  const [code, setCode] = React.useState(b.promo ?? "")
  const [bad, setBad] = React.useState(false)

  const apply = () => {
    const c = code.trim().toUpperCase()
    if (!c) return
    if (PROMO_CODES[c]) {
      set((x) => ({ ...x, promo: c }))
      setBad(false)
      toast.success(t.discount.promoOk(c))
    } else {
      setBad(true)
    }
  }

  return (
    <>
      <Screen className="gap-6">
        {b.children.length > 1 ? (
          <Alert className="border-success-border bg-success-bg text-success">
            <GiftIcon />
            <AlertTitle className="text-base">{t.discount.sibling}</AlertTitle>
            <AlertDescription className="text-success">{t.discount.siblingOn(Number(money(p.sibling)))}</AlertDescription>
          </Alert>
        ) : (
          <Alert>
            <GiftIcon />
            <AlertTitle className="text-base">{t.discount.siblingOff}</AlertTitle>
            <AlertDescription>
              <Button
                variant="outline"
                className="mt-2"
                onClick={() => {
                  set((x) => ({ ...x, children: [...x.children, newChild()] }))
                  go(2)
                }}
              >
                <PlusIcon data-icon="inline-start" /> {t.discount.addChild}
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <section>
          <Question>
            {season.name[lang]} · {PERIODS.find((x) => x.id === b.period)!.name[lang]}
          </Question>
          <ItemGroup className="gap-0 rounded-xl border shadow-hair">
            {p.lines.map((l, i) => (
              <React.Fragment key={l.child.id}>
                {i > 0 ? <ItemSeparator className="my-0" /> : null}
                <Item className="min-h-16">
                  <ItemMedia>
                    <Avatar className="size-10">
                      <AvatarFallback className="text-base font-semibold">{l.child.name.trim().charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle className="text-[17px] font-semibold">{l.child.name}</ItemTitle>
                    <ItemDescription className="text-base">{childGroup(b, l.child).name[lang]}</ItemDescription>
                  </ItemContent>
                  <ItemActions className="flex-col items-end gap-1 self-center">
                    <span className={l.off ? "text-base text-muted-foreground line-through" : "text-[17px] font-semibold"}>{t.kwd(l.base)}</span>
                    {l.off ? (
                      <span className="flex items-center gap-1.5">
                        <Badge className="h-7 border border-success-border bg-success-bg px-2 text-base text-success">{t.discount.off(l.rate * 100)}</Badge>
                        <span className="text-[17px] font-semibold">{t.kwd(Number(money(l.base - l.off)))}</span>
                      </span>
                    ) : null}
                  </ItemActions>
                </Item>
              </React.Fragment>
            ))}
          </ItemGroup>
        </section>

        <section>
          {b.promo ? (
            <Item variant="outline" className="min-h-14 border-success-border bg-success-bg">
              <ItemMedia variant="icon" className="text-success">
                <TagIcon />
              </ItemMedia>
              <ItemContent>
                <ItemTitle className="text-base text-success">{t.discount.promoOk(b.promo)}</ItemTitle>
              </ItemContent>
              <ItemActions>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t.discount.remove}
                  onClick={() => {
                    set((x) => ({ ...x, promo: null }))
                    setCode("")
                  }}
                >
                  <XIcon />
                </Button>
              </ItemActions>
            </Item>
          ) : (
            <Field data-invalid={bad || undefined}>
              <FieldLabel htmlFor="promo" className="text-[18px] font-semibold">{t.discount.promoQ}</FieldLabel>
              <InputGroup className="h-14">
                <InputGroupInput
                  id="promo"
                  value={code}
                  placeholder={t.discount.promoPh}
                  autoCapitalize="characters"
                  autoComplete="off"
                  aria-invalid={bad || undefined}
                  className="text-[18px] uppercase placeholder:normal-case"
                  onChange={(e) => {
                    setCode(e.target.value)
                    setBad(false)
                  }}
                  onKeyDown={(e) => e.key === "Enter" && apply()}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton variant="secondary" className="h-10 px-4 text-base" onClick={apply}>
                    {t.discount.apply}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              {bad ? <FieldError>{t.discount.promoBad}</FieldError> : null}
            </Field>
          )}
        </section>

        <Card className="gap-0 py-0 shadow-hair">
          <CardContent className="flex flex-col gap-2.5 p-5 text-base">
            <Row label={t.discount.subtotal} value={t.kwd(p.subtotal)} />
            {p.sibling ? <Row label={t.discount.sibling} value={`−${t.kwd(Number(money(p.sibling)))}`} good /> : null}
            {p.promo ? <Row label={`${t.discount.promo} · ${b.promo}`} value={`−${t.kwd(p.promo)}`} good /> : null}
            <Separator className="my-1" />
            <div className="flex items-end justify-between gap-3">
              <span className="text-[17px] font-semibold">{t.discount.total}</span>
              <span className="text-[36px] leading-none font-bold tracking-[-0.03em]">{t.kwd(Number(money(p.total)))}</span>
            </div>
          </CardContent>
        </Card>
      </Screen>

      <CtaBar>
        <Button size="lg" className="w-full" onClick={() => go(4)}>
          {t.continue}
          <ArrowRightIcon className="flip-rtl" data-icon="inline-end" />
        </Button>
      </CtaBar>
    </>
  )
}

function Row({ label, value, good }: { label: string; value: string; good?: boolean }) {
  return (
    <div className={good ? "flex justify-between gap-3 text-success" : "flex justify-between gap-3 text-muted-foreground"}>
      <span>{label}</span>
      <span className="font-semibold whitespace-nowrap">{value}</span>
    </div>
  )
}
