"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"

interface Return {
  id: string
  returnNumber: string
  originalInvoice: string
  date: Date
  customer: string
  items: number
  refundAmount: number
  reason: string
  branch: string
  status: "approved" | "pending" | "rejected"
}

interface ReturnsDetailsDialogProps {
  returnItem: Return | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

const statusColors = {
  approved: "bg-green-500/10 text-green-500",
  pending: "bg-yellow-500/10 text-yellow-500",
  rejected: "bg-red-500/10 text-red-500",
}

const statusLabels = {
  approved: "Aprobada",
  pending: "Pendiente",
  rejected: "Rechazada",
}

export function ReturnsDetailsDialog({ returnItem, open, onOpenChange }: ReturnsDetailsDialogProps) {
  if (!returnItem) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Detalles de Devolución</DialogTitle>
          <DialogDescription>{returnItem.returnNumber}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Número de Devolución</p>
              <p className="font-mono font-medium">{returnItem.returnNumber}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Factura Original</p>
              <p className="font-mono font-medium">{returnItem.originalInvoice}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Cliente</p>
              <p className="font-medium">{returnItem.customer}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Fecha</p>
              <p className="font-medium">
                {returnItem.date.toLocaleDateString("es-NI")}{" "}
                {returnItem.date.toLocaleTimeString("es-NI", { hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Sucursal</p>
              <p className="font-medium">{returnItem.branch}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Estado</p>
              <Badge variant="secondary" className={statusColors[returnItem.status]}>
                {statusLabels[returnItem.status]}
              </Badge>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Cantidad de Items</p>
              <p className="font-medium">{returnItem.items}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Monto de Reembolso</p>
              <p className="text-lg font-bold">C$ {returnItem.refundAmount.toFixed(2)}</p>
            </div>
          </div>
          <div className="border-t pt-4">
            <p className="text-sm text-muted-foreground mb-1">Motivo de Devolución</p>
            <p className="font-medium">{returnItem.reason}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
