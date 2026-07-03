"use client"

import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts"
import { useMemo } from "react"
import { Building2, Award } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface BranchComparisonProps {
  branchSales: any[]
}

export function BranchComparison({ branchSales }: BranchComparisonProps) {
  const chartData = useMemo(() => {
    const salesByBranch = new Map<string, { branch: string; ventas: number }>()

    branchSales.forEach((sale) => {
      const branchName = sale.branches?.name || "Sin Sucursal"

      if (!salesByBranch.has(branchName)) {
        salesByBranch.set(branchName, { branch: branchName, ventas: 0 })
      }

      const current = salesByBranch.get(branchName)!
      current.ventas += Number.parseFloat(sale.total || 0)
    })

    return Array.from(salesByBranch.values()).sort((a, b) => b.ventas - a.ventas)
  }, [branchSales])

  const COLORS = [
    "#6CB52D", // Verde SINSA
    "#FF9800", // Naranja SINSA
    "#3B82F6", // Azul brillante
    "#EF4444", // Rojo brillante
    "#8B5CF6", // Morado brillante
    "#10B981", // Verde esmeralda
    "#F59E0B", // Ámbar
  ]

  return (
    <Card className="border-2 border-accent/20 shadow-lg overflow-hidden">
      <div className="bg-gradient-to-r from-accent/10 via-accent/5 to-transparent p-6 border-b-2 border-accent/20">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-accent rounded-xl shadow-md">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-2xl font-bold text-foreground mb-1">Rendimiento por Sucursal</CardTitle>
              <CardDescription className="text-base">Comparativa de ventas del día de hoy</CardDescription>
            </div>
          </div>
          {chartData.length > 0 && (
            <Badge variant="secondary" className="text-sm font-semibold px-3 py-1.5 bg-yellow-100 text-yellow-700">
              <Award className="h-3.5 w-3.5 mr-1" />
              Top: {chartData[0].branch}
            </Badge>
          )}
        </div>
      </div>
      <CardContent className="pt-6">
        {chartData.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[350px] text-muted-foreground">
            <Building2 className="h-12 w-12 mb-3 opacity-30" />
            <p className="text-lg font-medium">No hay ventas registradas hoy</p>
            <p className="text-sm">Los datos aparecerán cuando se realicen ventas</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.5} />
              <XAxis
                dataKey="branch"
                stroke="#6b7280"
                fontSize={13}
                fontWeight={600}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis
                stroke="#6b7280"
                fontSize={13}
                fontWeight={500}
                tickFormatter={(value) => `C$ ${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "2px solid #6CB52D",
                  borderRadius: "12px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                  padding: "12px",
                }}
                labelStyle={{ fontWeight: "bold", marginBottom: "4px" }}
                formatter={(value: number) => [
                  `C$ ${value.toLocaleString("es-NI", { minimumFractionDigits: 2 })}`,
                  "Ventas",
                ]}
              />
              <Bar dataKey="ventas" radius={[8, 8, 0, 0]} name="Ventas" maxBarSize={80}>
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                    stroke={COLORS[index % COLORS.length]}
                    strokeWidth={2}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  )
}
