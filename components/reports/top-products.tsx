"use client"

import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, Package, Award, Medal, Trophy } from 'lucide-react'
import { useMemo } from "react"

interface TopProductsProps {
  topProductsData: any[]
}

export function TopProducts({ topProductsData }: TopProductsProps) {
  const topProducts = useMemo(() => {
    const productStats = new Map<
      string,
      {
        name: string
        category: string
        unitsSold: number
        revenue: number
      }
    >()

    topProductsData.forEach((item) => {
      const productId = item.product_id?.toString() || "unknown"
      const productName = item.products?.name || "Producto Desconocido"
      const category = item.products?.category || "Sin Categoría"
      const quantity = parseInt(item.quantity || "0", 10)
      const subtotal = parseFloat(item.subtotal || "0")

      if (!productStats.has(productId)) {
        productStats.set(productId, {
          name: productName,
          category,
          unitsSold: 0,
          revenue: 0,
        })
      }

      const current = productStats.get(productId)!
      current.unitsSold += quantity
      current.revenue += subtotal
    })

    return Array.from(productStats.values())
      .sort((a, b) => b.unitsSold - a.unitsSold)
      .slice(0, 5)
      .map((product, index) => ({
        rank: index + 1,
        ...product,
      }))
  }, [topProductsData])

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-5 w-5 text-yellow-500" />
      case 2:
        return <Medal className="h-5 w-5 text-gray-400" />
      case 3:
        return <Award className="h-5 w-5 text-orange-600" />
      default:
        return <span className="text-lg font-bold text-muted-foreground">#{rank}</span>
    }
  }

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-yellow-50 border-yellow-200"
      case 2:
        return "bg-gray-50 border-gray-200"
      case 3:
        return "bg-orange-50 border-orange-200"
      default:
        return "bg-white border-border"
    }
  }

  return (
    <Card className="border-2 border-blue-500/20 shadow-lg overflow-hidden">
      <div className="bg-gradient-to-r from-blue-500/10 via-blue-500/5 to-transparent p-6 border-b-2 border-blue-500/20">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-500 rounded-xl shadow-md">
            <Package className="h-6 w-6 text-white" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold text-foreground mb-1">Productos Estrella</CardTitle>
            <CardDescription className="text-base">Top 5 productos por cantidad de unidades vendidas</CardDescription>
          </div>
        </div>
      </div>
      <CardContent className="pt-6">
        {topProducts.length > 0 ? (
          <div className="grid gap-4">
            {topProducts.map((product) => (
              <div
                key={product.rank}
                className={`flex items-center gap-4 p-5 rounded-xl border-2 transition-all hover:shadow-md ${getRankColor(product.rank)}`}
              >
                {/* Rank indicator */}
                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-white border-2 border-border shadow-sm">
                  {getRankIcon(product.rank)}
                </div>

                {/* Product info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg text-foreground mb-1 truncate">{product.name}</h3>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs font-medium">
                      {product.category}
                    </Badge>
                    <span className="text-sm text-muted-foreground">•</span>
                    <span className="text-sm text-muted-foreground">{product.unitsSold} unidades vendidas</span>
                  </div>
                </div>

                {/* Revenue and trend */}
                <div className="text-right">
                  <p className="text-2xl font-bold text-foreground mb-1">C$ {product.revenue.toLocaleString()}</p>
                  <div className="flex items-center justify-end gap-1 text-green-600">
                    <TrendingUp className="h-4 w-4" />
                    <span className="text-sm font-semibold">En demanda</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Package className="h-12 w-12 mb-3 opacity-30" />
            <p className="text-lg font-medium">No hay datos de productos disponibles</p>
            <p className="text-sm">Los productos aparecerán cuando se registren ventas</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
