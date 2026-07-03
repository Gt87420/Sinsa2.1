"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Search, Edit, Trash2, Mail, Calendar, MapPin } from "lucide-react"
import { EditUserDialog } from "./edit-user-dialog"
import { createClient } from "@/lib/supabase/client"
import { useUserRole } from "@/hooks/use-user-role"
import { hasPermission } from "@/lib/permissions"

type UserRole = "Administrador" | "Supervisor" | "Cajero" | "Inventario"

interface User {
  id: string
  email: string
  full_name: string
  role: UserRole
  branch_id: string
  branches?: {
    id: string
    name: string
  }
  created_at: string
  is_active: boolean
}

interface UserListProps {
  users: User[]
  branches: any[]
}

const roleColors: Record<UserRole, string> = {
  Administrador: "bg-red-500/10 text-red-500 border-red-500/20",
  Supervisor: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  Cajero: "bg-green-500/10 text-green-500 border-green-500/20",
  Inventario: "bg-purple-500/10 text-purple-500 border-purple-500/20",
}

export function UserList({ users: initialUsers, branches }: UserListProps) {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [users, setUsers] = useState(initialUsers)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const { role } = useUserRole()

  const handleDelete = async (userId: string) => {
    if (!confirm("¿Está seguro de eliminar este usuario? Esta acción no se puede deshacer.")) return

    try {
      const supabase = createClient()
      const { error } = await supabase.from("profiles").delete().eq("id", userId)

      if (error) throw error

      setUsers(users.filter((user) => user.id !== userId))
      alert("Usuario eliminado exitosamente")
    } catch (err: any) {
      console.error("Error deleting user:", err)
      alert("Error al eliminar usuario: " + err.message)
    }
  }

  const handleEdit = (user: User) => {
    setEditingUser(user)
    setEditDialogOpen(true)
  }

  const filteredUsers = users.filter((user) => {
    if (!user) return false
    const fullName = user.full_name || ""
    const email = user.email || ""
    const branchName = user.branches?.name || ""

    return (
      fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      branchName.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })

  return (
    <>
      <div className="space-y-6">
        {/* Header con búsqueda */}
        <Card className="border-l-4 border-l-primary">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl">Equipo de Trabajo</CardTitle>
                <CardDescription className="mt-1">
                  {filteredUsers.length} {filteredUsers.length === 1 ? "usuario activo" : "usuarios activos"}
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-sm px-3 py-1">
                  Total: {users.length}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre, correo o sucursal..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-11 h-11"
              />
            </div>
          </CardContent>
        </Card>

        {/* Grid de tarjetas de usuarios */}
        {filteredUsers.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-muted-foreground">No se encontraron usuarios que coincidan con la búsqueda</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredUsers.map((user) => {
              if (!user) return null
              const fullName = user.full_name || "Sin nombre"
              const email = user.email || "Sin correo"
              const branchName = user.branches?.name || "N/A"
              const userRole = user.role || "Cajero"

              return (
                <Card
                  key={user.id}
                  className="hover:shadow-lg transition-all duration-200 border-t-4 border-t-primary/20"
                >
                  <CardContent className="pt-6">
                    <div className="flex flex-col items-center text-center space-y-4">
                      {/* Avatar grande */}
                      <Avatar className="h-20 w-20 border-4 border-primary/10">
                        <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white text-2xl font-bold">
                          {fullName.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>

                      {/* Información del usuario */}
                      <div className="space-y-2 w-full">
                        <h3 className="font-semibold text-lg">{fullName}</h3>

                        <Badge variant="outline" className={`${roleColors[userRole]} border font-medium`}>
                          {userRole}
                        </Badge>

                        <div className="space-y-1.5 text-sm text-muted-foreground pt-2">
                          <div className="flex items-center justify-center gap-2">
                            <Mail className="h-4 w-4" />
                            <span className="truncate">{email}</span>
                          </div>
                          <div className="flex items-center justify-center gap-2">
                            <MapPin className="h-4 w-4" />
                            <span>{branchName}</span>
                          </div>
                          <div className="flex items-center justify-center gap-2">
                            <Calendar className="h-4 w-4" />
                            <span>
                              {user.created_at ? new Date(user.created_at).toLocaleDateString("es-NI") : "N/A"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Acciones */}
                      <div className="flex gap-2 w-full pt-2">
                        {hasPermission(role, "users", "canEdit") && (
                          <Button variant="outline" size="sm" onClick={() => handleEdit(user)} className="flex-1">
                            <Edit className="mr-2 h-4 w-4" />
                            Editar
                          </Button>
                        )}
                        {hasPermission(role, "users", "canDelete") && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(user.id)}
                            className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {editingUser && (
        <EditUserDialog
          user={editingUser}
          branches={branches}
          open={editDialogOpen}
          onOpenChange={(open) => {
            setEditDialogOpen(open)
            if (!open) {
              setEditingUser(null)
              router.refresh()
            }
          }}
        />
      )}
    </>
  )
}
