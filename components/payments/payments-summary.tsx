"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { TrendingDown, Users, Zap, Shield } from 'lucide-react'

interface Payment {
  id: string
  payment_type: string
  amount: number
}

interface Branch {
  id: string
  name: string
  code: string
}

interface SummaryData {
  totalSales: number
  totalPayments: number
  employeePayments: number
  utilityPayments: number
  insurancePayments: number
  netEarnings: number
}

interface PaymentsSummaryProps {
  payments: Payment[]
  branches: Branch[]
  branch_id: string
  isAdmin: boolean
  currentMonth: string
}

export function PaymentsSummary({
  payments,
  branches,
  branch_id,
  isAdmin,
  currentMonth,
}: PaymentsSummaryProps) {
  const [summary, setSummary] = useState<SummaryData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadSummary()
  }, [payments, currentMonth])

  const loadSummary = async () => {
    try {
      setLoading(true)
      const response = await fetch(
        `/api/payments/summary?month=${currentMonth}${!isAdmin && branch_id ? `&branch_id=${branch_id}` : ""}`
      )

      if (!response.ok) throw new Error("Error al cargar resumen")

      const data = await response.json()
      setSummary(data)
    } catch (error) {
      console.error("[v0] Error loading summary:", error)
      setSummary({
        totalSales: 0,
        totalPayments: 0,
        employeePayments: 0,
        utilityPayments: 0,
        insurancePayments: 0,
        netEarnings: 0,
      })
    } finally {
      setLoading(false)
    }
  }

  if (loading || !summary) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {[...Array(5)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="pb-3">
              <Skeleton className="h-4 w-20" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-24" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  const summaryCards = [
    {
      title: "Ventas Totales",
      value: summary.totalSales,
      icon: TrendingDown,
      color: "bg-blue-100 text-blue-600",
      percentage: 0,
    },
    {
      title: "Total Pagos",
      value: summary.totalPayments,
      icon: TrendingDown,
      color: "bg-red-100 text-red-600",
      percentage: ((summary.totalPayments / summary.totalSales) * 100).toFixed(1),
    },
    {
      title: "Pagos a Empleados",
      value: summary.employeePayments,
      icon: Users,
      color: "bg-purple-100 text-purple-600",
      percentage: 0,
    },
    {
      title: "Servicios Básicos",
      value: summary.utilityPayments,
      icon: Zap,
      color: "bg-yellow-100 text-yellow-600",
      percentage: 0,
    },
    {
      title: "Seguros",
      value: summary.insurancePayments,
      icon: Shield,
      color: "bg-green-100 text-green-600",
      percentage: 0,
    },
  ]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {summaryCards.map((card, index) => (
          <Card key={index} className="border-l-4" style={{ borderLeftColor: card.color }}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {card.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${card.color}`}>
                  <card.icon className="h-4 w-4" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline justify-between">
                <div className="text-2xl font-bold">
                  C$ {card.value.toFixed(2)}
                </div>
                {card.percentage > 0 && (
                  <span className="text-xs text-muted-foreground">
                    {card.percentage}%
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
        <CardHeader>
          <CardTitle className="text-green-900">Ganancias Netas Después de Pagos</CardTitle>
          <CardDescription className="text-green-800">
            Ventas totales menos los pagos realizados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-4xl font-bold text-green-600">
            C$ {summary.netEarnings.toFixed(2)}
          </div>
          <p className="text-sm text-green-700 mt-2">
            De C$ {summary.totalSales.toFixed(2)} en ventas se han descontado C$ {summary.totalPayments.toFixed(2)} en pagos
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
