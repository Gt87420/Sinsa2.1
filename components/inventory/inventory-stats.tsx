"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, AlertTriangle, TrendingUp, DollarSign } from "lucide-react"
import { createBrowserClient } from "@supabase/ssr"

export function InventoryStats() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStock: 0,
    totalValue: 0,
    uniqueProducts: 0,
  })

  useEffect(() => {
    const fetchStats = async () => {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      )

      const { data: inventoryData } = await supabase.from("inventory").select("quantity, min_stock, products(price)")

      // Calculate stats from inventory
      const totalProducts = inventoryData?.reduce((sum, item) => sum + item.quantity, 0) || 0
      const lowStockCount = inventoryData?.filter((item) => item.quantity <= item.min_stock).length || 0
      const totalValue =
        inventoryData?.reduce((sum, item) => {
          const price = item.products?.price || 0
          return sum + item.quantity * price
        }, 0) || 0
      const uniqueProducts = inventoryData?.length || 0

      setStats({
        totalProducts,
        lowStock: lowStockCount,
        totalValue,
        uniqueProducts,
      })
    }

    fetchStats()
  }, [])

  const statsData = [
    {
      name: "Productos Únicos",
      value: stats.uniqueProducts.toLocaleString(),
      icon: Package,
      color: "text-blue-500",
    },
    {
      name: "Stock Bajo",
      value: stats.lowStock.toString(),
      icon: AlertTriangle,
      color: "text-orange-500",
    },
    {
      name: "Total en Inventario",
      value: stats.totalProducts.toLocaleString(),
      icon: TrendingUp,
      color: "text-green-500",
    },
    {
      name: "Valor Total",
      value: `C$${stats.totalValue.toLocaleString()}`,
      icon: DollarSign,
      color: "text-purple-500",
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
