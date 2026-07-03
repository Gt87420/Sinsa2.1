import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, DollarSign, ShoppingBag, Package, Users } from "lucide-react"

interface DashboardOverviewProps {
  todaySales: any[]
  yesterdaySales: any[]
  products: any[]
  users: any[]
}

export function DashboardOverview({ todaySales, yesterdaySales, products, users }: DashboardOverviewProps) {
  const totalSalesToday = todaySales.reduce((sum, sale) => sum + Number.parseFloat(sale.total || 0), 0)
  const totalSalesYesterday = yesterdaySales.reduce((sum, sale) => sum + Number.parseFloat(sale.total || 0), 0)

  const salesChange =
    totalSalesYesterday > 0 ? (((totalSalesToday - totalSalesYesterday) / totalSalesYesterday) * 100).toFixed(1) : "0.0"

  const transactionCount = todaySales.length
  const transactionYesterday = yesterdaySales.length
  const transactionChange =
    transactionYesterday > 0
      ? (((transactionCount - transactionYesterday) / transactionYesterday) * 100).toFixed(1)
      : "0.0"

  const productCount = products.length
  const userCount = users.length

  const stats = [
    {
      name: "Ventas Totales",
      value: `C$ ${totalSalesToday.toLocaleString("es-NI", { minimumFractionDigits: 2 })}`,
      change: `${Number.parseFloat(salesChange) >= 0 ? "+" : ""}${salesChange}%`,
      trend: Number.parseFloat(salesChange) >= 0 ? ("up" as const) : ("down" as const),
      icon: DollarSign,
      description: "vs. ayer",
      gradient: "gradient-green",
    },
    {
      name: "Transacciones",
      value: transactionCount.toString(),
      change: `${Number.parseFloat(transactionChange) >= 0 ? "+" : ""}${transactionChange}%`,
      trend: Number.parseFloat(transactionChange) >= 0 ? ("up" as const) : ("down" as const),
      icon: ShoppingBag,
      description: "vs. ayer",
      gradient: "gradient-orange",
    },
    {
      name: "Productos",
      value: productCount.toString(),
      change: "Total en sistema",
      trend: "up" as const,
      icon: Package,
      description: "Registrados",
      gradient: "gradient-green",
    },
    {
      name: "Usuarios",
      value: userCount.toString(),
      change: "Total activos",
      trend: "up" as const,
      icon: Users,
      description: "Activos",
      gradient: "gradient-orange",
    },
  ]

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.name} className={`modern-card overflow-hidden ${stat.gradient}`}>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">{stat.name}</CardTitle>
            <div className="rounded-xl bg-white/80 p-2.5 shadow-soft">
              <stat.icon className="h-5 w-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1">
              <div className="text-3xl font-bold tracking-tight text-foreground">{stat.value}</div>
              <p className="text-xs font-medium text-muted-foreground">{stat.description}</p>
            </div>
            <div className="flex items-center gap-2 pt-1">
              {stat.trend === "up" ? (
                <div className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  <TrendingUp className="h-3.5 w-3.5" />
                  <span>{stat.change}</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
                  <TrendingDown className="h-3.5 w-3.5" />
                  <span>{stat.change}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
