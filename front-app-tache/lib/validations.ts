import { z } from "zod"

export const authSchema = z.object({
  email: z.string().email("Email invalide"),
  mot_de_passe: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères"),

})

export const taskSchema = z.object({
  titre: z.string().min(1, "Le titre est requis").max(100, "Le titre ne peut pas dépasser 100 caractères"),
  description: z.string().max(500, "La description ne peut pas dépasser 500 caractères").optional(),
})

export type AuthFormData = z.infer<typeof authSchema>
export type TaskFormData = z.infer<typeof taskSchema>
