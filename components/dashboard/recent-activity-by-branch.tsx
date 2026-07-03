import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Building2, Activity, Clock, User2 } from "lucide-react"

interface AuditLog {
  id: string
  user_name: string | null
  user_role: string | null
  branch_name: string | null
  branch_id: string | null
  action_type: string
  module: string
  entity_name: string | null
  description: string
  created_at: string
  metadata?: any
  branches?: {
    id: string
    name: string
  } | null
}

interface RecentActivityByBranchProps {
  auditLogs: AuditLog[]
  branches: Array<{ id: string; name: string }>
}

const actionColors: Record<string, string> = {
  login: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  create: "bg-success/10 text-success border-success/20",
  update: "bg-warning/10 text-warning border-warning/20",
  delete: "bg-destructive/10 text-destructive border-destructive/20",
  transfer: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  sale: "bg-primary/10 text-primary border-primary/20",
  return: "bg-secondary/10 text-secondary border-secondary/20",
}

const actionLabels: Record<string, string> = {
  login: "Inicio de Sesión",
  create: "Creación",
  update: "Actualización",
  delete: "Eliminación",
  transfer: "Transferencia",
  sale: "Venta",
  return: "Devolución",
}

const moduleLabels: Record<string, string> = {
  auth: "Autenticación",
  users: "Usuarios",
  inventory: "Inventario",
  sales: "Ventas",
  returns: "Devoluciones",
  branches: "Sucursales",
  system: "Sistema",
  settings: "Configuración",
}

function getTimeAgo(date: string) {
  const now = new Date()
  const past = new Date(date)
  const diffMs = now.getTime() - past.getTime()
  const diffMins = Math.floor(diffMs / 60000)

  if (diffMins < 1) return "Hace un momento"
  if (diffMins < 60) return `Hace ${diffMins} min`

  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) return `Hace ${diffHours} hora${diffHours > 1 ? "s" : ""}`

  const diffDays = Math.floor(diffHours / 24)
  return `Hace ${diffDays} día${diffDays > 1 ? "s" : ""}`
}

export function RecentActivityByBranch({ auditLogs, branches }: RecentActivityByBranchProps) {
  const validBranchIds = new Set(branches.map((b) => b.id))

  const filteredLogs = auditLogs.filter((log) => {
    // If log has branch_id, check if it's valid
    if (log.branch_id) {
      return validBranchIds.has(log.branch_id)
    }
    // If no branch_id, exclude it
    return false
  })

  // Group logs by branch using the joined branch data or branch_name
  const logsByBranch = filteredLogs.reduce(
    (acc, log) => {
      const branchName = log.branches?.name || log.branch_name || "Sin Sucursal"
      if (!acc[branchName]) {
        acc[branchName] = []
      }
      acc[branchName].push(log)
      return acc
    },
    {} as Record<string, AuditLog[]>,
  )

  // Sort branches by activity count
  const sortedBranches = Object.entries(logsByBranch).sort(([, a], [, b]) => b.length - a.length)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Actividades Recientes</h2>
          <p className="text-sm text-muted-foreground">
            Últimas {filteredLogs.length} acciones organizadas por sucursal
          </p>
        </div>
        <Activity className="h-6 w-6 text-primary" />
      </div>

      {sortedBranches.length === 0 ? (
        <Card className="modern-card">
          <CardContent className="py-12">
            <div className="flex flex-col items-center justify-center text-center">
              <div className="rounded-full bg-muted p-3 mb-3">
                <Activity className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">No hay actividad reciente registrada</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sortedBranches.map(([branchName, logs]) => {
            const salesCount = logs.filter((l) => l.action_type === "sale").length
            const returnsCount = logs.filter((l) => l.action_type === "return").length
            const transfersCount = logs.filter((l) => l.action_type === "transfer").length

            return (
              <Card key={branchName} className="modern-card flex flex-col">
                <CardHeader className="border-b border-border/50 pb-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="rounded-lg bg-primary/10 p-2 shrink-0">
                        <Building2 className="h-4 w-4 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <CardTitle className="text-base font-semibold truncate">{branchName}</CardTitle>
                        <CardDescription className="text-xs mt-1">
                          {salesCount > 0 && `${salesCount} ventas`}
                          {returnsCount > 0 && ` · ${returnsCount} devoluciones`}
                          {transfersCount > 0 && ` · ${transfersCount} transferencias`}
                          {salesCount === 0 && returnsCount === 0 && transfersCount === 0 && "Actividad general"}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge variant="secondary" className="text-xs font-mono shrink-0">
                      {logs.length}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-4 flex-1">
                  <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
                    {logs.slice(0, 10).map((log) => (
                      <div
                        key={log.id}
                        className="group relative rounded-lg border border-border/50 p-3 hover:border-primary/30 hover:bg-muted/30 transition-all duration-200"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <Badge
                              variant="outline"
                              className={`text-xs font-medium ${actionColors[log.action_type] || "bg-muted"}`}
                            >
                              {actionLabels[log.action_type] || log.action_type}
                            </Badge>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              <span className="font-mono">{getTimeAgo(log.created_at)}</span>
                            </div>
                          </div>

                          <p className="text-sm text-foreground leading-relaxed line-clamp-2">{log.description}</p>

                          {log.entity_name && (
                            <p className="text-xs text-muted-foreground truncate">
                              <span className="font-medium">Entidad:</span> {log.entity_name}
                            </p>
                          )}

                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/30">
                            <div className="flex items-center gap-2 min-w-0">
                              <User2 className="h-3 w-3 text-muted-foreground shrink-0" />
                              <span className="text-xs text-muted-foreground truncate">
                                {log.user_name || "Usuario desconocido"}
                              </span>
                            </div>
                            {log.user_role && (
                              <Badge variant="outline" className="text-xs shrink-0">
                                {log.user_role}
                              </Badge>
                            )}
                          </div>

                          {log.metadata?.amount && (
                            <div className="pt-1">
                              <p className="text-sm font-semibold text-primary">{log.metadata.amount}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {logs.length > 10 && (
                    <div className="mt-3 pt-3 border-t border-border/30">
                      <p className="text-xs text-center text-muted-foreground">
                        +{logs.length - 10} {logs.length - 10 === 1 ? "acción más" : "acciones más"}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
