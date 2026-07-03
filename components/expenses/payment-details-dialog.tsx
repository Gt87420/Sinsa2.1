"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { X } from 'lucide-react'

interface EmployeePayment {
  id: string
  employee_name: string
  amount: number
  payment_date: string
  payment_method: string
  status: string
  notes?: string
}

interface PaymentDetailsDialogProps {
  payment: EmployeePayment
  onClose: () => void
}

export function PaymentDetailsDialog({ payment, onClose }: PaymentDetailsDialogProps) {
  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Detalles del Pago</DialogTitle>
          <DialogDescription>ID: {payment.id}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Fecha</p>
              <p className="font-semibold">{new Date(payment.payment_date).toLocaleDateString("es-NI")}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Estado</p>
              <Badge variant={payment.status === "completed" ? "default" : "secondary"}>
                {payment.status === "completed" ? "Completado" : "Pendiente"}
              </Badge>
            </div>
          </div>

          <div>
            <p className="text-sm text-muted-foreground mb-1">Empleado</p>
            <p className="font-semibold">{payment.employee_name}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground mb-1">Monto</p>
            <p className="text-2xl font-bold text-primary">C$ {Number(payment.amount).toLocaleString("es-NI")}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground mb-1">Método de Pago</p>
            <p className="font-semibold capitalize">{payment.payment_method.replace(/_/g, " ")}</p>
          </div>

          {payment.notes && (
            <div>
              <p className="text-sm text-muted-foreground mb-1">Notas</p>
              <p className="text-sm">{payment.notes}</p>
            </div>
          )}
        </div>

        <div className="flex justify-end pt-4">
          <Button variant="outline" onClick={onClose}>
            <X className="mr-2 h-4 w-4" />
            Cerrar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
