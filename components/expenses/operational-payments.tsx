"use client"

import { useState, useEffect } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { createClient } from "@/lib/supabase/client"
import { CheckCircle2, AlertCircle, DollarSign, TrendingUp, Filter, Plus, Zap } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"

interface OperationalExpense {
  id: string
  branch_id: string
  category: string
  amount: number
  description: string
  status: "pending" | "covered" | "paid"
  paid_date?: string
  month_year: string
}

interface BranchSalesData {
  branch_id: string
  branch_name: string
  total_sales: number
  total_expenses: number
  coverage_percentage: number
}

interface OperationalPaymentsProps {
  branches: any[]
  branch_id: string
  isAdmin: boolean
}

export function OperationalPayments({
  branches,
  branch_id,
  isAdmin,
}: OperationalPaymentsProps) {
  const [selectedBranch, setSelectedBranch] = useState<string>(branch_id)
  const [selectedMonth, setSelectedMonth] = useState<string>(
    new Date().toISOString().split("T")[0].slice(0, 7)
  )
  const [expenses, setExpenses] = useState<OperationalExpense[]>([])
  const [salesData, setSalesData] = useState<BranchSalesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [showPaymentDialog, setShowPaymentDialog] = useState(false)
  const [selectedExpense, setSelectedExpense] = useState<OperationalExpense | null>(null)
  const [paymentNote, setPaymentNote] = useState("")

  const operationalCategories = [
    { id: "insurance", label: "Seguro", icon: "🛡️" },
    { id: "water", label: "Agua", icon: "💧" },
    { id: "electricity", label: "Luz", icon: "⚡" },
    { id: "internet", label: "Internet", icon: "📡" },
    { id: "maintenance", label: "Mantenimiento", icon: "🔧" },
    { id: "cleaning", label: "Limpieza", icon: "🧹" },
    { id: "other", label: "Otros Gastos", icon: "📋" },
  ]

  const accessibleBranches = isAdmin
    ? branches
    : branches.filter((b) => b.id === branch_id)

  useEffect(() => {
    fetchData()
  }, [selectedBranch, selectedMonth])

  const fetchData = async () => {
    setLoading(true)
    try {
      const supabase = createClient()

      // Obtener gastos operativos del mes
      const { data: expensesData, error: expensesError } = await supabase
        .from("monthly_expenses")
        .select("*")
        .eq("branch_id", selectedBranch)
        .eq("month_year", `${selectedMonth}-01`)
        .order("created_at", { ascending: false })

      if (expensesError) throw expensesError

      // Mapear a OperationalExpense
      const mappedExpenses: OperationalExpense[] = (expensesData || []).map((exp: any) => ({
        id: exp.id,
        branch_id: exp.branch_id,
        category: exp.category || "other",
        amount: exp.amount,
        description: exp.description,
        status: exp.status === "paid" ? "paid" : "pending",
        paid_date: exp.paid_date,
        month_year: exp.month_year,
      }))

      setExpenses(mappedExpenses)

      // Obtener datos de ventas del mes
      const { data: salesTotal } = await supabase
        .from("sales")
        .select("total")
        .eq("branch_id", selectedBranch)
        .gte("created_at", `${selectedMonth}-01`)
        .lt("created_at", `${selectedMonth}-31T23:59:59`)

      const totalSales = (salesTotal || []).reduce(
        (sum, sale) => sum + Number(sale.total || 0),
        0
      )

      const totalExpenses = mappedExpenses.reduce(
        (sum, exp) => sum + Number(exp.amount || 0),
        0
      )

      const branchName =
        branches.find((b) => b.id === selectedBranch)?.name || "Sucursal"

      setSalesData({
        branch_id: selectedBranch,
        branch_name: branchName,
        total_sales: totalSales,
        total_expenses: totalExpenses,
        coverage_percentage:
          totalSales > 0 ? (totalExpenses / totalSales) * 100 : 0,
      })
    } catch (error) {
      console.error("Error fetching data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleMarkAsCovered = async (expense: OperationalExpense) => {
    setSelectedExpense(expense)
    setShowPaymentDialog(true)
  }

  const handleConfirmPayment = async () => {
    if (!selectedExpense) return

    try {
      const supabase = createClient()
      const { error } = await supabase
        .from("monthly_expenses")
        .update({
          status: "paid",
          paid_date: new Date().toISOString(),
        })
        .eq("id", selectedExpense.id)

      if (error) throw error

      setShowPaymentDialog(false)
      setSelectedExpense(null)
      setPaymentNote("")
      await fetchData()
    } catch (error) {
      console.error("Error updating payment:", error)
      alert("Error al marcar el gasto como pagado")
    }
  }

  const pendingExpenses = expenses.filter((e) => e.status === "pending")
  const paidExpenses = expenses.filter((e) => e.status === "paid")
  const totalPending = pendingExpenses.reduce((sum, e) => sum + e.amount, 0)
  const totalPaid = paidExpenses.reduce((sum, e) => sum + e.amount, 0)

  const getCategoryLabel = (categoryId: string) => {
    return (
      operationalCategories.find((c) => c.id === categoryId)?.label ||
      categoryId
    )
  }

  const getCoverageStatus = (percentage: number) => {
    if (percentage <= 20) return { label: "Excelente", color: "bg-green-100 text-green-800", icon: "✓" }
    if (percentage <= 50) return { label: "Bueno", color: "bg-blue-100 text-blue-800", icon: "✓" }
    if (percentage <= 80) return { label: "Moderado", color: "bg-yellow-100 text-yellow-800", icon: "⚠" }
    return { label: "Alto", color: "bg-red-100 text-red-800", icon: "✕" }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Gestión de Pagos Operativos</CardTitle>
        </CardHeader>
        <CardContent className="text-center py-8 text-muted-foreground">
          Cargando datos...
        </CardContent>
      </Card>
    )
  }

  const coverageStatus = getCoverageStatus(salesData?.coverage_percentage || 0)

  return (
    <div className="space-y-6">
      {/* Alert for supervisors */}
      {!isAdmin && (
        <Alert className="border-blue-200 bg-blue-50">
          <AlertCircle className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            Gestiona los pagos operativos de tu sucursal: <strong>{accessibleBranches[0]?.name}</strong>. 
            Marca los gastos como pagados a medida que se cubre de las ventas.
          </AlertDescription>
        </Alert>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros y Período
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {isAdmin && (
              <div>
                <Label htmlFor="branch">Sucursal</Label>
                <Select value={selectedBranch} onValueChange={setSelectedBranch}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {accessibleBranches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id}>
                        {branch.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div>
              <Label htmlFor="month">Mes</Label>
              <Input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sales Coverage Overview */}
      {salesData && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Ventas del Mes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">C$ {salesData.total_sales.toLocaleString("es-NI", { maximumFractionDigits: 2 })}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Gastos Operativos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-destructive">C$ {salesData.total_expenses.toLocaleString("es-NI", { maximumFractionDigits: 2 })}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Cobertura
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-3xl font-bold">{salesData.coverage_percentage.toFixed(1)}%</p>
                  <Badge className={`mt-2 ${coverageStatus.color}`}>
                    {coverageStatus.icon} {coverageStatus.label}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Coverage Interpretation */}
      <Card className="border-2 border-blue-200 bg-blue-50/50">
        <CardHeader>
          <CardTitle className="text-base">Interpretación de la Cobertura</CardTitle>
          <CardDescription>Cómo tus ventas cubren los gastos operativos</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex gap-2">
            <span className="font-semibold text-green-700">0-20%:</span>
            <span>Excelente - Los gastos representan una pequeña parte de las ventas</span>
          </div>
          <div className="flex gap-2">
            <span className="font-semibold text-blue-700">20-50%:</span>
            <span>Bueno - Gastos bien controlados en relación a ingresos</span>
          </div>
          <div className="flex gap-2">
            <span className="font-semibold text-yellow-700">50-80%:</span>
            <span>Moderado - Gastos significativos, requiere monitoreo</span>
          </div>
          <div className="flex gap-2">
            <span className="font-semibold text-red-700">80-100%:</span>
            <span>Alto - Gastos muy elevados respecto a ventas</span>
          </div>
        </CardContent>
      </Card>

      {/* Expenses Tabs */}
      <Card>
        <CardHeader>
          <CardTitle>Registro de Pagos Operativos</CardTitle>
          <CardDescription>Seguimiento y cobertura de gastos mensuales</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="pending" className="space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="pending" className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                <span>Pendientes ({pendingExpenses.length})</span>
              </TabsTrigger>
              <TabsTrigger value="paid" className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                <span>Pagados ({paidExpenses.length})</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pending" className="space-y-4">
              {pendingExpenses.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No hay gastos pendientes para este período
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingExpenses.map((expense) => (
                    <div
                      key={expense.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <Badge variant="outline">
                            {getCategoryLabel(expense.category)}
                          </Badge>
                          <h4 className="font-semibold">{expense.description}</h4>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Registrado el{" "}
                          {new Date(expense.month_year).toLocaleDateString("es-NI")}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-lg font-bold text-destructive">
                            C$ {expense.amount.toLocaleString("es-NI", { maximumFractionDigits: 2 })}
                          </p>
                          <p className="text-xs text-muted-foreground">Por cubrir</p>
                        </div>
                        <Dialog open={showPaymentDialog && selectedExpense?.id === expense.id} onOpenChange={(open) => {
                          if (!open) setSelectedExpense(null)
                          setShowPaymentDialog(open)
                        }}>
                          <DialogTrigger asChild>
                            <Button
                              size="sm"
                              onClick={() => handleMarkAsCovered(expense)}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle2 className="h-4 w-4 mr-2" />
                              Cubrir
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Confirmar Cobertura de Gasto</DialogTitle>
                              <DialogDescription>
                                Estás marcando este gasto como cubierto de las ventas del mes
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <Label className="text-sm font-medium">Concepto</Label>
                                <p className="text-base font-semibold mt-1">{expense.description}</p>
                              </div>
                              <div>
                                <Label className="text-sm font-medium">Monto</Label>
                                <p className="text-lg font-bold text-destructive mt-1">
                                  C$ {expense.amount.toLocaleString("es-NI", { maximumFractionDigits: 2 })}
                                </p>
                              </div>
                              <div>
                                <Label htmlFor="note">Nota (opcional)</Label>
                                <Textarea
                                  id="note"
                                  placeholder="Detalle del pago realizado..."
                                  value={paymentNote}
                                  onChange={(e) => setPaymentNote(e.target.value)}
                                  className="mt-1"
                                  rows={3}
                                />
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  onClick={() => {
                                    setShowPaymentDialog(false)
                                    setSelectedExpense(null)
                                  }}
                                >
                                  Cancelar
                                </Button>
                                <Button
                                  onClick={handleConfirmPayment}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  Confirmar Cobertura
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {pendingExpenses.length > 0 && (
                <div className="mt-4 pt-4 border-t">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">Total Pendiente</span>
                    <span className="text-lg font-bold text-destructive">
                      C$ {totalPending.toLocaleString("es-NI", { maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="paid" className="space-y-4">
              {paidExpenses.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No hay gastos pagados en este período
                </div>
              ) : (
                <div className="space-y-3">
                  {paidExpenses.map((expense) => (
                    <div
                      key={expense.id}
                      className="flex items-center justify-between p-4 border rounded-lg bg-green-50/50 hover:bg-green-50 transition"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                          <Badge className="bg-green-600">{getCategoryLabel(expense.category)}</Badge>
                          <h4 className="font-semibold">{expense.description}</h4>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Pagado el{" "}
                          {expense.paid_date
                            ? new Date(expense.paid_date).toLocaleDateString("es-NI")
                            : "Sin fecha"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-green-600">
                          C$ {expense.amount.toLocaleString("es-NI", { maximumFractionDigits: 2 })}
                        </p>
                      </div>
                    </div>
                  ))}

                  {paidExpenses.length > 0 && (
                    <div className="mt-4 pt-4 border-t">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold">Total Cubierto</span>
                        <span className="text-lg font-bold text-green-600">
                          C$ {totalPaid.toLocaleString("es-NI", { maximumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
