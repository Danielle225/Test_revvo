export interface User {
  id: string
  email: string
}

export const AUTH_TOKEN_KEY = process.env.TOKEN_SECRET ?? "afcc03a91be097a5209ab430fbbce51eaa10b30b1d325d7667fb293d9c049e50"

export function getToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem(AUTH_TOKEN_KEY)
}

export function setToken(token: string): void {
  localStorage.setItem(AUTH_TOKEN_KEY, token)
}

export function removeToken(): void {
  localStorage.removeItem(AUTH_TOKEN_KEY)
}

export function isAuthenticated(): boolean {
  return !!getToken()
}
