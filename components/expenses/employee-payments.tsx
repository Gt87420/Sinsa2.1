"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Eye, Edit, Trash2 } from 'lucide-react'
import { createClient } from "@/lib/supabase/client"
import { NewPaymentDialog } from "./new-payment-dialog"
import { PaymentDetailsDialog } from "./payment-details-dialog"
import { EditPaymentDialog } from "./edit-payment-dialog"

interface EmployeePayment {
  id: string
  employee_name: string
  amount: number
  payment_date: string
  payment_method: string
  status: string
  notes?: string
  branch_id: string
}

interface EmployeePaymentsProps {
  branch_id: string
  isAdmin: boolean
}

export function EmployeePayments({ branch_id, isAdmin }: EmployeePaymentsProps) {
  const [payments, setPayments] = useState<EmployeePayment[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPayment, setSelectedPayment] = useState<EmployeePayment | null>(null)
  const [editingPayment, setEditingPayment] = useState<EmployeePayment | null>(null)
  const [showNewDialog, setShowNewDialog] = useState(false)

  useEffect(() => {
    fetchPayments()
  }, [branch_id, isAdmin])

  const fetchPayments = async () => {
    try {
      setLoading(true)
      const supabase = createClient()
      const now = new Date()
      const year = now.getFullYear()
      const month = String(now.getMonth() + 1).padStart(2, '0')
      const monthStart = `${year}-${month}-01`
      const monthEnd = `${year}-${month}-31`

      let query = supabase
        .from("monthly_expenses")
        .select("*")
        .eq("category", "pago_empleado")
        .gte("date", monthStart)
        .lte("date", monthEnd)
        .order("date", { ascending: false })

      if (!isAdmin && branch_id) {
        query = query.eq("branch_id", branch_id)
      }

      const { data, error } = await query
      if (error) throw error

      const formattedPayments = data?.map((item: any) => ({
        id: item.id,
        employee_name: item.description,
        amount: item.amount,
        payment_date: item.date,
        payment_method: item.payment_method,
        status: item.status,
        notes: item.notes,
        branch_id: item.branch_id,
      })) || []

      setPayments(formattedPayments)
    } catch (error) {
      console.error("Error fetching payments:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de que deseas eliminar este pago?")) return

    try {
      const supabase = createClient()
      const { error } = await supabase.from("monthly_expenses").delete().eq("id", id)
      if (error) throw error
      setPayments(payments.filter((p) => p.id !== id))
    } catch (error) {
      console.error("Error deleting payment:", error)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Pagos a Empleados</CardTitle>
          <CardDescription>Cargando pagos...</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <>
      <div className="flex justify-end mb-4">
        <Button onClick={() => setShowNewDialog(true)} className="bg-primary hover:bg-primary/90">
          <Plus className="mr-2 h-4 w-4" />
          Nuevo Pago
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Registro de Pagos</CardTitle>
          <CardDescription>Listado de todos los pagos a empleados del mes</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Fecha</TableHead>
                  <TableHead>Empleado</TableHead>
                  <TableHead>Monto</TableHead>
                  <TableHead>Método de Pago</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No hay pagos registrados para este mes
                    </TableCell>
                  </TableRow>
                ) : (
                  payments.map((payment) => (
                    <TableRow key={payment.id} className="hover:bg-muted/50 transition-colors">
                      <TableCell className="font-medium">
                        {new Date(payment.payment_date).toLocaleDateString("es-NI")}
                      </TableCell>
                      <TableCell>{payment.employee_name}</TableCell>
                      <TableCell className="font-semibold">
                        C$ {Number(payment.amount).toLocaleString("es-NI")}
                      </TableCell>
                      <TableCell className="text-sm capitalize">{payment.payment_method.replace(/_/g, " ")}</TableCell>
                      <TableCell>
                        <Badge variant={payment.status === "completed" ? "default" : "secondary"}>
                          {payment.status === "completed" ? "Completado" : "Pendiente"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedPayment(payment)}
                            title="Ver detalles"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingPayment(payment)}
                            title="Editar"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleDelete(payment.id)}
                            title="Eliminar"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {showNewDialog && (
        <NewPaymentDialog
          branch_id={branch_id}
          isAdmin={isAdmin}
          onClose={() => setShowNewDialog(false)}
          onSave={fetchPayments}
        />
      )}

      {selectedPayment && (
        <PaymentDetailsDialog payment={selectedPayment} onClose={() => setSelectedPayment(null)} />
      )}

      {editingPayment && (
        <EditPaymentDialog
          payment={editingPayment}
          onClose={() => setEditingPayment(null)}
          onSave={fetchPayments}
        />
      )}
    </>
  )
}
