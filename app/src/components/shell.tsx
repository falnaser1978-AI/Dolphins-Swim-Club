import * as React from "react"
import { ArrowLeftIcon, LogInIcon, LogOutIcon, MenuIcon, PhoneIcon, RotateCcwIcon, UserRoundIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarTrigger,
} from "@/components/ui/menubar"
import { useTheme } from "@/components/theme-provider"
import { useT } from "@/lib/i18n"
import { useAuth } from "@/lib/auth"
import type { Lang } from "@/lib/data"

export function WaveMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={cn("text-brand", className)} aria-hidden="true">
      <path d="M2 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2" />
      <path d="M2 20c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2" />
      <circle cx="15" cy="6" r="2.4" />
      <path d="M5 11l5-4 3 2" />
    </svg>
  )
}

export function AppHeader({
  title,
  onBack,
  onRestart,
}: {
  title: string
  onBack?: () => void
  onRestart: () => void
}) {
  const { t, lang, setLang } = useT()
  const { theme, setTheme } = useTheme()
  const { user, openSignIn, signOut } = useAuth()
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-background/95 px-3 backdrop-blur">
      {onBack ? (
        <Button variant="ghost" size="icon" onClick={onBack} aria-label={t.back}>
          <ArrowLeftIcon className="size-6 flip-rtl" />
        </Button>
      ) : (
        <span className="grid size-12 place-items-center">
          <WaveMark className="size-7" />
        </span>
      )}
      <h1 className="min-w-0 flex-1 truncate text-[18px] font-semibold tracking-[-0.01em]">{title}</h1>
      <Menubar className="h-auto border-0 bg-transparent p-0 shadow-none">
        <MenubarMenu>
          <MenubarTrigger
            className="h-12 min-w-12 justify-center rounded-[10px] border border-input px-3 text-base font-semibold"
            lang={lang === "en" ? "ar" : "en"}
            aria-label={t.menu.language}
          >
            {lang === "en" ? "عربي" : "EN"}
          </MenubarTrigger>
          <MenubarContent align="end" className="min-w-56">
            <MenubarLabel>{t.menu.language}</MenubarLabel>
            <MenubarRadioGroup value={lang} onValueChange={(v) => setLang(v as Lang)}>
              <MenubarRadioItem value="en" className="min-h-12">English</MenubarRadioItem>
              <MenubarRadioItem value="ar" className="min-h-12" lang="ar">العربية</MenubarRadioItem>
            </MenubarRadioGroup>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger className="size-12 justify-center rounded-[10px] p-0" aria-label={t.menu.help}>
            <MenuIcon className="size-6" />
          </MenubarTrigger>
          <MenubarContent align="end" className="min-w-64">
            {user ? (
              <>
                <MenubarLabel>{t.auth.signedInAs}</MenubarLabel>
                <div className="flex min-h-12 items-center gap-2 px-2 text-base">
                  <UserRoundIcon className="size-4 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 truncate font-semibold">{user.name}</span>
                  <span dir="ltr" className="ms-auto shrink-0 text-muted-foreground">+965 {user.mobile}</span>
                </div>
                <MenubarItem className="min-h-12" variant="destructive" onSelect={signOut}>
                  <LogOutIcon className="flip-rtl" /> {t.auth.logout}
                </MenubarItem>
              </>
            ) : (
              <MenubarItem className="min-h-12 font-semibold" onSelect={openSignIn}>
                <LogInIcon className="flip-rtl" /> {t.auth.signIn}
              </MenubarItem>
            )}
            <MenubarSeparator />
            <MenubarLabel>{t.menu.display}</MenubarLabel>
            <MenubarRadioGroup value={theme} onValueChange={(v) => setTheme(v as "light" | "dark" | "system")}>
              <MenubarRadioItem value="light" className="min-h-12">{t.menu.light}</MenubarRadioItem>
              <MenubarRadioItem value="dark" className="min-h-12">{t.menu.dark}</MenubarRadioItem>
              <MenubarRadioItem value="system" className="min-h-12">{t.menu.system}</MenubarRadioItem>
            </MenubarRadioGroup>
            <MenubarSeparator />
            <MenubarLabel>{t.menu.help}</MenubarLabel>
            <MenubarItem className="min-h-12" asChild>
              <a href="tel:+96522257946">
                <PhoneIcon /> {t.menu.call} <span dir="ltr" className="ms-auto text-muted-foreground">2225 7946</span>
              </a>
            </MenubarItem>
            <MenubarItem className="min-h-12" onSelect={onRestart}>
              <RotateCcwIcon /> {t.menu.restart}
            </MenubarItem>
            <MenubarSeparator />
            <p className="px-2 py-1.5 text-base text-muted-foreground">{t.menu.hours}</p>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </header>
  )
}

export function StepBar({ step }: { step: number }) {
  const { t } = useT()
  const total = t.steps.length
  return (
    <div className="border-b bg-background px-5 pt-3 pb-4">
      <div className="mb-2 flex items-baseline justify-between gap-3 text-base">
        <span className="font-semibold">{t.steps[step]}</span>
        <span className="text-muted-foreground">{t.stepOf(step + 1, total)}</span>
      </div>
      <Progress value={((step + 1) / total) * 100} className="h-2" aria-label={t.stepOf(step + 1, total)} />
    </div>
  )
}

export function CtaBar({
  hint,
  children,
}: {
  hint?: string | null
  children: React.ReactNode
}) {
  return (
    <div className="cta-fade sticky bottom-0 z-20 mt-auto px-5 pt-8 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      {hint ? <p className="mb-2.5 text-center text-base text-muted-foreground" aria-live="polite">{hint}</p> : null}
      {children}
    </div>
  )
}

export function Question({
  n,
  children,
  help,
  className,
}: {
  n?: number
  children: React.ReactNode
  help?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("mb-3", className)}>
      <h2 className="flex items-center gap-2.5 text-[20px] leading-tight font-semibold tracking-[-0.015em]">
        {n ? (
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-base text-primary-foreground">{n}</span>
        ) : null}
        {children}
      </h2>
      {help ? <p className="mt-1.5 text-base text-muted-foreground">{help}</p> : null}
    </div>
  )
}

export function Screen({ children, className }: { children: React.ReactNode; className?: string }) {
  return <main className={cn("animate-screen flex flex-1 flex-col gap-7 px-5 pt-5 pb-4", className)}>{children}</main>
}
