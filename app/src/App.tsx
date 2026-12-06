import * as React from "react"
import { toast } from "sonner"
import { DirectionProvider } from "@/components/ui/direction"
import { Toaster } from "@/components/ui/sonner"
import { AppHeader, StepBar } from "@/components/shell"
import { SignInSheet } from "@/components/sign-in-sheet"
import { AuthContext, loadUser, saveUser, type User } from "@/lib/auth"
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
  const [user, setUser] = React.useState<User | null>(loadUser)
  const [b, setB] = React.useState<Booking>(() => withUser(initialBooking(), loadUser()))
  const [signInOpen, setSignInOpen] = React.useState(false)
  // Bumped on every open so the sign-in sheet starts fresh.
  const [signInKey, setSignInKey] = React.useState(0)
  const openSignIn = () => {
    setSignInKey((k) => k + 1)
    setSignInOpen(true)
  }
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
    setB(withUser(initialBooking(), user))
    window.scrollTo({ top: 0 })
  }
  const signIn = (u: User) => {
    saveUser(u)
    setUser(u)
    setB((x) => withUser(x, u))
    setSignInOpen(false)
    toast.success(t.auth.welcome(u.name))
  }
  // Logging out forgets the parent and wipes the booking typed on this phone.
  const signOut = () => {
    saveUser(null)
    setUser(null)
    setB(initialBooking())
    window.scrollTo({ top: 0 })
    toast.success(t.auth.loggedOut)
  }

  const titles = [t.seasons.title, t.klass.title, t.children.title, t.discount.title, t.pay.title, t.done.title]
  const props: ScreenProps = { b, set: setB, go }

  return (
    <LangContext.Provider value={{ lang, t, setLang }}>
      <AuthContext.Provider value={{ user, openSignIn, signOut }}>
        <DirectionProvider dir={dir}>
          <div className="mx-auto flex min-h-svh w-full max-w-[430px] flex-col bg-background shadow-[0_0_0_1px_var(--border)]">
            <AppHeader
              title={b.step === 0 || b.step === 5 ? t.club : titles[b.step]}
              onBack={b.step > 0 && b.step < 5 ? () => go(b.step - 1) : undefined}
              onRestart={restart}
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
          <SignInSheet key={signInKey} open={signInOpen} onOpenChange={setSignInOpen} onSignedIn={signIn} />
          <Toaster position="top-center" dir={dir} />
        </DirectionProvider>
      </AuthContext.Provider>
    </LangContext.Provider>
  )
}

/** Fill the parent name and mobile from the signed-in account, keeping anything already typed. */
function withUser(b: Booking, u: User | null): Booking {
  if (!u) return b
  return { ...b, parent: { ...b.parent, name: b.parent.name || u.name, mobile: b.parent.mobile || u.mobile } }
}

export default App
