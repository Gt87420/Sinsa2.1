"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"

interface Payment {
  id: string
  payment_type: string
  amount: number
  recipient_name: string
  description?: string
  date: string
  branch_id: string
  created_at: string
}

interface Branch {
  id: string
  name: string
  code: string
}

interface PaymentsListProps {
  payments: Payment[]
  loading: boolean
  branches: Branch[]
}

const PAYMENT_TYPE_LABELS: Record<string, string> = {
  employee: "Pago a Empleado",
  utility: "Servicio Básico",
  insurance: "Seguro",
}

const PAYMENT_TYPE_COLORS: Record<string, string> = {
  employee: "bg-blue-100 text-blue-800",
  utility: "bg-green-100 text-green-800",
  insurance: "bg-purple-100 text-purple-800",
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

export function PaymentsList({ payments, loading, branches }: PaymentsListProps) {
  const getBranchName = (branchId: string) => {
    return branches.find((b) => b.id === branchId)?.name || "Desconocida"
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Historial de Pagos</CardTitle>
          <CardDescription>Cargando pagos...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Historial de Pagos</CardTitle>
        <CardDescription>
          {payments.length} pagos registrados este mes
        </CardDescription>
      </CardHeader>
      <CardContent>
        {payments.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No hay pagos registrados aún</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Beneficiario</TableHead>
                  <TableHead>Sucursal</TableHead>
                  <TableHead className="text-right">Monto</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => (
                  <TableRow key={payment.id} className="hover:bg-muted/50">
                    <TableCell className="font-medium">
                      {formatDate(payment.date)}
                    </TableCell>
                    <TableCell>
                      <Badge className={PAYMENT_TYPE_COLORS[payment.payment_type] || "bg-gray-100 text-gray-800"}>
                        {PAYMENT_TYPE_LABELS[payment.payment_type] || payment.payment_type}
                      </Badge>
                    </TableCell>
                    <TableCell>{payment.recipient_name}</TableCell>
                    <TableCell>{getBranchName(payment.branch_id)}</TableCell>
                    <TableCell className="text-right font-semibold">
                      C$ {payment.amount.toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
