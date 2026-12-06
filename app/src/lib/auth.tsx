import * as React from "react"

/**
 * Demo sign-in. There is no server yet: the "account" is just the parent's
 * name and mobile number, remembered on this device until they log out.
 */
export type User = { name: string; mobile: string }

const KEY = "dsc-user"

export function loadUser(): User | null {
  try {
    const raw = localStorage.getItem(KEY)
    const u = raw ? (JSON.parse(raw) as User) : null
    return u && typeof u.name === "string" && typeof u.mobile === "string" ? u : null
  } catch {
    return null
  }
}

export function saveUser(u: User | null) {
  if (u) localStorage.setItem(KEY, JSON.stringify(u))
  else localStorage.removeItem(KEY)
}

/** "55551234" or "5555 1234" → "5555 1234" */
export function formatMobile(value: string) {
  const d = value.replace(/\D/g, "").slice(0, 8)
  return d.length > 4 ? `${d.slice(0, 4)} ${d.slice(4)}` : d
}

export const AuthContext = React.createContext<{
  user: User | null
  openSignIn: () => void
  signOut: () => void
}>({ user: null, openSignIn: () => {}, signOut: () => {} })

export const useAuth = () => React.useContext(AuthContext)
