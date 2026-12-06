import * as React from "react"
import { toast } from "sonner"
import { useTheme } from "@/components/theme-provider"
import { DirectionProvider } from "@/components/ui/direction"
import { Toaster } from "@/components/ui/sonner"
import { AppHeader, StepBar } from "@/components/shell"
import { DICTS, LangContext } from "@/lib/i18n"
import { initialBooking, type Booking } from "@/lib/booking"
import type { Lang } from "@/lib/data"
import { SeasonsScreen } from "@/screens/seasons"
import { ClassScreen } from "@/screens/class"
import { ChildrenScreen } from "@/screens/children"
import { DiscountScreen } from "@/screens/discount"
import { PayScreen } from "@/screens/pay"
import { DoneScreen } from "@/screens/done"

export type ScreenProps = {
  b: Booking
  set: (fn: (b: Booking) => Booking) => void
  go: (step: number) => void
}

export function App() {
  const [lang, setLang] = React.useState<Lang>(() => (localStorage.getItem("lang") as Lang) || "en")
  const [b, setB] = React.useState<Booking>(initialBooking)
  const t = DICTS[lang]
  const dir = lang === "ar" ? "rtl" : "ltr"

  React.useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = dir
    document.title = t.club
    localStorage.setItem("lang", lang)
  }, [lang, dir, t.club])

  const go = React.useCallback((step: number) => {
    setB((x) => ({ ...x, step }))
    window.scrollTo({ top: 0 })
  }, [])
  const restart = () => {
    setB(initialBooking())
    window.scrollTo({ top: 0 })
  }
  const { setTheme } = useTheme()
  // No accounts yet: logging out forgets everything typed or saved on this device.
  const logout = () => {
    restart()
    setTheme("system")
    setLang("en")
    localStorage.removeItem("lang")
    localStorage.removeItem("theme")
    toast.success(DICTS.en.menu.loggedOut)
  }

  const titles = [t.seasons.title, t.klass.title, t.children.title, t.discount.title, t.pay.title, t.done.title]
  const props: ScreenProps = { b, set: setB, go }

  return (
    <LangContext.Provider value={{ lang, t, setLang }}>
      <DirectionProvider dir={dir}>
        <div className="mx-auto flex min-h-svh w-full max-w-[430px] flex-col bg-background shadow-[0_0_0_1px_var(--border)]">
          <AppHeader
            title={b.step === 0 || b.step === 5 ? t.club : titles[b.step]}
            onBack={b.step > 0 && b.step < 5 ? () => go(b.step - 1) : undefined}
            onRestart={restart}
            onLogout={logout}
          />
          {b.step < 5 ? <StepBar step={b.step} /> : null}
          {/* key re-runs the slide-in on every step */}
          <React.Fragment key={b.step + lang}>
            {b.step === 0 && <SeasonsScreen {...props} />}
            {b.step === 1 && <ClassScreen {...props} />}
            {b.step === 2 && <ChildrenScreen {...props} />}
            {b.step === 3 && <DiscountScreen {...props} />}
            {b.step === 4 && <PayScreen {...props} />}
            {b.step === 5 && <DoneScreen {...props} onRestart={restart} />}
          </React.Fragment>
        </div>
        <Toaster position="top-center" dir={dir} />
      </DirectionProvider>
    </LangContext.Provider>
  )
}

export default App
