"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, ArrowRight, Package, Clock, CheckCircle2, XCircle, Truck } from "lucide-react"
import { createBrowserClient } from "@/lib/supabase/client"
import { NewRequestDialog } from "./new-request-dialog"
import { RequestDetailsDialog } from "./request-details-dialog"
import { useUserRole } from "@/hooks/use-user-role"
import { useBranch } from "@/contexts/branch-context"
import { format } from "date-fns"
import { es } from "date-fns/locale"

type RequestStatus = "Pendiente" | "Aprobada" | "En Tránsito" | "Completada" | "Rechazada" | "Cancelada"

interface BranchRequest {
  id: string
  request_number: string
  status: RequestStatus
  requested_date: string
  notes: string | null
  requesting_branch: {
    name: string
    code: string
  } | null
  supplying_branch: {
    name: string
    code: string
  } | null
  requested_by_profile: {
    full_name: string
  } | null
  items_count: number
}

const statusConfig = {
  Pendiente: { color: "bg-yellow-500", icon: Clock, label: "Pendiente" },
  Aprobada: { color: "bg-blue-500", icon: CheckCircle2, label: "Aprobada" },
  "En Tránsito": { color: "bg-purple-500", icon: Truck, label: "En Tránsito" },
  Completada: { color: "bg-green-500", icon: CheckCircle2, label: "Completada" },
  Rechazada: { color: "bg-red-500", icon: XCircle, label: "Rechazada" },
  Cancelada: { color: "bg-gray-500", icon: XCircle, label: "Cancelada" },
}

export function BranchRequestsList() {
  const [requests, setRequests] = useState<BranchRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [showNewDialog, setShowNewDialog] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null)
  const [statusCounts, setStatusCounts] = useState({
    pending: 0,
    inTransit: 0,
    completed: 0,
  })
  const { role } = useUserRole()
  const { selectedBranch } = useBranch()
  const supabase = createBrowserClient()

  const canCreateRequest = role === "Administrador" || role === "Supervisor" || role === "Inventario"

  useEffect(() => {
    fetchRequests()
  }, [selectedBranch])

  async function fetchRequests() {
    try {
      setLoading(true)
      let query = supabase
        .from("branch_requests")
        .select(`
          id,
          request_number,
          status,
          requested_date,
          notes,
          requesting_branch:branches!branch_requests_requesting_branch_id_fkey(name, code),
          supplying_branch:branches!branch_requests_supplying_branch_id_fkey(name, code),
          requested_by_profile:profiles!branch_requests_requested_by_fkey(full_name)
        `)
        .order("requested_date", { ascending: false })

      // Filter by branch if not headquarters
      if (selectedBranch && !selectedBranch.is_headquarters) {
        query = query.or(`requesting_branch_id.eq.${selectedBranch.id},supplying_branch_id.eq.${selectedBranch.id}`)
      }

      const { data, error } = await query

      if (error) throw error

      // Count items for each request
      const requestsWithCounts = await Promise.all(
        (data || []).map(async (request) => {
          const { count } = await supabase
            .from("branch_request_items")
            .select("*", { count: "exact", head: true })
            .eq("request_id", request.id)

          return {
            ...request,
            items_count: count || 0,
          }
        }),
      )

      setRequests(requestsWithCounts as BranchRequest[])

      const pending = requestsWithCounts.filter((r) => r.status === "Pendiente").length
      const inTransit = requestsWithCounts.filter((r) => r.status === "En Tránsito").length

      // Get completed requests from last 30 days
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
      const completed = requestsWithCounts.filter(
        (r) => r.status === "Completada" && new Date(r.requested_date) >= thirtyDaysAgo,
      ).length

      setStatusCounts({ pending, inTransit, completed })
    } catch (error) {
      console.error("Error fetching requests:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-8">Cargando solicitudes...</div>
  }

  return (
    <>
      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Solicitudes Pendientes</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusCounts.pending}</div>
            <p className="text-xs text-muted-foreground">Esperando aprobación</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">En Tránsito</CardTitle>
            <Truck className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusCounts.inTransit}</div>
            <p className="text-xs text-muted-foreground">En camino</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completadas (30 días)</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusCounts.completed}</div>
            <p className="text-xs text-muted-foreground">Últimos 30 días</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Historial de Solicitudes</CardTitle>
            {canCreateRequest && (
              <Button onClick={() => setShowNewDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Nueva Solicitud
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {requests.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No hay solicitudes registradas</p>
              {canCreateRequest && (
                <Button variant="outline" className="mt-4 bg-transparent" onClick={() => setShowNewDialog(true)}>
                  Crear primera solicitud
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => {
                const StatusIcon = statusConfig[request.status].icon
                return (
                  <div
                    key={request.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 cursor-pointer transition-colors"
                    onClick={() => setSelectedRequest(request.id)}
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className={`p-2 rounded-full ${statusConfig[request.status].color} bg-opacity-10`}>
                        <StatusIcon
                          className={`h-5 w-5 ${statusConfig[request.status].color.replace("bg-", "text-")}`}
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold">{request.request_number}</span>
                          <Badge variant="outline">{request.status}</Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <span className="font-medium">
                            {request.requesting_branch?.name || "Sucursal desconocida"}
                          </span>
                          <ArrowRight className="inline h-3 w-3 mx-2" />
                          <span className="font-medium">
                            {request.supplying_branch?.name || "Sucursal desconocida"}
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {request.items_count} producto(s) • Solicitado por{" "}
                          {request.requested_by_profile?.full_name || "Usuario desconocido"} •{" "}
                          {format(new Date(request.requested_date), "d 'de' MMMM, yyyy", { locale: es })}
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      Ver detalles
                    </Button>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {showNewDialog && (
        <NewRequestDialog open={showNewDialog} onOpenChange={setShowNewDialog} onSuccess={fetchRequests} />
      )}

      {selectedRequest && (
        <RequestDetailsDialog
          requestId={selectedRequest}
          open={!!selectedRequest}
          onOpenChange={() => setSelectedRequest(null)}
          onSuccess={fetchRequests}
        />
      )}
    </>
  )
}
