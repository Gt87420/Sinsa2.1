"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Search, DollarSign, Calendar, User, Building2, Eye, Plus } from 'lucide-react'
import { createBrowserClient } from "@supabase/ssr"
import { useUserRole } from "@/hooks/use-user-role"
import { hasPermission } from "@/lib/permissions"
import { useUserProfile } from "@/hooks/use-user-profile"
import { Progress } from "@/components/ui/progress"
import { PaymentDialog } from "./payment-dialog"

interface PendingInvoice {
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

export function PendingInvoices() {
  const [searchQuery, setSearchQuery] = useState("")
  const [invoices, setInvoices] = useState<PendingInvoice[]>([])
  const [loading, setLoading] = useState(true)
  const { role } = useUserRole()
  const { profile, isHeadquarters } = useUserProfile()
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<PendingInvoice | null>(null)

  useEffect(() => {
    if (!profile) return

    const fetchPendingInvoices = async () => {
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
        .in("payment_status", ["partial", "pending"])
        .order("sale_date", { ascending: false })

      if (!isHeadquarters && profile.branch_id) {
        query = query.eq("branch_id", profile.branch_id)
      }

      const { data, error } = await query

      if (error) {
        console.error("Error fetching pending invoices:", error)
      } else {
        setInvoices(data || [])
      }
      setLoading(false)
    }

    fetchPendingInvoices()
  }, [profile, isHeadquarters])

  const filteredInvoices = invoices.filter(
    (invoice) =>
      invoice.invoice_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.branches?.name.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const totalPending = filteredInvoices.reduce((sum, inv) => sum + inv.pending_amount, 0)
  const totalPartialPayments = filteredInvoices.reduce((sum, inv) => sum + inv.paid_amount, 0)

  const handlePayment = (invoice: PendingInvoice) => {
    setSelectedInvoice(invoice)
    setPaymentDialogOpen(true)
  }

  const handlePaymentSuccess = () => {
    setPaymentDialogOpen(false)
    // Refresh the list
    const fetchPendingInvoices = async () => {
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
        .in("payment_status", ["partial", "pending"])
        .order("sale_date", { ascending: false })

      if (!isHeadquarters && profile.branch_id) {
        query = query.eq("branch_id", profile.branch_id)
      }

      const { data } = await query
      setInvoices(data || [])
    }

    fetchPendingInvoices()
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Facturas Pendientes</CardTitle>
          <CardDescription>Cargando facturas pendientes...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">Cargando...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <div className="space-y-6">
        {/* Estadísticas */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border-l-4 border-l-orange-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Pendiente</p>
                  <p className="text-3xl font-bold text-orange-600">C$ {totalPending.toFixed(2)}</p>
                </div>
                <DollarSign className="h-10 w-10 text-orange-500 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Pagos Parciales</p>
                  <p className="text-3xl font-bold text-green-600">C$ {totalPartialPayments.toFixed(2)}</p>
                </div>
                <DollarSign className="h-10 w-10 text-green-500 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Facturas</p>
                  <p className="text-3xl font-bold">{filteredInvoices.length}</p>
                </div>
                <Calendar className="h-10 w-10 text-blue-500 opacity-20" />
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

        {/* Listado de facturas pendientes */}
        <div className="space-y-4">
          {filteredInvoices.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12 text-muted-foreground">
                {searchQuery ? "No se encontraron facturas pendientes" : "No hay facturas pendientes de pago"}
              </CardContent>
            </Card>
          ) : (
            filteredInvoices.map((invoice) => {
              const date = new Date(invoice.sale_date)
              const paymentPercent = Math.round((invoice.paid_amount / invoice.total) * 100)

              return (
                <Card key={invoice.id} className="hover:shadow-lg transition-all duration-200">
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      {/* Header info */}
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-mono font-bold text-lg">{invoice.invoice_number}</h3>
                            <Badge 
                              variant="outline" 
                              className={invoice.payment_status === "partial" ? "bg-yellow-500/10 text-yellow-600 border-yellow-500/20" : "bg-red-500/10 text-red-600 border-red-500/20"}
                            >
                              {invoice.payment_status === "partial" ? "Pago Parcial" : "Pendiente"}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {date.toLocaleDateString("es-NI", { year: "numeric", month: "long", day: "numeric" })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-3xl font-bold text-primary">C$ {invoice.total.toFixed(2)}</p>
                        </div>
                      </div>

                      {/* Client and branch info */}
                      <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-xs text-muted-foreground">Cliente</p>
                            <p className="font-medium truncate">{invoice.customer_name}</p>
                          </div>
                        </div>
                        {isHeadquarters && invoice.branches?.name && (
                          <div className="flex items-center gap-2">
                            <Building2 className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <p className="text-xs text-muted-foreground">Sucursal</p>
                              <p className="font-medium">{invoice.branches.name}</p>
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
                          <p className="font-semibold text-green-600">C$ {invoice.paid_amount.toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Pendiente</p>
                          <p className="font-semibold text-orange-600">C$ {invoice.pending_amount.toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Total</p>
                          <p className="font-semibold">C$ {invoice.total.toFixed(2)}</p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handlePayment(invoice)}
                          className="flex-1 bg-primary text-white hover:bg-primary/90"
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Registrar Pago
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })
          )}
        </div>
      </div>

      <PaymentDialog 
        invoice={selectedInvoice} 
        open={paymentDialogOpen} 
        onOpenChange={setPaymentDialogOpen}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </>
  )
}
