"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createBrowserClient } from "@/lib/supabase/client"
import { useUserRole } from "@/hooks/use-user-role"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { CheckCircle2, XCircle, Package, Calendar, User, Building2, AlertCircle, Truck } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface RequestItem {
  id: string
  product_id: string
  quantity_requested: number
  quantity_approved: number | null
  product: {
    name: string
    sku: string
  }
}

interface RequestDetails {
  id: string
  request_number: string
  status: string
  requested_date: string
  approved_date: string | null
  completed_date: string | null
  notes: string | null
  requesting_branch_id: string
  supplying_branch_id: string
  requested_by: string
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
  approved_by_profile: {
    full_name: string
  } | null
  items: RequestItem[]
}

interface RequestDetailsDialogProps {
  requestId: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function RequestDetailsDialog({ requestId, open, onOpenChange, onSuccess }: RequestDetailsDialogProps) {
  const [request, setRequest] = useState<RequestDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [itemQuantities, setItemQuantities] = useState<Record<string, number>>({})
  const { role, profile } = useUserRole()
  const supabase = createBrowserClient()

  // Only supplier branch can approve
  const canApprove =
    (role === "Administrador" || role === "Supervisor" || role === "Inventario") &&
    request?.status === "Pendiente" &&
    profile?.branch_id === request?.supplying_branch_id

  // Only requester can mark as completed
  const canMarkCompleted =
    (role === "Administrador" || role === "Supervisor" || role === "Inventario") &&
    request?.status === "En Tránsito" &&
    profile?.branch_id === request?.requesting_branch_id

  useEffect(() => {
    if (open && requestId) {
      fetchRequestDetails()
    }
  }, [open, requestId])

  async function fetchRequestDetails() {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from("branch_requests")
        .select(
          `
          *,
          requesting_branch:branches!branch_requests_requesting_branch_id_fkey(name, code),
          supplying_branch:branches!branch_requests_supplying_branch_id_fkey(name, code),
          requested_by_profile:profiles!branch_requests_requested_by_fkey(full_name),
          approved_by_profile:profiles!branch_requests_approved_by_fkey(full_name),
          items:branch_request_items(
            id,
            product_id,
            quantity_requested,
            quantity_approved,
            product:products(name, sku)
          )
        `,
        )
        .eq("id", requestId)
        .single()

      if (error) throw error

      setRequest(data as RequestDetails)

      // Initialize item quantities
      const quantities: Record<string, number> = {}
      data.items?.forEach((item: RequestItem) => {
        quantities[item.id] = item.quantity_approved || item.quantity_requested
      })
      setItemQuantities(quantities)
    } catch (error) {
      console.error("Error fetching request details:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleApprove() {
    if (!request) return

    try {
      setUpdating(true)

      // Update request status to "En Tránsito" after approval
      const { error: requestError } = await supabase
        .from("branch_requests")
        .update({
          status: "En Tránsito",
          approved_date: new Date().toISOString(),
          approved_by: profile?.id,
        })
        .eq("id", request.id)

      if (requestError) throw requestError

      // Update item quantities
      for (const [itemId, quantity] of Object.entries(itemQuantities)) {
        const { error: itemError } = await supabase
          .from("branch_request_items")
          .update({ quantity_approved: quantity })
          .eq("id", itemId)

        if (itemError) throw itemError
      }

      onSuccess()
      onOpenChange(false)
    } catch (error) {
      console.error("Error approving request:", error)
    } finally {
      setUpdating(false)
    }
  }

  async function handleReject() {
    if (!request) return

    try {
      setUpdating(true)

      const { error } = await supabase
        .from("branch_requests")
        .update({
          status: "Rechazada",
          approved_by: profile?.id,
          approved_date: new Date().toISOString(),
        })
        .eq("id", request.id)

      if (error) throw error

      onSuccess()
      onOpenChange(false)
    } catch (error) {
      console.error("Error rejecting request:", error)
    } finally {
      setUpdating(false)
    }
  }

  async function handleMarkCompleted() {
    if (!request) return

    try {
      setUpdating(true)

      const { error } = await supabase
        .from("branch_requests")
        .update({
          status: "Completada",
          completed_date: new Date().toISOString(),
        })
        .eq("id", request.id)

      if (error) throw error

      onSuccess()
      onOpenChange(false)
    } catch (error) {
      console.error("Error marking as completed:", error)
      alert("Error al marcar como recibida: " + (error as Error).message)
    } finally {
      setUpdating(false)
    }
  }

  if (loading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-3xl">
          <div className="text-center py-8">Cargando detalles...</div>
        </DialogContent>
      </Dialog>
    )
  }

  if (!request) {
    return null
  }

  const statusColors: Record<string, string> = {
    Pendiente: "bg-yellow-500",
    Aprobada: "bg-blue-500",
    "En Tránsito": "bg-purple-500",
    Completada: "bg-green-500",
    Rechazada: "bg-red-500",
    Cancelada: "bg-gray-500",
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Solicitud {request.request_number}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status Badge */}
          <div className="flex items-center gap-2">
            <Badge className={statusColors[request.status]}>{request.status}</Badge>
          </div>

          {request.status === "Pendiente" &&
            (role === "Administrador" || role === "Supervisor" || role === "Inventario") &&
            profile?.branch_id !== request.supplying_branch_id && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Solo el personal autorizado de{" "}
                  <strong>{request.supplying_branch?.name || "la sucursal proveedora"}</strong> puede aprobar esta
                  solicitud.
                </AlertDescription>
              </Alert>
            )}

