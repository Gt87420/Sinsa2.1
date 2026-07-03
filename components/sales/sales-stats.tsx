"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign, ShoppingCart, TrendingUp, Users } from 'lucide-react'
import { createBrowserClient } from "@supabase/ssr"

export function SalesStats() {
  const [stats, setStats] = useState({
    totalSales: 0,
    totalRevenue: 0,
    averageTicket: 0,
    totalCustomers: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      )

      const today = new Date()
      today.setHours(0, 0, 0, 0)

      const { data: sales } = await supabase
        .from("sales")
        .select("total, customer_name")
        .eq("payment_status", "paid")
        .gte("sale_date", today.toISOString())

      const totalSales = sales?.length || 0
      const totalRevenue = sales?.reduce((sum, sale) => sum + sale.total, 0) || 0
      const averageTicket = totalSales > 0 ? totalRevenue / totalSales : 0
      const uniqueCustomers = new Set(sales?.map((s) => s.customer_name)).size

      setStats({
        totalSales,
        totalRevenue,
        averageTicket,
        totalCustomers: uniqueCustomers,
      })
      setLoading(false)
    }

    fetchStats()
  }, [])

  const statsData = [
    {
      name: "Ventas Hoy",
      value: loading ? "..." : stats.totalSales.toString(),
      icon: ShoppingCart,
      color: "text-blue-500",
    },
    {
      name: "Ingresos Hoy",
      value: loading ? "..." : `C$ ${stats.totalRevenue.toFixed(2)}`,
      icon: DollarSign,
      color: "text-green-500",
    },
    {
      name: "Ticket Promedio",
      value: loading ? "..." : `C$ ${stats.averageTicket.toFixed(2)}`,
      icon: TrendingUp,
      color: "text-purple-500",
    },
    {
      name: "Clientes Hoy",
      value: loading ? "..." : stats.totalCustomers.toString(),
      icon: Users,
      color: "text-orange-500",
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {statsData.map((stat) => (
        <Card key={stat.name}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{stat.name}</CardTitle>
            <stat.icon className={`h-4 w-4 ${stat.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
