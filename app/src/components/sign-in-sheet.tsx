import * as React from "react"
import { ArrowRightIcon, MessageSquareIcon, PencilIcon } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Spinner } from "@/components/ui/spinner"
import { useT } from "@/lib/i18n"
import { formatMobile, type User } from "@/lib/auth"

/**
 * Two-step demo sign-in: name + mobile, then a 4-digit code.
 * No SMS is sent; the code is shown on screen so the flow can be clicked through.
 */
export function SignInSheet({
  open,
  onOpenChange,
  onSignedIn,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSignedIn: (u: User) => void
}) {
  const { t, lang } = useT()
  const [step, setStep] = React.useState<"details" | "code">("details")
  const [name, setName] = React.useState("")
  const [mobile, setMobile] = React.useState("")
  const [code, setCode] = React.useState("")
  const [sent, setSent] = React.useState("")
  const [wrong, setWrong] = React.useState(false)
  const [busy, setBusy] = React.useState(false)

  const digits = mobile.replace(/\D/g, "")
  const detailsHint = !name.trim() ? t.auth.hintName : digits.length !== 8 ? t.auth.hintMobile : null
  const codeHint = code.length !== 4 ? t.auth.hintCode : null

  const sendCode = () => {
    if (detailsHint) return
    setBusy(true)
    setTimeout(() => {
      setSent(String(Math.floor(1000 + Math.random() * 9000)))
      setCode("")
      setWrong(false)
      setBusy(false)
      setStep("code")
    }, 700)
  }

  const verify = () => {
    if (codeHint) return
    if (code !== sent) {
      setWrong(true)
      return
    }
    onSignedIn({ name: name.trim(), mobile: formatMobile(mobile) })
  }

  const phone = `⁦+965 ${formatMobile(mobile)}⁩`

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        dir={lang === "ar" ? "rtl" : "ltr"}
        className="mx-auto max-w-[430px] gap-0 rounded-t-2xl pb-[max(1.25rem,env(safe-area-inset-bottom))]"
      >
        <SheetHeader className="px-5 pt-6 pb-4 text-start">
          <SheetTitle className="text-[22px] font-bold tracking-[-0.02em]">
            {step === "details" ? t.auth.title : t.auth.codeTitle}
          </SheetTitle>
          <SheetDescription className="text-base">
            {step === "details" ? t.auth.sub : t.auth.codeSub(phone)}
          </SheetDescription>
        </SheetHeader>

        {step === "details" ? (
          <form
            className="flex flex-col gap-5 px-5"
            onSubmit={(e) => {
              e.preventDefault()
              sendCode()
            }}
          >
            <FieldGroup className="gap-5">
              <Field>
                <FieldLabel htmlFor="auth-name" className="text-base font-semibold">{t.auth.name}</FieldLabel>
                <Input id="auth-name" className="h-14 text-[18px]" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
              <Field>
                <FieldLabel htmlFor="auth-mobile" className="text-base font-semibold">{t.auth.mobile}</FieldLabel>
                <InputGroup className="h-14" dir="ltr">
                  <InputGroupAddon>
                    <InputGroupText className="text-[18px] text-muted-foreground">+965</InputGroupText>
                  </InputGroupAddon>
                  <InputGroupInput
                    id="auth-mobile"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    placeholder="5555 1234"
                    className="text-[18px]"
                    value={mobile}
                    onChange={(e) => setMobile(formatMobile(e.target.value))}
                  />
                </InputGroup>
                <FieldDescription>{t.auth.mobileHelp}</FieldDescription>
              </Field>
            </FieldGroup>
            <div>
              {detailsHint ? <p className="mb-2.5 text-center text-base text-muted-foreground" aria-live="polite">{detailsHint}</p> : null}
              <Button type="submit" size="lg" className="w-full" disabled={!!detailsHint || busy}>
                {busy ? <Spinner className="size-5" /> : null}
                {t.auth.sendCode}
                {busy ? null : <ArrowRightIcon className="flip-rtl" data-icon="inline-end" />}
              </Button>
            </div>
          </form>
        ) : (
          <form
            className="flex flex-col gap-5 px-5"
            onSubmit={(e) => {
              e.preventDefault()
              verify()
            }}
          >
            <Alert>
              <MessageSquareIcon />
              <AlertDescription className="text-foreground">{t.auth.demoCode(sent)}</AlertDescription>
            </Alert>
            <Field data-invalid={wrong || undefined}>
              <FieldLabel htmlFor="auth-code" className="text-base font-semibold">{t.auth.code}</FieldLabel>
              <Input
                id="auth-code"
                dir="ltr"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="••••"
                aria-invalid={wrong || undefined}
                className="h-14 text-center text-[26px] font-semibold tracking-[0.5em]"
                value={code}
                autoFocus
                onChange={(e) => {
                  setCode(e.target.value.replace(/\D/g, "").slice(0, 4))
                  setWrong(false)
                }}
              />
              {wrong ? <FieldError>{t.auth.wrongCode}</FieldError> : null}
            </Field>
            <div className="flex flex-col gap-2">
              {codeHint ? <p className="mb-0.5 text-center text-base text-muted-foreground" aria-live="polite">{codeHint}</p> : null}
              <Button type="submit" size="lg" className="w-full" disabled={!!codeHint}>
                {t.auth.verify}
              </Button>
              <Button type="button" variant="ghost" className="w-full" onClick={() => setStep("details")}>
                <PencilIcon data-icon="inline-start" /> {t.auth.changeNumber}
              </Button>
            </div>
          </form>
        )}
      </SheetContent>
    </Sheet>
  )
}
