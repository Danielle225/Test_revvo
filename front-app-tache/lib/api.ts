import { getToken, removeToken } from "./auth"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3002"

class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
    this.name = "ApiError"
  }
}

async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()

  const config: RequestInit = {
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config)

  if (response.status === 401) {
    removeToken()
    window.location.href = "/login"
    throw new ApiError(401, "Unauthorized")
  }

  if (!response.ok) {
    const text = await response.text()
    let errorData = {}
    try {
      errorData = text ? JSON.parse(text) : {}
    } catch {
      errorData = {}
    }
  throw new ApiError(response.status, (errorData && typeof errorData === 'object' && 'message' in errorData ? (errorData as any).message : undefined) || "An error occurred")
  }

  const text = await response.text()
  if (!text) return undefined as T
  return JSON.parse(text)
}

// Auth API
export const authApi = {
  register: (email: string, password: string) =>
    apiRequest<{ access_token: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  login: (email: string, password: string) =>
    apiRequest<{ access_token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
}

// Tasks API
export interface Task {
  id: string
  titre: string
  description?: string
  status: "TODO" | "IN_PROGRESS" | "DONE"
  dateCreation: string
  dateModification: string
}

export const tasksApi = {
  getTasks: () => apiRequest<Task[]>("/taches"),

  createTask: (data: { titre: string; description?: string }) =>
    apiRequest<Task>("/taches", {
      method: "POST",
      body: JSON.stringify({ ...data, status: "TODO" }),
    }),

  updateTask: (id: string, data: Partial<Pick<Task, "titre" | "description" | "status">>) =>
    apiRequest<Task>(`/taches/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  deleteTask: (id: string) =>
    apiRequest<void>(`/taches/${id}`, {
      method: "DELETE",
    }),
}