          {request.status === "En Tránsito" &&
            (role === "Administrador" || role === "Supervisor" || role === "Inventario") &&
            profile?.branch_id === request.requesting_branch_id && (
              <Alert className="border-purple-500 bg-purple-50">
                <Truck className="h-4 w-4 text-purple-600" />
                <AlertDescription className="text-purple-900">
                  Esta solicitud está en tránsito. Una vez que recibas los productos, marca la solicitud como completada
                  para actualizar tu inventario automáticamente.
                </AlertDescription>
              </Alert>
            )}

          {/* Branch Information */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-muted-foreground">Sucursal Solicitante</Label>
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{request.requesting_branch?.name || "Desconocida"}</span>
                <Badge variant="outline">{request.requesting_branch?.code || "N/A"}</Badge>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-muted-foreground">Sucursal Proveedora</Label>
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{request.supplying_branch?.name || "Desconocida"}</span>
                <Badge variant="outline">{request.supplying_branch?.code || "N/A"}</Badge>
              </div>
            </div>
          </div>

          <Separator />

          {/* Dates and Users */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-muted-foreground flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Fecha de Solicitud
              </Label>
              <p>{format(new Date(request.requested_date), "d 'de' MMMM, yyyy", { locale: es })}</p>
            </div>
            <div className="space-y-2">
              <Label className="text-muted-foreground flex items-center gap-2">
                <User className="h-4 w-4" />
                Solicitado por
              </Label>
              <p>{request.requested_by_profile?.full_name || "Usuario desconocido"}</p>
            </div>
            {request.approved_date && (
              <>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Fecha de Aprobación</Label>
                  <p>{format(new Date(request.approved_date), "d 'de' MMMM, yyyy", { locale: es })}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Aprobado por</Label>
                  <p>{request.approved_by_profile?.full_name || "N/A"}</p>
                </div>
              </>
            )}
            {request.completed_date && (
              <div className="space-y-2">
                <Label className="text-muted-foreground">Fecha de Completado</Label>
                <p>{format(new Date(request.completed_date), "d 'de' MMMM, yyyy", { locale: es })}</p>
              </div>
            )}
          </div>

          {request.notes && (
            <div className="space-y-2">
              <Label className="text-muted-foreground">Notas</Label>
              <p className="text-sm">{request.notes}</p>
            </div>
          )}

          <Separator />

          {/* Items */}
          <div className="space-y-4">
            <Label>Productos Solicitados</Label>
            <div className="space-y-2">
              {request.items?.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium">{item.product.name}</p>
                    <p className="text-sm text-muted-foreground">SKU: {item.product.sku}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Solicitado</p>
                      <p className="font-medium">{item.quantity_requested}</p>
                    </div>
                    {canApprove ? (
                      <div className="w-24">
                        <Label className="text-xs">Aprobar</Label>
                        <Input
                          type="number"
                          min="0"
                          max={item.quantity_requested}
                          value={itemQuantities[item.id] || 0}
                          onChange={(e) =>
                            setItemQuantities({
                              ...itemQuantities,
                              [item.id]: Number.parseInt(e.target.value) || 0,
                            })
                          }
                        />
                      </div>
                    ) : item.quantity_approved !== null ? (
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Aprobado</p>
                        <p className="font-medium">{item.quantity_approved}</p>
                      </div>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <Separator />
          <div className="flex items-center justify-between gap-4">
            {canApprove && (
              <div className="flex gap-2">
                <Button onClick={handleApprove} disabled={updating} className="bg-green-600 hover:bg-green-700">
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Aprobar y Enviar
                </Button>
                <Button onClick={handleReject} disabled={updating} variant="destructive">
                  <XCircle className="h-4 w-4 mr-2" />
                  Rechazar
                </Button>
              </div>
            )}

            {canMarkCompleted && (
              <Button onClick={handleMarkCompleted} disabled={updating} className="bg-green-600 hover:bg-green-700">
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Marcar como Recibida
              </Button>
            )}

            <Button variant="outline" onClick={() => onOpenChange(false)} className="ml-auto">
              Cerrar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
