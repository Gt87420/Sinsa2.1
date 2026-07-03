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

interface Expense {
  id: string
  date: string
  description: string
  category: string
  amount: number
  payment_method: string
  status: string
  notes?: string
  created_by?: string
}

interface ExpenseDetailsDialogProps {
  expense: Expense
  onClose: () => void
}

export function ExpenseDetailsDialog({ expense, onClose }: ExpenseDetailsDialogProps) {
  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Detalles del Gasto</DialogTitle>
          <DialogDescription>ID: {expense.id}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Fecha</p>
              <p className="font-semibold">{new Date(expense.date).toLocaleDateString("es-NI")}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Estado</p>
              <Badge variant={expense.status === "completed" ? "default" : "secondary"}>
                {expense.status === "completed" ? "Completado" : "Pendiente"}
              </Badge>
            </div>
          </div>

          <div>
            <p className="text-sm text-muted-foreground mb-1">Descripción</p>
            <p className="font-semibold">{expense.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Categoría</p>
              <Badge variant="outline" className="capitalize">
                {expense.category}
              </Badge>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Método de Pago</p>
              <p className="font-semibold capitalize">{expense.payment_method}</p>
            </div>
          </div>

          <div>
            <p className="text-sm text-muted-foreground mb-1">Monto</p>
            <p className="text-2xl font-bold text-primary">C$ {Number(expense.amount).toLocaleString("es-NI")}</p>
          </div>

          {expense.notes && (
            <div>
              <p className="text-sm text-muted-foreground mb-1">Notas</p>
              <p className="text-sm">{expense.notes}</p>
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
