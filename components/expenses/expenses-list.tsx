"use client"

import { useState, useEffect } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/client"
import { Edit, Trash2, Eye } from 'lucide-react'
import { ExpenseDetailsDialog } from "./expense-details-dialog"
import { EditExpenseDialog } from "./edit-expense-dialog"

interface ExpensesListProps {
  branch_id: string
  isAdmin: boolean
}

interface Expense {
  id: string
  date: string
  description: string
  category: string
  amount: number
  payment_method: string
  status: string
  created_by: string
}

export function ExpensesList({ branch_id, isAdmin }: ExpensesListProps) {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)

  useEffect(() => {
    fetchExpenses()
  }, [branch_id, isAdmin])

  const fetchExpenses = async () => {
    try {
      const supabase = createClient()
      const now = new Date()
      const year = now.getFullYear()
      const month = String(now.getMonth() + 1).padStart(2, '0')
      const monthStart = `${year}-${month}-01`
      const monthEnd = `${year}-${month}-31`

      let query = supabase
        .from("monthly_expenses")
        .select("*")
        .neq("category", "pago_empleado")
        .gte("date", monthStart)
        .lte("date", monthEnd)
        .order("date", { ascending: false })

      if (!isAdmin && branch_id) {
        query = query.eq("branch_id", branch_id)
      }

      const { data, error } = await query
      if (error) throw error
      setExpenses(data || [])
    } catch (error) {
      console.error("Error fetching expenses:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de que deseas eliminar este gasto?")) return

    try {
      const supabase = createClient()
      const { error } = await supabase.from("monthly_expenses").delete().eq("id", id)

      if (error) throw error
      setExpenses(expenses.filter((e) => e.id !== id))
    } catch (error) {
      console.error("Error deleting expense:", error)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Gastos Registrados</CardTitle>
          <CardDescription>Cargando gastos...</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Gastos Registrados</CardTitle>
          <CardDescription>Listado de todos los gastos operativos del mes</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Fecha</TableHead>
                  <TableHead>Descripción</TableHead>
                  <TableHead>Categoría</TableHead>
                  <TableHead>Monto</TableHead>
                  <TableHead>Método de Pago</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expenses.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No hay gastos registrados para este mes
                    </TableCell>
                  </TableRow>
                ) : (
                  expenses.map((expense) => (
                    <TableRow key={expense.id} className="hover:bg-muted/50 transition-colors">
                      <TableCell className="font-medium">
                        {new Date(expense.date).toLocaleDateString("es-NI")}
                      </TableCell>
                      <TableCell>{expense.description}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {expense.category}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-semibold">C$ {Number(expense.amount).toLocaleString("es-NI")}</TableCell>
                      <TableCell className="text-sm">{expense.payment_method}</TableCell>
                      <TableCell>
                        <Badge variant={expense.status === "completed" ? "default" : "secondary"}>
                          {expense.status === "completed" ? "Completado" : "Pendiente"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedExpense(expense)}
                            title="Ver detalles"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingExpense(expense)}
                            title="Editar"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleDelete(expense.id)}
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

      {selectedExpense && (
        <ExpenseDetailsDialog expense={selectedExpense} onClose={() => setSelectedExpense(null)} />
      )}

      {editingExpense && (
        <EditExpenseDialog expense={editingExpense} onClose={() => setEditingExpense(null)} onSave={fetchExpenses} />
      )}
    </>
  )
}
