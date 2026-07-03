"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createBrowserClient } from "@supabase/ssr"
import { DollarSign } from 'lucide-react'

interface PendingInvoice {
  id: string
  invoice_number: string
  customer_name: string
  total: number
  paid_amount: number
  pending_amount: number
  payment_status: string
}

interface PaymentDialogProps {
  invoice: PendingInvoice | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onPaymentSuccess: () => void
}

export function PaymentDialog({ invoice, open, onOpenChange, onPaymentSuccess }: PaymentDialogProps) {
  const [amount, setAmount] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("Efectivo")
  const [notes, setNotes] = useState("")
  const [saving, setSaving] = useState(false)

  if (!invoice) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const paymentAmount = Number(amount)
    if (paymentAmount <= 0 || paymentAmount > invoice.pending_amount) {
      alert("El monto debe ser mayor a 0 y no puede exceder el saldo pendiente")
      return
    }

    setSaving(true)
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      alert("Debe iniciar sesión")
      setSaving(false)
      return
    }

    try {
      // Insert payment record
      const { error: paymentError } = await supabase.from("sale_payments").insert({
        sale_id: invoice.id,
        amount_paid: paymentAmount,
        payment_method: paymentMethod,
        received_by: user.id,
        payment_date: new Date().toISOString(),
        notes: notes || null,
      })

      if (paymentError) throw paymentError

      // Update sales record
      const newPaidAmount = invoice.paid_amount + paymentAmount
      const newPendingAmount = invoice.pending_amount - paymentAmount
      const newPaymentStatus = newPendingAmount <= 0 ? "paid" : "partial"

      const { error: updateError } = await supabase
        .from("sales")
        .update({
          paid_amount: newPaidAmount,
          pending_amount: newPendingAmount,
          payment_status: newPaymentStatus,
        })
        .eq("id", invoice.id)

      if (updateError) throw updateError

      alert("Pago registrado exitosamente")
      setAmount("")
      setPaymentMethod("Efectivo")
      setNotes("")
      onOpenChange(false)
      onPaymentSuccess()
    } catch (error) {
      console.error("Error registering payment:", error)
      alert("Error al registrar el pago")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Registrar Pago</DialogTitle>
          <DialogDescription>Factura {invoice.invoice_number}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 space-y-2">
            <div className="flex items-center gap-2 mb-3">
              <DollarSign className="h-5 w-5 text-primary" />
              <p className="font-semibold text-primary">Información de la Factura</p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Total</p>
                <p className="font-semibold">C$ {invoice.total.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Ya Pagado</p>
                <p className="font-semibold text-green-600">C$ {invoice.paid_amount.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Pendiente</p>
                <p className="font-semibold text-orange-600">C$ {invoice.pending_amount.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Cliente</p>
                <p className="font-semibold">{invoice.customer_name}</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="amount">Monto a Pagar (C$)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0.01"
                max={invoice.pending_amount}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={`Máximo: C$ ${invoice.pending_amount.toFixed(2)}`}
                required
              />
              <p className="text-xs text-muted-foreground">
                Puede pagar hasta C$ {invoice.pending_amount.toFixed(2)}
              </p>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="method">Método de Pago</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar método" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Efectivo">Efectivo</SelectItem>
                  <SelectItem value="Tarjeta">Tarjeta</SelectItem>
                  <SelectItem value="Transferencia">Transferencia</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="notes">Notas (Opcional)</Label>
              <Input
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Añadir notas sobre el pago..."
              />
            </div>

            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
                Cancelar
              </Button>
              <Button type="submit" className="bg-primary hover:bg-primary/90" disabled={saving}>
                {saving ? "Guardando..." : "Registrar Pago"}
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}
