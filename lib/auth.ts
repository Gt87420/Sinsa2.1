export type UserRole = "Administrador" | "Supervisor" | "Cajero" | "Inventario"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  branch: string
  createdAt: Date
}

export interface AuthSession {
  user: User
  token: string
}

// Mock user data for demonstration
export const mockUsers: User[] = [
  {
    id: "1",
    email: "admin@sinsa.com.ni",
    name: "Carlos Martínez",
    role: "Administrador",
    branch: "Casa Matriz",
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "2",
    email: "supervisor.leon@sinsa.com.ni",
    name: "María González",
    role: "Supervisor",
    branch: "León",
    createdAt: new Date("2024-01-15"),
  },
  {
    id: "3",
    email: "cajero.managua@sinsa.com.ni",
    name: "José Pérez",
    role: "Cajero",
    branch: "Metrocentro Managua",
    createdAt: new Date("2024-02-01"),
  },
  {
    id: "4",
    email: "inventario.granada@sinsa.com.ni",
    name: "Ana López",
    role: "Inventario",
    branch: "Granada",
    createdAt: new Date("2024-02-10"),
  },
]

export function getUserFromStorage(): User | null {
  if (typeof window === "undefined") return null

  const userStr = localStorage.getItem("user")
  if (!userStr) return null

  try {
    return JSON.parse(userStr)
  } catch {
    return null
  }
}

export function clearUserSession() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("user")
  }
}
