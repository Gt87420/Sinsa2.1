import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface RecentActivityProps {
  auditLogs: any[]
}

const typeColors: Record<string, string> = {
  login: "bg-secondary text-secondary-foreground",
  create_product: "bg-accent/10 text-accent",
  update_product: "bg-secondary text-secondary-foreground",
  delete_product: "bg-destructive/10 text-destructive",
  create_sale: "bg-accent/10 text-accent",
  create_return: "bg-secondary text-secondary-foreground",
  transfer_inventory: "bg-secondary text-secondary-foreground",
}

const typeLabels: Record<string, string> = {
  login: "Inicio de Sesión",
  create_product: "Producto Creado",
  update_product: "Producto Actualizado",
  delete_product: "Producto Eliminado",
  create_sale: "Venta",
  create_return: "Devolución",
  transfer_inventory: "Transferencia",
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

export function RecentActivity({ auditLogs }: RecentActivityProps) {
  return (
    <Card className="bg-card border border-border/50 rounded-lg shadow-sm hover:shadow-md transition-all duration-300">
      <CardHeader className="pb-4">
        <CardTitle className="text-subheading">Actividad Reciente</CardTitle>
        <CardDescription className="text-sm">Últimas acciones en todas las sucursales</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {auditLogs.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No hay actividad reciente</p>
          ) : (
            auditLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-start justify-between py-4 border-b border-border/30 last:border-0"
              >
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="secondary"
                      className={typeColors[log.action] || "bg-secondary text-secondary-foreground"}
                    >
                      {typeLabels[log.action] || log.action}
                    </Badge>
                    <span className="text-xs text-muted-foreground font-mono">{getTimeAgo(log.created_at)}</span>
                  </div>
                  <p className="text-sm text-foreground">{log.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {log.profiles?.full_name || "Usuario"}
                    {log.branches?.name && ` · ${log.branches.name}`}
                  </p>
                </div>
                {log.metadata?.amount && (
                  <div className="text-right ml-4">
                    <p className="text-sm font-serif text-foreground">{log.metadata.amount}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
