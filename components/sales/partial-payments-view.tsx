"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search, DollarSign, Calendar, User, Building2 } from 'lucide-react'
import { createBrowserClient } from "@supabase/ssr"
import { useUserProfile } from "@/hooks/use-user-profile"
import { Progress } from "@/components/ui/progress"

interface PartialPayment {
  id: string
  invoice_number: string
  customer_name: string
  total: number
  paid_amount: number
  pending_amount: number
  payment_status: string
  sale_date: string
  branches?: {
    name: string
  }
}

export function PartialPaymentsView() {
  const [searchQuery, setSearchQuery] = useState("")
  const [payments, setPayments] = useState<PartialPayment[]>([])
  const [loading, setLoading] = useState(true)
  const { profile, isHeadquarters } = useUserProfile()

  useEffect(() => {
    if (!profile) return

    const fetchPartialPayments = async () => {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      )

      let query = supabase
        .from("sales")
        .select(`
          *,
          branches(name)
        `)
        .eq("payment_status", "partial")
        .order("sale_date", { ascending: false })

      if (!isHeadquarters && profile.branch_id) {
        query = query.eq("branch_id", profile.branch_id)
      }

      const { data, error } = await query

      if (error) {
        console.error("Error fetching partial payments:", error)
      } else {
        setPayments(data || [])
      }
      setLoading(false)
    }

    fetchPartialPayments()
  }, [profile, isHeadquarters])

  const filteredPayments = payments.filter(
    (payment) =>
      payment.invoice_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.branches?.name.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const totalPartialRevenue = filteredPayments.reduce((sum, p) => sum + p.paid_amount, 0)
  const totalPartialInvoices = filteredPayments.length

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Abonos Registrados</CardTitle>
          <CardDescription>Cargando abonos...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">Cargando...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Abonado</p>
                <p className="text-3xl font-bold text-blue-600">C$ {totalPartialRevenue.toFixed(2)}</p>
              </div>
              <DollarSign className="h-10 w-10 text-blue-500 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-yellow-500">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Facturas con Abonos</p>
                <p className="text-3xl font-bold text-yellow-600">{totalPartialInvoices}</p>
              </div>
              <Calendar className="h-10 w-10 text-yellow-500 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Promedio por Abono</p>
                <p className="text-3xl font-bold text-purple-600">
                  C$ {totalPartialInvoices > 0 ? (totalPartialRevenue / totalPartialInvoices).toFixed(2) : "0.00"}
                </p>
              </div>
              <DollarSign className="h-10 w-10 text-purple-500 opacity-20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Búsqueda */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Buscar por factura, cliente o sucursal..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11 h-11"
            />
          </div>
        </CardContent>
      </Card>

      {/* Listado de abonos */}
      <div className="space-y-4">
        {filteredPayments.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12 text-muted-foreground">
              {searchQuery ? "No se encontraron abonos" : "No hay abonos registrados"}
            </CardContent>
          </Card>
        ) : (
          filteredPayments.map((payment) => {
            const date = new Date(payment.sale_date)
            const paymentPercent = Math.round((payment.paid_amount / payment.total) * 100)

            return (
              <Card key={payment.id} className="hover:shadow-lg transition-all duration-200">
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-mono font-bold text-lg">{payment.invoice_number}</h3>
                          <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/20">
                            Abono
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {date.toLocaleDateString("es-NI", { year: "numeric", month: "long", day: "numeric" })}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-3xl font-bold text-blue-600">C$ {payment.paid_amount.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">de C$ {payment.total.toFixed(2)}</p>
                      </div>
                    </div>

                    {/* Client and branch info */}
                    <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground">Cliente</p>
                          <p className="font-medium truncate">{payment.customer_name}</p>
                        </div>
                      </div>
                      {isHeadquarters && payment.branches?.name && (
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-xs text-muted-foreground">Sucursal</p>
                            <p className="font-medium">{payment.branches.name}</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Payment progress */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Progreso de Pago</span>
                        <span className="font-semibold">{paymentPercent}%</span>
                      </div>
                      <Progress value={paymentPercent} className="h-2" />
                    </div>

                    {/* Payment details */}
                    <div className="grid grid-cols-3 gap-4 p-4 bg-accent/50 rounded-lg">
                      <div>
                        <p className="text-xs text-muted-foreground">Pagado</p>
                        <p className="font-semibold text-blue-600">C$ {payment.paid_amount.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Pendiente</p>
                        <p className="font-semibold text-orange-600">C$ {payment.pending_amount.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Total</p>
                        <p className="font-semibold">C$ {payment.total.toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}
