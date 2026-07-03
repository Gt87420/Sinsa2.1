import { createClient } from "@/lib/supabase/server"
import { redirect } from 'next/navigation'
import { AuditLogsList } from "@/components/audit/audit-logs-list"

export default async function AuditPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select(`
      role,
      branch_id,
      branches:branch_id (
        code,
        name,
        is_headquarters
      )
    `)
    .eq("id", user.id)
    .single()

  // Administradores ven todos los logs, Supervisores solo de su sucursal
  if (!profile || (profile.role !== "Administrador" && profile.role !== "Supervisor")) {
    redirect("/dashboard")
  }

  const branch = profile.branches as any
  const isAdmin = profile.role === "Administrador"
  const isSupervisor = profile.role === "Supervisor"

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Registro de Auditoría</h1>
        <p className="text-muted-foreground mt-2">
          {isAdmin
            ? "Historial completo de todas las acciones realizadas en el sistema - Vista de Administrador"
            : `Historial de acciones de ${branch?.name || "tu sucursal"} - Vista de Supervisor`}
        </p>
      </div>

      <AuditLogsList 
        userRole={profile.role} 
        branchName={branch?.name}
        branchId={profile.branch_id}
        isAdmin={isAdmin}
      />
    </div>
  )
}
