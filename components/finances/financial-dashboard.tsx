"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react'

interface FinancialData {
  branch_id: string
  branch_name: string
  month_year: string
  total_sales: number
  total_returns: number
  gross_revenue: number
  total_expenses: number
  total_payroll: number
  total_payments: number
  net_earnings: number
}

export function FinancialDashboard({ financialData }: { financialData: FinancialData[] }) {
  const [selectedMonth, setSelectedMonth] = useState<string>(
    financialData.length > 0 ? financialData[0].month_year : "",
  )

  const currentMonthData = financialData.filter((d) => d.month_year === selectedMonth)

  // Cálculos totales
  const totalCompanySales = currentMonthData.reduce((sum, d) => sum + d.total_sales, 0)
  const totalCompanyReturns = currentMonthData.reduce((sum, d) => sum + d.total_returns, 0)
  const totalCompanyExpenses = currentMonthData.reduce((sum, d) => sum + d.total_expenses, 0)
  const totalCompanyPayroll = currentMonthData.reduce((sum, d) => sum + d.total_payroll, 0)
  const totalCompanyPayments = currentMonthData.reduce((sum, d) => sum + (d.total_payments || 0), 0)
  const totalCompanyNetEarnings = currentMonthData.reduce((sum, d) => sum + d.net_earnings, 0)

  // Datos para gráficos
  const branchComparison = currentMonthData.map((d) => ({
    branch: d.branch_name,
    sales: d.total_sales,
    expenses: d.total_expenses,
    payroll: d.total_payroll,
    payments: d.total_payments || 0,
    netEarnings: d.net_earnings,
  }))

  const earningsBreakdown = [
    { name: "Ingresos Brutos", value: totalCompanySales, color: "#22c55e" },
    { name: "Devoluciones", value: totalCompanyReturns, color: "#ef4444" },
    { name: "Gastos Operativos", value: totalCompanyExpenses, color: "#f59e0b" },
    { name: "Nómina", value: totalCompanyPayroll, color: "#3b82f6" },
    { name: "Otros Pagos", value: totalCompanyPayments, color: "#ec4899" },
  ]

  const profitMargin = totalCompanySales > 0 ? ((totalCompanyNetEarnings / totalCompanySales) * 100).toFixed(2) : 0
  const expenseRatio = totalCompanySales > 0 ? ((totalCompanyExpenses / totalCompanySales) * 100).toFixed(2) : 0
  const payrollRatio = totalCompanySales > 0 ? ((totalCompanyPayroll / totalCompanySales) * 100).toFixed(2) : 0
  const paymentsRatio = totalCompanySales > 0 ? ((totalCompanyPayments / totalCompanySales) * 100).toFixed(2) : 0

  const months = [...new Set(financialData.map((d) => d.month_year))].sort().reverse()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-3xl font-bold">Análisis Financiero</h2>
          <p className="text-muted-foreground">Resumen de ingresos, gastos y ganancias por sucursal</p>
        </div>
        <div>
          <label className="text-sm font-medium mb-2 block">Período</label>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-4 py-2 rounded-lg border bg-background"
          >
            {months.map((month) => (
              <option key={month} value={month}>
                {new Date(month + "-01").toLocaleDateString("es-NI", { year: "numeric", month: "long" })}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card className="border-l-4 border-l-green-500">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground mb-2">Ingresos Brutos</p>
            <p className="text-3xl font-bold text-green-600">C$ {totalCompanySales.toFixed(2)}</p>
            <div className="flex items-center gap-1 mt-2 text-green-600 text-xs font-semibold">
              <TrendingUp className="h-3 w-3" />
              <span>+5.2%</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground mb-2">Devoluciones</p>
            <p className="text-3xl font-bold text-red-600">C$ {totalCompanyReturns.toFixed(2)}</p>
            <div className="flex items-center gap-1 mt-2 text-red-600 text-xs font-semibold">
              <TrendingDown className="h-3 w-3" />
              <span>-2.1%</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground mb-2">Gastos Operativos</p>
            <p className="text-3xl font-bold text-amber-600">C$ {totalCompanyExpenses.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground mt-2">{expenseRatio}% de ingresos</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground mb-2">Nómina Total</p>
            <p className="text-3xl font-bold text-blue-600">C$ {totalCompanyPayroll.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground mt-2">{payrollRatio}% de ingresos</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-pink-500">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground mb-2">Otros Pagos</p>
            <p className="text-3xl font-bold text-pink-600">C$ {totalCompanyPayments.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground mt-2">{paymentsRatio}% de ingresos</p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Comparación por sucursal */}
        <Card>
          <CardHeader>
            <CardTitle>Comparación por Sucursal</CardTitle>
            <CardDescription>Ingresos netos por sucursal</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={branchComparison}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="branch" />
                <YAxis />
                <Tooltip
                  formatter={(value) => `C$ ${Number(value).toFixed(2)}`}
                  contentStyle={{ backgroundColor: "rgba(0,0,0,0.8)", border: "1px solid #ccc" }}
                />
                <Legend />
                <Bar dataKey="sales" name="Ventas" fill="#22c55e" />
                <Bar dataKey="expenses" name="Gastos" fill="#f59e0b" />
                <Bar dataKey="payroll" name="Nómina" fill="#3b82f6" />
                <Bar dataKey="payments" name="Otros Pagos" fill="#ec4899" />
                <Bar dataKey="netEarnings" name="Ganancias" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Desglose de ganancias */}
        <Card>
          <CardHeader>
            <CardTitle>Desglose de Egresos</CardTitle>
            <CardDescription>Proporción de costos vs ingresos</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={earningsBreakdown}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: C$ ${entry.value.toFixed(0)}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {earningsBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `C$ ${Number(value).toFixed(2)}`} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Tabla detallada por sucursal */}
      <Card>
        <CardHeader>
          <CardTitle>Detalles por Sucursal</CardTitle>
          <CardDescription>Estado financiero completo de cada sucursal</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/50">
                <tr>
                  <th className="text-left py-3 px-4 font-semibold">Sucursal</th>
                  <th className="text-right py-3 px-4 font-semibold">Ventas</th>
                  <th className="text-right py-3 px-4 font-semibold">Devoluciones</th>
                  <th className="text-right py-3 px-4 font-semibold">Gastos</th>
                  <th className="text-right py-3 px-4 font-semibold">Nómina</th>
                  <th className="text-right py-3 px-4 font-semibold">Otros Pagos</th>
                  <th className="text-right py-3 px-4 font-semibold">Ganancias</th>
                  <th className="text-right py-3 px-4 font-semibold">Margen %</th>
                </tr>
              </thead>
              <tbody>
                {currentMonthData.map((data) => {
                  const margin = data.total_sales > 0 ? ((data.net_earnings / data.total_sales) * 100).toFixed(2) : 0
                  const isPositive = data.net_earnings >= 0

                  return (
                    <tr key={data.branch_id} className="border-b hover:bg-muted/50 transition">
                      <td className="py-3 px-4 font-medium">{data.branch_name}</td>
                      <td className="text-right py-3 px-4">C$ {data.total_sales.toFixed(2)}</td>
                      <td className="text-right py-3 px-4 text-red-600">-C$ {data.total_returns.toFixed(2)}</td>
                      <td className="text-right py-3 px-4 text-amber-600">-C$ {data.total_expenses.toFixed(2)}</td>
                      <td className="text-right py-3 px-4 text-blue-600">-C$ {data.total_payroll.toFixed(2)}</td>
                      <td className="text-right py-3 px-4 text-pink-600">-C$ {(data.total_payments || 0).toFixed(2)}</td>
                      <td className="text-right py-3 px-4">
                        <span className={isPositive ? "text-green-600 font-semibold" : "text-red-600 font-semibold"}>
                          C$ {data.net_earnings.toFixed(2)}
                        </span>
                      </td>
                      <td className="text-right py-3 px-4">
                        <Badge variant={isPositive ? "default" : "destructive"}>{margin}%</Badge>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Resumen total */}
      <Card className="bg-gradient-to-br from-primary/10 to-secondary/10 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Resumen Consolidado del Mes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Total Ventas:</span>
                <span className="font-semibold text-lg">C$ {totalCompanySales.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">(-) Devoluciones:</span>
                <span className="font-semibold text-lg text-red-600">-C$ {totalCompanyReturns.toFixed(2)}</span>
              </div>
              <div className="border-t pt-3 flex justify-between items-center">
                <span className="text-muted-foreground font-semibold">Ingreso Bruto:</span>
                <span className="font-bold text-lg">C$ {(totalCompanySales - totalCompanyReturns).toFixed(2)}</span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">(-) Gastos Operativos:</span>
                <span className="font-semibold text-lg text-amber-600">-C$ {totalCompanyExpenses.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">(-) Nómina:</span>
                <span className="font-semibold text-lg text-blue-600">-C$ {totalCompanyPayroll.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">(-) Otros Pagos:</span>
                <span className="font-semibold text-lg text-pink-600">-C$ {totalCompanyPayments.toFixed(2)}</span>
              </div>
              <div className="border-t pt-3 flex justify-between items-center bg-primary/5 px-3 py-2 rounded">
                <span className="font-bold">Ganancias Netas:</span>
                <span
                  className={`font-bold text-xl ${totalCompanyNetEarnings >= 0 ? "text-green-600" : "text-red-600"}`}
                >
                  C$ {totalCompanyNetEarnings.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
