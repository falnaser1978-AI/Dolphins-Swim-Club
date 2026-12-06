import * as React from "react"
import { AlertCircleIcon, CreditCardIcon, LandmarkIcon, LockIcon, LogInIcon, UserRoundCheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox"
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { CtaBar, Question, Screen } from "@/components/shell"
import { useT } from "@/lib/i18n"
import { useAuth } from "@/lib/auth"
import { AREAS } from "@/lib/data"
import { money } from "@/lib/format"
import { missing, prices, type Booking } from "@/lib/booking"
import type { ScreenProps } from "@/App"

const big = "h-14 text-[18px]"
const optionCard =
  "flex min-h-16 cursor-pointer items-center gap-3 rounded-xl border bg-card p-4 font-normal shadow-hair transition-colors hover:bg-muted/50 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:shadow-[inset_0_0_0_1px_var(--primary)]"

export function PayScreen({ b, set, go }: ScreenProps) {
  const { t } = useT()
  const { user, openSignIn } = useAuth()
  const [paying, setPaying] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const hint = user ? missing(b, 4, t) : t.auth.hintSignIn
  const total = prices(b).total
  const p = b.parent
  const pay = b.payment

  const setParent = (patch: Partial<Booking["parent"]>) => set((x) => ({ ...x, parent: { ...x.parent, ...patch } }))
  const setPay = (patch: Partial<Booking["payment"]>) => {
    setFailed(false)
    set((x) => ({ ...x, payment: { ...x.payment, ...patch } }))
  }

  const submit = () => {
    setPaying(true)
    setFailed(false)
    setTimeout(() => {
      setPaying(false)
      // Demo: a card ending in 0002 is declined so the error state can be seen.
      if (pay.method === "card" && pay.number.replace(/\D/g, "").endsWith("0002")) {
        setFailed(true)
        return
      }
      const ref = "DSC-" + Math.random().toString(36).slice(2, 7).toUpperCase()
      set((x) => ({ ...x, reference: ref }))
      go(5)
    }, 1600)
  }

  const year = new Date().getFullYear()

  return (
    <>
      <Screen className="gap-6">
        {user ? (
          <Item variant="outline" className="min-h-14 border-success-border bg-success-bg">
            <ItemMedia variant="icon" className="text-success">
              <UserRoundCheckIcon />
            </ItemMedia>
            <ItemContent>
              <ItemDescription className="text-base text-success">{t.auth.signedInAs}</ItemDescription>
              <ItemTitle className="text-[17px] font-semibold text-success">
                {user.name} · <span dir="ltr">+965 {user.mobile}</span>
              </ItemTitle>
            </ItemContent>
          </Item>
        ) : (
          <Alert>
            <LogInIcon className="flip-rtl" />
            <AlertTitle className="text-base">{t.auth.payTitle}</AlertTitle>
            <AlertDescription>{t.auth.paySub}</AlertDescription>
          </Alert>
        )}

        <Card className="shadow-hair">
          <CardHeader>
            <CardTitle className="text-[20px] font-semibold tracking-[-0.015em]">{t.pay.whoQ}</CardTitle>
          </CardHeader>
          <CardContent>
            <FieldGroup className="gap-5">
              <Field>
                <FieldLabel htmlFor="pname" className="text-base font-semibold">{t.pay.parentName}</FieldLabel>
                <Input id="pname" className={big} autoComplete="name" value={p.name} onChange={(e) => setParent({ name: e.target.value })} />
              </Field>
              <Field>
                <FieldLabel htmlFor="relation" className="text-base font-semibold">{t.pay.relation}</FieldLabel>
                <Select value={p.relation} onValueChange={(v) => setParent({ relation: v })}>
                  <SelectTrigger id="relation" className="h-14! w-full text-[18px]">
                    <SelectValue placeholder={t.pay.choose} />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    {(Object.keys(t.pay.relations) as (keyof typeof t.pay.relations)[]).map((k) => (
                      <SelectItem key={k} value={k} className="min-h-12 text-[17px]">{t.pay.relations[k]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="mobile" className="text-base font-semibold">{t.pay.mobile}</FieldLabel>
                <InputGroup className="h-14" dir="ltr">
                  <InputGroupAddon>
                    <InputGroupText className="text-[18px] text-muted-foreground">+965</InputGroupText>
                  </InputGroupAddon>
                  <InputGroupInput
                    id="mobile"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    placeholder="5555 1234"
                    className="text-[18px]"
                    value={p.mobile}
                    onChange={(e) => {
                      const d = e.target.value.replace(/\D/g, "").slice(0, 8)
                      setParent({ mobile: d.length > 4 ? `${d.slice(0, 4)} ${d.slice(4)}` : d })
                    }}
                  />
                </InputGroup>
                <FieldDescription>{t.pay.mobileHelp}</FieldDescription>
              </Field>
              <Field>
                <FieldLabel htmlFor="area" className="text-base font-semibold">{t.pay.area}</FieldLabel>
                <Combobox items={AREAS} value={p.area} onValueChange={(v) => setParent({ area: (v as string | null) ?? null })}>
                  <ComboboxInput id="area" placeholder={t.pay.areaPh} className="h-14 w-full [&_input]:text-[18px]" />
                  <ComboboxContent>
                    <ComboboxEmpty>{t.pay.areaNone}</ComboboxEmpty>
                    <ComboboxList>
                      {(item: string) => (
                        <ComboboxItem key={item} value={item} className="min-h-12 text-[17px]">
                          {item}
                        </ComboboxItem>
                      )}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        <section>
          <Question>{t.pay.methodQ}</Question>
          <RadioGroup value={pay.method} onValueChange={(v) => setPay({ method: v as "card" | "knet" })} className="gap-2.5">
            <Label htmlFor="m-card" className={optionCard}>
              <RadioGroupItem id="m-card" value="card" />
              <CreditCardIcon className="size-6" />
              <span className="flex flex-col">
                <span className="text-[17px] font-semibold">{t.pay.card}</span>
                <span className="text-base text-muted-foreground">{t.pay.cardSub}</span>
              </span>
            </Label>
            <Label htmlFor="m-knet" className={optionCard}>
              <RadioGroupItem id="m-knet" value="knet" />
              <LandmarkIcon className="size-6" />
              <span className="flex flex-col">
                <span className="text-[17px] font-semibold">{t.pay.knet}</span>
                <span className="text-base text-muted-foreground">{t.pay.knetSub}</span>
              </span>
            </Label>
          </RadioGroup>
        </section>

        {pay.method === "card" ? (
          <FieldGroup className="gap-5">
            <Field>
              <FieldLabel htmlFor="cc" className="text-base font-semibold">{t.pay.cardNumber}</FieldLabel>
              <Input
                id="cc"
                dir="ltr"
                inputMode="numeric"
                autoComplete="cc-number"
                placeholder="1234 5678 9012 3456"
                className={cn(big, "tracking-wide")}
                value={pay.number}
                onChange={(e) => {
                  const d = e.target.value.replace(/\D/g, "").slice(0, 16)
                  setPay({ number: d.replace(/(\d{4})(?=\d)/g, "$1 ") })
                }}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="holder" className="text-base font-semibold">{t.pay.cardName}</FieldLabel>
              <Input id="holder" autoComplete="cc-name" className={big} value={pay.holder} onChange={(e) => setPay({ holder: e.target.value })} />
            </Field>
            <div className="grid grid-cols-[1.4fr_1fr] gap-3">
              <Field>
                <FieldLabel className="text-base font-semibold">{t.pay.expiry}</FieldLabel>
                <div className="grid grid-cols-2 gap-2" dir="ltr">
                  <NativeSelect className="w-full" aria-label={t.pay.mm} value={pay.mm} onChange={(e) => setPay({ mm: e.target.value })}>
                    <NativeSelectOption value="">MM</NativeSelectOption>
                    {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0")).map((m) => (
                      <NativeSelectOption key={m} value={m}>{m}</NativeSelectOption>
                    ))}
                  </NativeSelect>
                  <NativeSelect className="w-full" aria-label={t.pay.yy} value={pay.yy} onChange={(e) => setPay({ yy: e.target.value })}>
                    <NativeSelectOption value="">YY</NativeSelectOption>
                    {Array.from({ length: 10 }, (_, i) => String(year + i).slice(2)).map((y) => (
                      <NativeSelectOption key={y} value={y}>{y}</NativeSelectOption>
                    ))}
                  </NativeSelect>
                </div>
              </Field>
              <Field>
                <FieldLabel htmlFor="cvc" className="text-base font-semibold">{t.pay.cvc}</FieldLabel>
                <Input
                  id="cvc"
                  dir="ltr"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  placeholder="123"
                  className="h-12 text-[18px]"
                  value={pay.cvc}
                  onChange={(e) => setPay({ cvc: e.target.value.replace(/\D/g, "").slice(0, 4) })}
                />
              </Field>
            </div>
            <FieldDescription className="-mt-3">{t.pay.cvcHelp}</FieldDescription>
          </FieldGroup>
        ) : (
          <Alert>
            <LandmarkIcon />
            <AlertDescription>{t.pay.knetNote}</AlertDescription>
          </Alert>
        )}

        <FieldGroup className="gap-3">
          <Field orientation="horizontal" className="min-h-12 items-start">
            <Checkbox id="terms" checked={pay.terms} onCheckedChange={(v) => setPay({ terms: v === true })} className="mt-0.5" />
            <FieldContent>
              <FieldLabel htmlFor="terms" className="text-base leading-snug font-normal">{t.pay.terms}</FieldLabel>
            </FieldContent>
          </Field>
          <Field orientation="horizontal" className="min-h-12 items-start">
            <Checkbox id="photos" checked={pay.photos} onCheckedChange={(v) => setPay({ photos: v === true })} className="mt-0.5" />
            <FieldContent>
              <FieldLabel htmlFor="photos" className="text-base leading-snug font-normal">{t.pay.photos}</FieldLabel>
            </FieldContent>
          </Field>
        </FieldGroup>

        {failed ? (
          <Alert className="border-destructive-border bg-destructive-bg text-destructive" role="alert">
            <AlertCircleIcon />
            <AlertTitle className="text-base">{t.pay.failedTitle}</AlertTitle>
            <AlertDescription className="text-destructive">{t.pay.failed}</AlertDescription>
          </Alert>
        ) : null}

        <p className="flex items-center justify-center gap-2 text-center text-base text-muted-foreground">
          <LockIcon className="size-4 shrink-0" /> {t.pay.secure}
        </p>
      </Screen>

      <CtaBar hint={paying ? null : hint}>
        {!user ? (
          <Button size="lg" className="w-full" onClick={openSignIn}>
            <LogInIcon className="flip-rtl" data-icon="inline-start" /> {t.auth.signIn}
          </Button>
        ) : (
        <Button size="lg" className="w-full" disabled={!!hint || paying} onClick={submit} aria-busy={paying}>
          {paying ? (
            <>
              <Spinner className="size-5" /> {t.pay.paying}
            </>
          ) : (
            <>
              <LockIcon data-icon="inline-start" /> {t.pay.payBtn(Number(money(total)))}
            </>
          )}
        </Button>
        )}
      </CtaBar>
    </>
  )
}
