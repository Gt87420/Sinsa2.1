"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Calendar, Download, Package } from 'lucide-react'
import { createBrowserClient } from "@supabase/ssr"
import { useUserProfile } from "@/hooks/use-user-profile"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

interface DailyReport {
  date: string
  totalSales: number
  totalTransactions: number
  totalProducts: number
  avgTransaction: number
  products: Array<{
    name: string
    quantity: number
    revenue: number
  }>
}

interface MonthlyReport {
  month: string
  totalSales: number
  totalTransactions: number
  avgDaily: number
  products: Array<{
    name: string
    quantity: number
    revenue: number
  }>
}

export function DailyMonthlyReports() {
  const [dailyReports, setDailyReports] = useState<DailyReport[]>([])
  const [monthlyReports, setMonthlyReports] = useState<MonthlyReport[]>([])
  const [loading, setLoading] = useState(true)
  const { profile, isHeadquarters } = useUserProfile()

  useEffect(() => {
    if (!profile) return
    fetchReports()
  }, [profile, isHeadquarters])

  const fetchReports = async () => {
    setLoading(true)
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )

    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    let query = supabase
      .from("sales")
      .select(`
        sale_date, 
        total, 
        sale_items(
          quantity,
          subtotal,
          products(name)
        )
      `)
      .gte("sale_date", thirtyDaysAgo.toISOString())

    if (!isHeadquarters && profile?.branch_id) {
      query = query.eq("branch_id", profile.branch_id)
    }

    const { data: salesData } = await query

    const dailyMap = new Map<
      string,
      {
        sales: number
        transactions: number
        products: number
        productsList: Map<string, { qty: number; rev: number }>
      }
    >()

    salesData?.forEach((sale) => {
      const date = new Date(sale.sale_date).toISOString().split("T")[0]
      if (!dailyMap.has(date)) {
        dailyMap.set(date, { sales: 0, transactions: 0, products: 0, productsList: new Map() })
      }
      const current = dailyMap.get(date)!
      current.sales += Number.parseFloat(sale.total || "0")
      current.transactions += 1

      sale.sale_items?.forEach((item: any) => {
        const qty = parseInt(item.quantity || "0", 10)
        const rev = Number.parseFloat(item.subtotal || "0")
        
        current.products += qty
        const productName = item.products?.name || "Producto Desconocido"
        
        if (current.productsList.has(productName)) {
          const existing = current.productsList.get(productName)!
          existing.qty += qty
          existing.rev += rev
        } else {
          current.productsList.set(productName, { qty, rev })
        }
      })
    })

    const daily = Array.from(dailyMap.entries())
      .map(([date, data]) => ({
        date,
        totalSales: data.sales || 0,
        totalTransactions: data.transactions || 0,
        totalProducts: data.products || 0,
        avgTransaction: data.transactions > 0 ? data.sales / data.transactions : 0,
        products: Array.from(data.productsList.entries())
          .map(([name, { qty, rev }]) => ({ name, quantity: qty, revenue: rev }))
          .sort((a, b) => b.quantity - a.quantity),
      }))
      .sort((a, b) => a.date.localeCompare(b.date))

    setDailyReports(daily)

    const monthlyMap = new Map<
      string,
      {
        sales: number
        transactions: number
        days: Set<string>
        productsList: Map<string, { qty: number; rev: number }>
      }
    >()
    
    daily.forEach((d) => {
      const month = d.date.substring(0, 7)
      if (!monthlyMap.has(month)) {
        monthlyMap.set(month, { sales: 0, transactions: 0, days: new Set(), productsList: new Map() })
      }
      const current = monthlyMap.get(month)!
      current.sales += d.totalSales
      current.transactions += d.totalTransactions
      current.days.add(d.date)

      d.products.forEach((p) => {
        if (current.productsList.has(p.name)) {
          const existing = current.productsList.get(p.name)!
          existing.qty += p.quantity
          existing.rev += p.revenue
        } else {
          current.productsList.set(p.name, { qty: p.quantity, rev: p.revenue })
        }
      })
    })

    const monthly = Array.from(monthlyMap.entries())
      .map(([month, data]) => ({
        month,
        totalSales: data.sales || 0,
        totalTransactions: data.transactions || 0,
        avgDaily: data.days.size > 0 ? data.sales / data.days.size : 0,
        products: Array.from(data.productsList.entries())
          .map(([name, { qty, rev }]) => ({ name, quantity: qty, revenue: rev }))
          .sort((a, b) => b.quantity - a.quantity)
          .slice(0, 5),
      }))
      .sort((a, b) => a.month.localeCompare(b.month))

    setMonthlyReports(monthly)
    setLoading(false)
  }

  const handleExportDailyReport = () => {
    if (dailyReports.length === 0) {
      alert("No hay reportes diarios para exportar")
      return
    }

    const headers = [
      "Fecha",
      "Total Ventas",
      "Transacciones",
      "Productos Vendidos",
      "Promedio por Transacción",
      "Productos Detalle",
    ]
    const rows = dailyReports.map((r) => {
      const productsDetail = r.products.map((p) => `${p.name}: ${p.quantity}`).join("; ")
      return [
        r.date,
        (r.totalSales || 0).toFixed(2),
        r.totalTransactions || 0,
        r.totalProducts || 0,
        (r.avgTransaction || 0).toFixed(2),
        productsDetail,
      ]
    })

    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `reporte-diario-${new Date().toISOString().split("T")[0]}.csv`)
    link.click()
  }

  const handleExportMonthlyReport = () => {
    if (monthlyReports.length === 0) {
      alert("No hay reportes mensuales para exportar")
      return
    }

    const headers = ["Mes", "Total Ventas", "Transacciones", "Promedio Diario", "Productos Top 5"]
    const rows = monthlyReports.map((r) => {
      const productsDetail = r.products.map((p) => `${p.name}: ${p.qty}`).join("; ")
      return [
        r.month,
        (r.totalSales || 0).toFixed(2),
        r.totalTransactions || 0,
        (r.avgDaily || 0).toFixed(2),
        productsDetail,
      ]
    })

    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `reporte-mensual-${new Date().toISOString().split("T")[0]}.csv`)
    link.click()
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="text-center py-12 text-muted-foreground">Cargando reportes...</CardContent>
      </Card>
    )
  }

  return (
    <Tabs defaultValue="daily" className="space-y-6">
      <TabsList className="grid w-full max-w-md grid-cols-2">
        <TabsTrigger value="daily" className="flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          Diarios
        </TabsTrigger>
        <TabsTrigger value="monthly" className="flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          Mensuales
        </TabsTrigger>
      </TabsList>

      <TabsContent value="daily" className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-xl font-semibold">Resumen de Ventas Diarias</h3>
            <p className="text-sm text-muted-foreground">Últimos 30 días</p>
          </div>
          <Button onClick={handleExportDailyReport} className="bg-primary hover:bg-primary/90">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>

        <Card>
          <CardContent className="pt-6">
            {dailyReports.length > 0 && (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dailyReports}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} angle={-45} textAnchor="end" height={80} />
                  <YAxis />
                  <Tooltip
                    formatter={(value) => {
                      const num = Number(value)
                      return Number.isNaN(num) ? "C$ 0.00" : `C$ ${num.toFixed(2)}`
                    }}
                  />
                  <Bar dataKey="totalSales" fill="#6CB52D" name="Total Ventas" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Detalle de Ventas Diarias</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dailyReports.map((report) => (
                <div key={report.date} className="border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-base">
                        {new Date(report.date).toLocaleDateString("es-NI", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {report.totalTransactions} transacción{report.totalTransactions !== 1 ? "es" : ""} •{" "}
                        {report.totalProducts} productos
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary">C$ {(report.totalSales || 0).toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground">
                        Prom: C$ {(report.avgTransaction || 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                  {report.products.length > 0 && (
                    <div className="border-t pt-3">
                      <p className="text-sm font-semibold mb-2 flex items-center gap-1">
                        <Package className="h-4 w-4" />
                        Productos vendidos:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {report.products
                          .sort((a, b) => b.quantity - a.quantity)
                          .map((p, i) => (
                            <Badge key={i} variant="secondary" className="text-xs">
                              {p.name} ({p.quantity})
                            </Badge>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="monthly" className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-xl font-semibold">Resumen de Ventas Mensuales</h3>
            <p className="text-sm text-muted-foreground">Histórico disponible</p>
          </div>
          <Button onClick={handleExportMonthlyReport} className="bg-primary hover:bg-primary/90">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>

        <Card>
          <CardContent className="pt-6">
            {monthlyReports.length > 0 && (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyReports}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip
                    formatter={(value) => {
                      const num = Number(value)
                      return Number.isNaN(num) ? "C$ 0.00" : `C$ ${num.toFixed(2)}`
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="totalSales" stroke="#6CB52D" name="Total Ventas" strokeWidth={2} />
                  <Line type="monotone" dataKey="avgDaily" stroke="#FF9800" name="Promedio Diario" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Detalle de Ventas Mensuales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {monthlyReports.map((report) => (
                <div key={report.month} className="border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-base">
                        {new Date(report.month + "-01").toLocaleDateString("es-NI", {
                          year: "numeric",
                          month: "long",
                        })}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {report.totalTransactions} transacciones totales
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary">C$ {(report.totalSales || 0).toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground">
                        Prom Diario: C$ {(report.avgDaily || 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                  {report.products.length > 0 && (
                    <div className="border-t pt-3">
                      <p className="text-sm font-semibold mb-2 flex items-center gap-1">
                        <Package className="h-4 w-4" />
                        Top 5 Productos:
                      </p>
                      <Table>
                        <TableHeader>
                          <TableRow className="text-xs">
                            <TableHead>Producto</TableHead>
                            <TableHead className="text-right">Cantidad</TableHead>
                            <TableHead className="text-right">Ingreso</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {report.products.map((p, i) => (
                            <TableRow key={i} className="text-xs">
                              <TableCell>{p.name}</TableCell>
                              <TableCell className="text-right">{p.quantity || 0}</TableCell>
                              <TableCell className="text-right font-semibold">
                                C$ {(p.revenue || 0).toFixed(2)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}
