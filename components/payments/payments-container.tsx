"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PaymentForm } from "./payment-form"
import { PaymentsList } from "./payments-list"
import { PaymentsSummary } from "./payments-summary"
import { useToast } from "@/hooks/use-toast"
import { BarChart3 } from 'lucide-react'

interface Branch {
  id: string
  name: string
  code: string
}

interface PaymentsContainerProps {
  branches: Branch[]
  branch_id: string
  isAdmin: boolean
  currentMonth: string
}

export function PaymentsContainer({
  branches,
  branch_id,
  isAdmin,
  currentMonth,
}: PaymentsContainerProps) {
  const { toast } = useToast()
  const [payments, setPayments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    loadPayments()
  }, [refreshKey])

  const loadPayments = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      params.append("month", currentMonth)
      if (branch_id && !isAdmin) {
        params.append("branch_id", branch_id)
      }
      
      const url = `/api/payments?${params.toString()}`
      console.log("[v0] Fetching payments from:", url)
      
      const response = await fetch(url)
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Error al cargar pagos")
      }
      
      const data = await response.json()
      console.log("[v0] Payments data received:", data)
      setPayments(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error("[v0] Error loading payments:", error)
      toast({
        title: "Error",
        description: "No se pudieron cargar los pagos",
        variant: "destructive",
      })
      setPayments([])
    } finally {
      setLoading(false)
    }
  }

  const handlePaymentAdded = () => {
    setRefreshKey((prev) => prev + 1)
  }

  return (
    <Tabs defaultValue="summary" className="space-y-4">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="summary" className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4" />
          <span>Resumen</span>
        </TabsTrigger>
        <TabsTrigger value="new">Nuevo Pago</TabsTrigger>
        <TabsTrigger value="history">Historial</TabsTrigger>
      </TabsList>

      <TabsContent value="summary" className="space-y-4">
        <PaymentsSummary
          payments={payments}
          branches={branches}
          branch_id={branch_id}
          isAdmin={isAdmin}
          currentMonth={currentMonth}
        />
      </TabsContent>

      <TabsContent value="new" className="space-y-4">
        <PaymentForm
          branches={branches}
          branch_id={branch_id}
          isAdmin={isAdmin}
          onSuccess={handlePaymentAdded}
          currentMonth={currentMonth}
        />
      </TabsContent>

      <TabsContent value="history" className="space-y-4">
        <PaymentsList
          payments={payments}
          loading={loading}
          branches={branches}
        />
      </TabsContent>
    </Tabs>
  )
}
