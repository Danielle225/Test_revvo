"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { authApi } from "@/lib/api"
import { setToken } from "@/lib/auth"
import { authSchema, type AuthFormData } from "@/lib/validations"

interface AuthFormProps {
  mode: "login" | "register"
}

export function AuthForm({ mode }: Readonly<AuthFormProps>) {
  const [error, setError] = useState<string>("")
  const router = useRouter()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AuthFormData>({
    resolver: zodResolver(authSchema),
  })

  const mutation = useMutation({
    mutationFn: ({ email, mot_de_passe }: AuthFormData) =>
      mode === "login" ? authApi.login(email, mot_de_passe) : authApi.register(email, mot_de_passe),
    onSuccess: (data) => {
      setToken(data.access_token)
      router.push("/tasks")
    },
    onError: (error: any) => {
      setError(error.message || "Une erreur est survenue")
    },
  })

  const onSubmit = (data: AuthFormData) => {
    setError("")
    mutation.mutate(data)
  }

  let buttonLabel = "";
  if (mutation.isPending) {
    buttonLabel = "Chargement...";
  } else if (mode === "login") {
    buttonLabel = "Se connecter";
  } else {
    buttonLabel = "S'inscrire";
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">{mode === "login" ? "Connexion" : "Inscription"}</CardTitle>
          <CardDescription>
            {mode === "login" ? "Connectez-vous à votre compte" : "Créez votre compte pour commencer"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="votre@email.com" {...register("email")} />
              {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="mot_de_passe">Mot de passe</Label>
              <Input id="mot_de_passe" type="password" placeholder="••••••••" {...register("mot_de_passe")} />
              {errors.mot_de_passe && <p className="text-sm text-destructive">{errors.mot_de_passe.message}</p>}
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full" disabled={mutation.isPending}>
              {buttonLabel}
            </Button>

            <div className="text-center text-sm">
              {mode === "login" ? (
                <>
                  Pas encore de compte ?{" "}
                  <Button variant="link" className="p-0 h-auto" onClick={() => router.push("/register")}>
                    S'inscrire
                  </Button>
                </>
              ) : (
                <>
                  Déjà un compte ?{" "}
                  <Button variant="link" className="p-0 h-auto" onClick={() => router.push("/login")}>
                    Se connecter
                  </Button>
                </>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
