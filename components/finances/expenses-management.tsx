"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, Plus, Trash2, DollarSign, Filter } from 'lucide-react'
import { useUserRole } from "@/hooks/use-user-role"

interface Expense {
  id: string
  branch_id: string
  expense_type_id: string
  month_year: string
  amount: number
  description: string
  receipt_number?: string
  status: string
  created_at: string
  branches?: { name: string }
  expense_types?: { name: string; category: string }
}

interface ExpenseType {
  id: string
  name: string
  category: string
}

export function ExpensesManagement({ branches, expenseTypes }: { branches: any[]; expenseTypes: ExpenseType[] }) {
  const { profile } = useUserRole()
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedBranch, setSelectedBranch] = useState<string>(
    profile?.role === "Supervisor" && profile?.branch_id ? profile.branch_id : branches[0]?.id || "",
  )
  const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString().split("T")[0])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    expense_type_id: "",
    amount: "",
    description: "",
    receipt_number: "",
  })

  const accessibleBranches = profile?.role === "Supervisor" && profile?.branch_id ? branches.filter((b) => b.id === profile.branch_id) : branches

  useEffect(() => {
    fetchExpenses()
  }, [selectedBranch, selectedMonth])

  const fetchExpenses = async () => {
    setLoading(true)
    const response = await fetch(
      `/api/expenses?branch_id=${selectedBranch}&month_year=${selectedMonth.substring(0, 7)}`,
    )
    const data = await response.json()
    setExpenses(data)
    setLoading(false)
  }

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault()

    const response = await fetch("/api/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        branch_id: selectedBranch,
        expense_type_id: formData.expense_type_id,
        month_year: selectedMonth.substring(0, 7),
        amount: Number.parseFloat(formData.amount),
        description: formData.description,
        receipt_number: formData.receipt_number,
        status: "registered",
      }),
    })

    if (response.ok) {
      setFormData({ expense_type_id: "", amount: "", description: "", receipt_number: "" })
      setShowForm(false)
      await fetchExpenses()
    }
  }

  const handleDeleteExpense = async (id: string) => {
    if (!confirm("¿Seguro que deseas eliminar este gasto?")) return

    const response = await fetch(`/api/expenses/${id}`, { method: "DELETE" })
    if (response.ok) {
      await fetchExpenses()
    }
  }

  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0)
  const categories = expenseTypes.reduce(
    (acc, type) => {
      acc[type.category] =
        (acc[type.category] || 0) +
        expenses
          .filter((exp) => exp.expense_types?.category === type.category)
          .reduce((sum, exp) => sum + exp.amount, 0)
      return acc
    },
    {} as Record<string, number>,
  )

  return (
    <div className="space-y-6">
      {profile?.role === "Supervisor" && (
        <Alert className="border-blue-200 bg-blue-50">
          <AlertCircle className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            Solo puedes gestionar gastos de tu sucursal: <strong>{accessibleBranches[0]?.name}</strong>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Gasto Total del Mes</p>
                <p className="text-3xl font-bold text-destructive">C$ {totalExpenses.toFixed(2)}</p>
              </div>
              <DollarSign className="h-10 w-10 text-destructive/20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground mb-2">Por Categoría</p>
              <div className="space-y-1 text-sm">
                {Object.entries(categories).map(([cat, amount]) => (
                  <div key={cat} className="flex justify-between">
                    <span className="capitalize text-muted-foreground">{cat}</span>
                    <span className="font-semibold">C$ {(amount as number).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {profile?.role !== "Supervisor" && (
              <div>
                <label className="text-sm font-medium mb-2 block">Sucursal</label>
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
              <label className="text-sm font-medium mb-2 block">Mes</label>
              <Input
                type="month"
                value={selectedMonth.substring(0, 7)}
                onChange={(e) => setSelectedMonth(e.target.value + "-01")}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Registro de Gastos</CardTitle>
            <CardDescription>Gestión de gastos operativos por sucursal</CardDescription>
          </div>
          <Button onClick={() => setShowForm(!showForm)} className="gap-2">
            <Plus className="h-4 w-4" />
            Nuevo Gasto
          </Button>
        </CardHeader>

        {showForm && (
          <CardContent className="border-t pt-6">
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium mb-2 block">Tipo de Gasto</label>
                  <Select
                    value={formData.expense_type_id}
                    onValueChange={(v) => setFormData({ ...formData, expense_type_id: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      {expenseTypes.map((type) => (
                        <SelectItem key={type.id} value={type.id}>
                          {type.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Monto (C$)</label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Descripción</label>
                <Input
                  placeholder="Detalles del gasto"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Número de Recibo (Opcional)</label>
                <Input
                  placeholder="Ej: REC-2024-001"
                  value={formData.receipt_number}
                  onChange={(e) => setFormData({ ...formData, receipt_number: e.target.value })}
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit">Registrar Gasto</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        )}

        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Cargando gastos...</div>
          ) : expenses.length === 0 ? (
            <div className="text-center py-8">
              <AlertCircle className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground">No hay gastos registrados para este período</p>
            </div>
          ) : (
            <div className="space-y-3">
              {expenses.map((expense) => (
                <div
                  key={expense.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h4 className="font-semibold">{expense.expense_types?.name}</h4>
                      <Badge variant="outline" className="capitalize">
                        {expense.expense_types?.category}
                      </Badge>
                      <Badge>{expense.status === "registered" ? "Registrado" : "Pagado"}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{expense.description}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-lg font-bold text-destructive">C$ {expense.amount.toFixed(2)}</p>
                      {expense.receipt_number && (
                        <p className="text-xs text-muted-foreground">Rec: {expense.receipt_number}</p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteExpense(expense.id)}
                      className="text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
