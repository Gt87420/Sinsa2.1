"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, DollarSign, AlertCircle } from 'lucide-react'
import { createClient } from "@/lib/supabase/client"

interface ExpensesStatsProps {
  branch_id: string
  isAdmin: boolean
}

export function ExpensesStats({ branch_id, isAdmin }: ExpensesStatsProps) {
  const [stats, setStats] = useState({
    totalExpenses: 0,
    operatingExpenses: 0,
    employeePayments: 0,
    monthlyBudget: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const supabase = createClient()
        const now = new Date()
        const year = now.getFullYear()
        const month = String(now.getMonth() + 1).padStart(2, '0')
        const monthStart = `${year}-${month}-01`
        const monthEnd = `${year}-${month}-31`

        let expensesQuery = supabase
          .from("monthly_expenses")
          .select("amount, category")
          .gte("date", monthStart)
          .lte("date", monthEnd)

        if (!isAdmin && branch_id) {
          expensesQuery = expensesQuery.eq("branch_id", branch_id)
        }

        const { data: expenses } = await expensesQuery

        const totalExpenses = expenses?.reduce((sum: number, e: any) => sum + (Number(e.amount) || 0), 0) || 0
        const operatingExpenses = expenses
          ?.filter((e: any) => e.category !== "pago_empleado")
          ?.reduce((sum: number, e: any) => sum + (Number(e.amount) || 0), 0) || 0
        const employeePayments = expenses
          ?.filter((e: any) => e.category === "pago_empleado")
          ?.reduce((sum: number, e: any) => sum + (Number(e.amount) || 0), 0) || 0

        setStats({
          totalExpenses,
          operatingExpenses,
          employeePayments,
          monthlyBudget: 50000,
        })
      } catch (error) {
        console.error("Error fetching stats:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [branch_id, isAdmin])

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <div className="h-4 bg-muted animate-pulse rounded w-3/4"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-muted animate-pulse rounded w-1/2"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-4">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-primary" />
            Total Gastos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">C$ {stats.totalExpenses.toLocaleString("es-NI")}</div>
          <p className="text-xs text-muted-foreground mt-1">Este mes</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <TrendingDown className="h-4 w-4 text-orange-500" />
            Gastos Operativos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">C$ {stats.operatingExpenses.toLocaleString("es-NI")}</div>
          <p className="text-xs text-muted-foreground mt-1">Servicios y suministros</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-blue-500" />
            Pagos Empleados
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">C$ {stats.employeePayments.toLocaleString("es-NI")}</div>
          <p className="text-xs text-muted-foreground mt-1">Nómina del mes</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-red-500" />
            Presupuesto
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {Math.round((stats.totalExpenses / stats.monthlyBudget) * 100)}%
          </div>
          <p className="text-xs text-muted-foreground mt-1">De C$ {stats.monthlyBudget.toLocaleString("es-NI")}</p>
        </CardContent>
      </Card>
    </div>
  )
}
