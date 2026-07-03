import { UserList } from "@/components/users/user-list"
import { AddUserDialog } from "@/components/users/add-user-dialog"
import { Button } from "@/components/ui/button"
import { UserPlus } from 'lucide-react'
import { createClient } from "@/lib/supabase/server"
import { OrganizationalHierarchy } from "@/components/users/organizational-hierarchy"

export default async function UsersPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  const { data: currentProfile } = await supabase
    .from("profiles")
    .select("role, branch_id, branches(name, is_headquarters)")
    .eq("id", user?.id)
    .single()

  const { data: profiles } = await supabase
    .from("profiles")
    .select(`
      *,
      branches (
        id,
        name,
        code
      )
    `)
    .order("created_at", { ascending: false })

  const { data: branches } = await supabase.from("branches").select("*")

  const isAdmin = currentProfile?.role === "Administrador"
  const branchName = currentProfile?.branches?.name || "su sucursal"

  return (
    <div className="space-y-8">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-foreground">Gestión de Usuarios</h1>
            <p className="text-muted-foreground mt-1">
              {isAdmin
                ? "Administre usuarios y roles del sistema (todas las sucursales)"
                : `Administre usuarios de ${branchName}`}
            </p>
          </div>
          <AddUserDialog branches={branches || []}>
            <Button className="bg-primary hover:bg-primary/90">
              <UserPlus className="mr-2 h-4 w-4" />
              Agregar Usuario
            </Button>
          </AddUserDialog>
        </div>

        <UserList users={profiles || []} branches={branches || []} />
      </div>

      <div className="mt-12 pt-8 border-t">
        <h2 className="text-2xl font-semibold text-foreground mb-6">Estructura Organizacional</h2>
        <OrganizationalHierarchy />
      </div>
    </div>
  )
}
