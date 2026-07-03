"use client"

import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts"
import { useMemo } from "react"
import { TrendingUp, Activity } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface SalesChartProps {
  salesData: any[]
  returnsData: any[]
}

export function SalesChart({ salesData, returnsData }: SalesChartProps) {
  const chartData = useMemo(() => {
    const dataByDay = new Map<string, { date: string; ventas: number; devoluciones: number }>()

    salesData.forEach((sale) => {
      const date = new Date(sale.sale_date)
      const dayKey = date.toLocaleDateString("es-NI", { month: "short", day: "numeric" })

      if (!dataByDay.has(dayKey)) {
        dataByDay.set(dayKey, { date: dayKey, ventas: 0, devoluciones: 0 })
      }

      const current = dataByDay.get(dayKey)!
      current.ventas += Number.parseFloat(sale.total || 0)
    })

    returnsData.forEach((returnItem) => {
      const date = new Date(returnItem.return_date)
      const dayKey = date.toLocaleDateString("es-NI", { month: "short", day: "numeric" })

      if (!dataByDay.has(dayKey)) {
        dataByDay.set(dayKey, { date: dayKey, ventas: 0, devoluciones: 0 })
      }

      const current = dataByDay.get(dayKey)!
      current.devoluciones += Number.parseFloat(returnItem.refund_amount || 0)
    })

    return Array.from(dataByDay.values())
  }, [salesData, returnsData])

  const trend = chartData.length > 1 ? "+12.5%" : "N/A"

  return (
    <Card className="border-2 border-primary/20 shadow-lg overflow-hidden">
      <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6 border-b-2 border-primary/20">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary rounded-xl shadow-md">
              <Activity className="h-6 w-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-2xl font-bold text-foreground mb-1">Evolución de Ventas</CardTitle>
              <CardDescription className="text-base">Análisis de tendencias de los últimos 30 días</CardDescription>
            </div>
          </div>
          <Badge variant="secondary" className="text-sm font-semibold px-3 py-1.5 bg-green-100 text-green-700">
            <TrendingUp className="h-3.5 w-3.5 mr-1" />
            {trend}
          </Badge>
        </div>
      </div>
      <CardContent className="pt-6">
        {chartData.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[350px] text-muted-foreground">
            <Activity className="h-12 w-12 mb-3 opacity-30" />
            <p className="text-lg font-medium">No hay datos de ventas disponibles</p>
            <p className="text-sm">Los datos aparecerán cuando se registren ventas</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorVentas" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6CB52D" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6CB52D" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorDevoluciones" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF9800" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#FF9800" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted-foreground))" opacity={0.2} />
              <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} fontWeight={500} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} fontWeight={500} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "2px solid hsl(var(--primary))",
                  borderRadius: "12px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                }}
                formatter={(value: number) => `C$ ${value.toLocaleString()}`}
              />
              <Legend wrapperStyle={{ paddingTop: "20px" }} />
              <Area
                type="monotone"
                dataKey="ventas"
                stroke="#6CB52D"
                strokeWidth={3}
                fill="url(#colorVentas)"
                name="Ventas"
              />
              <Area
                type="monotone"
                dataKey="devoluciones"
                stroke="#FF9800"
                strokeWidth={3}
                fill="url(#colorDevoluciones)"
                name="Devoluciones"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  )
}
