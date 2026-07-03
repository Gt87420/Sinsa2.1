"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Search, Eye, Receipt, Trash2, DollarSign, ShoppingCart, CreditCard, User } from 'lucide-react'
import { createBrowserClient } from "@supabase/ssr"
import { useUserRole } from "@/hooks/use-user-role"
import { hasPermission } from "@/lib/permissions"
import { SaleDetailsDialog } from "./sale-details-dialog"
import { useUserProfile } from "@/hooks/use-user-profile"
import { PrintInvoiceDialog } from "./print-invoice-dialog"

interface Sale {
  id: string
  invoice_number: string
  sale_date: string
  customer_name: string
  total: number
  payment_method: string
  payment_status: string
  branches?: {
    name: string
  }
  profiles?: {
    full_name: string
  }
}

export function SalesList() {
  const [searchQuery, setSearchQuery] = useState("")
  const [sales, setSales] = useState<Sale[]>([])
  const [loading, setLoading] = useState(true)
  const { role } = useUserRole()
  const { profile, isHeadquarters } = useUserProfile()
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false)
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null)
  const [printDialogOpen, setPrintDialogOpen] = useState(false)
  const [selectedSaleForPrint, setSelectedSaleForPrint] = useState<Sale | null>(null)

  useEffect(() => {
    if (!profile) return

    const fetchSales = async () => {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      )

      let query = supabase
        .from("sales")
        .select(`
          *,
          branches(name),
          profiles(full_name)
        `)
        .eq("payment_status", "paid")
        .order("sale_date", { ascending: false })
        .limit(100)

      if (!isHeadquarters && profile.branch_id) {
        query = query.eq("branch_id", profile.branch_id)
      }

      const { data, error } = await query

      if (error) {
        console.error("Error fetching sales:", error)
      } else {
        setSales(data || [])
      }
      setLoading(false)
    }

    fetchSales()
  }, [profile, isHeadquarters])

  const filteredSales = sales.filter(
    (sale) =>
      sale.invoice_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sale.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sale.branches?.name.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleDelete = async (id: string) => {
    if (!confirm("¿Está seguro de eliminar esta venta?")) return

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )

    const { error } = await supabase.from("sales").delete().eq("id", id)

    if (error) {
      console.error("Error deleting sale:", error)
      alert("Error al eliminar la venta")
    } else {
      setSales(sales.filter((sale) => sale.id !== id))
    }
  }

  const handleViewDetails = (sale: Sale) => {
    setSelectedSale(sale)
    setDetailsDialogOpen(true)
  }

  const handlePrintInvoice = (saleId: string) => {
    const sale = sales.find((s) => s.id === saleId)
    if (sale) {
      setSelectedSaleForPrint(sale)
      setPrintDialogOpen(true)
    }
  }

  const totalSales = filteredSales.reduce((sum, sale) => sum + sale.total, 0)
  const avgSale = filteredSales.length > 0 ? totalSales / filteredSales.length : 0

  const paymentMethods = filteredSales.reduce(
    (acc, sale) => {
      acc[sale.payment_method] = (acc[sale.payment_method] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Registro de Ventas</CardTitle>
          <CardDescription>Cargando ventas...</CardDescription>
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
          <Card className="border-l-4 border-l-primary">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Ventas</p>
                  <p className="text-3xl font-bold">C$ {totalSales.toFixed(2)}</p>
                </div>
                <DollarSign className="h-10 w-10 text-primary opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-secondary">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Transacciones</p>
                  <p className="text-3xl font-bold">{filteredSales.length}</p>
                </div>
                <ShoppingCart className="h-10 w-10 text-secondary opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Promedio</p>
                  <p className="text-3xl font-bold">C$ {avgSale.toFixed(2)}</p>
                </div>
                <CreditCard className="h-10 w-10 text-blue-500 opacity-20" />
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

        {/* Timeline de ventas */}
        <div className="space-y-4">
          {filteredSales.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12 text-muted-foreground">
                {searchQuery ? "No se encontraron ventas" : "No hay ventas registradas"}
              </CardContent>
            </Card>
          ) : (
            filteredSales.map((sale) => {
              const date = new Date(sale.sale_date)
              const paymentColor =
                sale.payment_method === "Efectivo"
                  ? "bg-green-500/10 text-green-600 border-green-500/20"
                  : sale.payment_method === "Tarjeta"
                    ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
                    : "bg-purple-500/10 text-purple-600 border-purple-500/20"

              return (
                <Card key={sale.id} className="hover:shadow-lg transition-all duration-200">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      {/* Indicador visual */}
                      <div className="flex flex-col items-center">
                        <div className="p-3 rounded-full bg-gradient-to-br from-primary to-secondary">
                          <Receipt className="h-5 w-5 text-white" />
                        </div>
                        <div className="w-0.5 h-full bg-gradient-to-b from-primary/50 to-transparent mt-2" />
                      </div>

                      {/* Contenido */}
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-mono font-bold text-lg">{sale.invoice_number}</h3>
                              <Badge variant="outline" className={`${paymentColor} border`}>
                                {sale.payment_method}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {date.toLocaleDateString("es-NI", {
                                weekday: "long",
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })}{" "}
                              • {date.toLocaleTimeString("es-NI", { hour: "2-digit", minute: "2-digit" })}
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="text-3xl font-bold text-primary">C$ {sale.total.toFixed(2)}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-4 p-4 bg-muted/50 rounded-lg">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <p className="text-xs text-muted-foreground">Cliente</p>
                              <p className="font-medium">{sale.customer_name}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <p className="text-xs text-muted-foreground">Cajero</p>
                              <p className="font-medium">{sale.profiles?.full_name || "N/A"}</p>
                            </div>
                          </div>
                          {isHeadquarters && sale.branches?.name && (
                            <div className="col-span-2 flex items-center gap-2">
                              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                              <div>
                                <p className="text-xs text-muted-foreground">Sucursal</p>
                                <p className="font-medium">{sale.branches.name}</p>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Acciones */}
                        <div className="flex gap-2">
                          {hasPermission(role, "sales", "canView") && (
                            <Button variant="outline" size="sm" onClick={() => handleViewDetails(sale)}>
                              <Eye className="h-4 w-4 mr-2" />
                              Ver Detalles
                            </Button>
                          )}
                          {hasPermission(role, "sales", "canView") && (
                            <Button variant="outline" size="sm" onClick={() => handlePrintInvoice(sale.id)}>
                              <Receipt className="h-4 w-4 mr-2" />
                              Imprimir
                            </Button>
                          )}
                          {hasPermission(role, "sales", "canDelete") && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDelete(sale.id)}
                              className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Eliminar
                            </Button>
                          )}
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

      <SaleDetailsDialog sale={selectedSale} open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen} />
      <PrintInvoiceDialog sale={selectedSaleForPrint} open={printDialogOpen} onOpenChange={setPrintDialogOpen} />
    </>
  )
}
