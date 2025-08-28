"use client"

import { Button } from "@/components/ui/button"
import { removeToken } from "@/lib/auth"
import { useRouter } from "next/navigation"
import { LogOut, CheckSquare } from "lucide-react"

export function Navbar() {
  const router = useRouter()

  const handleLogout = () => {
    removeToken()
    router.push("/login")
  }

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <CheckSquare className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-semibold">Gestion des tâches</h1>
        </div>

        <Button variant="ghost" size="sm" onClick={handleLogout}>
          <LogOut className="h-4 w-4 mr-2" />
          Déconnexion
        </Button>
      </div>
    </nav>
  )
}
