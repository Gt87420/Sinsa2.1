"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Calendar, Download, Filter, ChevronDown } from "lucide-react"
import { createBrowserClient } from "@supabase/ssr"
import { useUserProfile } from "@/hooks/use-user-profile"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

interface SaleItem {
  id: string
  quantity: number
  unit_price: number
  subtotal: number
  products: {
    name: string
    sku: string
    category: string
  }
}

interface Sale {
  id: string
  invoice_number: string
  sale_date: string
  customer_name: string
  subtotal: number
  tax: number
  discount: number
  total: number
  payment_method: string
  cashier_id: string
  branch_id: string
  branches?: {
    name: string
  }
  profiles?: {
    full_name: string
  }
  sale_items?: SaleItem[]
}

export function SalesDetailedReport() {
  const [sales, setSales] = useState<Sale[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [paymentFilter, setPaymentFilter] = useState("all")
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())
  const { profile, isHeadquarters } = useUserProfile()

  useEffect(() => {
    if (!profile) return
    fetchSalesReport()
  }, [profile, isHeadquarters])

  const fetchSalesReport = async () => {
    setLoading(true)
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )

    let query = supabase
      .from("sales")
      .select(`
        *,
        branches(name),
        profiles(full_name),
        sale_items(
          id,
          quantity,
          unit_price,
          subtotal,
          products(name, sku, category)
        )
      `)
      .order("sale_date", { ascending: false })

    if (!isHeadquarters && profile?.branch_id) {
      query = query.eq("branch_id", profile.branch_id)
    }

    const { data, error } = await query

    if (error) {
      console.error("Error fetching sales report:", error)
    } else {
      setSales(data || [])
    }
    setLoading(false)
  }

  const filteredSales = sales.filter((sale) => {
    const date = new Date(sale.sale_date)
    const saleDate = date.toISOString().split("T")[0]

    const matchesSearch =
      sale.invoice_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sale.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sale.profiles?.full_name.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesDateFrom = !dateFrom || saleDate >= dateFrom
    const matchesDateTo = !dateTo || saleDate <= dateTo
    const matchesPayment = paymentFilter === "all" || sale.payment_method === paymentFilter

    return matchesSearch && matchesDateFrom && matchesDateTo && matchesPayment
  })

  const totals = {
    sales: filteredSales.length,
    subtotal: filteredSales.reduce((sum, s) => sum + s.subtotal, 0),
    tax: filteredSales.reduce((sum, s) => sum + s.tax, 0),
    discount: filteredSales.reduce((sum, s) => sum + s.discount, 0),
    total: filteredSales.reduce((sum, s) => sum + s.total, 0),
    products: filteredSales.reduce(
      (sum, s) => sum + (s.sale_items?.reduce((itemSum, item) => itemSum + item.quantity, 0) || 0),
      0,
    ),
  }

  const toggleRowExpansion = (saleId: string) => {
    const newExpanded = new Set(expandedRows)
    if (newExpanded.has(saleId)) {
      newExpanded.delete(saleId)
    } else {
      newExpanded.add(saleId)
    }
    setExpandedRows(newExpanded)
  }

  const handleViewDetails = (sale: Sale) => {
    setSelectedSale(sale)
    setDetailsOpen(true)
  }

  const handleExportCSV = () => {
    if (filteredSales.length === 0) {
      alert("No hay ventas para exportar")
      return
    }

    const headers = [
      "Factura",
      "Fecha",
      "Cliente",
      "Cajero",
      "Sucursal",
      "Productos",
      "Cantidad Total",
      "Subtotal",
      "Impuesto",
      "Descuento",
      "Total",
      "Método de Pago",
    ]

    const rows = filteredSales.map((sale) => {
      const date = new Date(sale.sale_date)
      const productsInfo =
        sale.sale_items?.map((item) => `${item.products.name} (${item.quantity})`).join("; ") || "N/A"
      const totalQty = sale.sale_items?.reduce((sum, item) => sum + item.quantity, 0) || 0
      return [
        sale.invoice_number,
        date.toLocaleDateString("es-NI"),
        sale.customer_name,
        sale.profiles?.full_name || "N/A",
        sale.branches?.name || "N/A",
        productsInfo,
        totalQty,
        sale.subtotal.toFixed(2),
        sale.tax.toFixed(2),
        sale.discount.toFixed(2),
        sale.total.toFixed(2),
        sale.payment_method,
      ]
    })

    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n")

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `reporte-ventas-${new Date().toISOString().split("T")[0]}.csv`)
    link.click()
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="text-center py-12 text-muted-foreground">Cargando reportes...</CardContent>
      </Card>
    )
  }

  return (
    <>
      <div className="space-y-6">
        {/* Resumen de métricas */}
        <div className="grid gap-4 md:grid-cols-6">
          <Card className="border-l-4 border-l-primary">
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground mb-1">Transacciones</p>
              <p className="text-3xl font-bold">{totals.sales}</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground mb-1">Productos</p>
              <p className="text-3xl font-bold">{totals.products}</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500">
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground mb-1">Subtotal</p>
              <p className="text-2xl font-bold">C$ {totals.subtotal.toFixed(2)}</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-orange-500">
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground mb-1">Impuestos</p>
              <p className="text-2xl font-bold">C$ {totals.tax.toFixed(2)}</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-yellow-500">
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground mb-1">Descuentos</p>
              <p className="text-2xl font-bold">C$ {totals.discount.toFixed(2)}</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground mb-1">Total Ventas</p>
              <p className="text-3xl font-bold text-primary">C$ {totals.total.toFixed(2)}</p>
            </CardContent>
          </Card>
        </div>

        {/* Filtros */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtros de Búsqueda
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
              <div className="space-y-2">
                <Label>Búsqueda</Label>
                <Input
                  placeholder="Factura, cliente o cajero..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Desde
                </Label>
                <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Hasta
                </Label>
                <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label>Método de Pago</Label>
                <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="Efectivo">Efectivo</SelectItem>
                    <SelectItem value="Tarjeta">Tarjeta</SelectItem>
                    <SelectItem value="Transferencia">Transferencia</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <Button onClick={handleExportCSV} className="w-full bg-primary hover:bg-primary/90">
                  <Download className="h-4 w-4 mr-2" />
                  Exportar CSV
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabla de ventas */}
        <Card>
          <CardHeader>
            <CardTitle>Detalle de Ventas</CardTitle>
            <CardDescription>{filteredSales.length} registro(s) encontrado(s)</CardDescription>
          </CardHeader>
          <CardContent>
            {filteredSales.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                {searchQuery || dateFrom || dateTo || paymentFilter !== "all"
                  ? "No se encontraron ventas con los filtros aplicados"
                  : "No hay ventas registradas"}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredSales.map((sale) => {
                  const date = new Date(sale.sale_date)
                  const isExpanded = expandedRows.has(sale.id)
                  const totalQty = sale.sale_items?.reduce((sum, item) => sum + item.quantity, 0) || 0
                  return (
                    <div key={sale.id} className="border rounded-lg overflow-hidden">
                      <Collapsible open={isExpanded} onOpenChange={() => toggleRowExpansion(sale.id)}>
                        <CollapsibleTrigger asChild>
                          <div className="p-4 hover:bg-muted/50 cursor-pointer bg-muted/30 flex items-center justify-between">
                            <div className="flex items-center gap-4 flex-1">
                              <ChevronDown
                                className={`h-5 w-5 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 mb-2">
                                  <span className="font-mono font-bold text-sm">{sale.invoice_number}</span>
                                  <Badge variant="outline" className="text-xs">
                                    {sale.payment_method}
                                  </Badge>
                                  {isHeadquarters && (
                                    <Badge variant="secondary" className="text-xs">
                                      {sale.branches?.name}
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-sm text-muted-foreground truncate">
                                  {sale.customer_name} • {sale.profiles?.full_name} • {date.toLocaleDateString("es-NI")}
                                </p>
                              </div>
                            </div>
                            <div className="text-right ml-4">
                              <p className="text-lg font-bold text-primary">C$ {sale.total.toFixed(2)}</p>
                              <p className="text-xs text-muted-foreground">
                                {totalQty} producto{totalQty !== 1 ? "s" : ""}
                              </p>
                            </div>
                          </div>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <div className="bg-muted/20 p-4 border-t space-y-3">
                            <div>
                              <h4 className="font-semibold text-sm mb-2">Productos Vendidos</h4>
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead className="text-xs">Producto</TableHead>
                                    <TableHead className="text-xs">SKU</TableHead>
                                    <TableHead className="text-right text-xs">Cantidad</TableHead>
                                    <TableHead className="text-right text-xs">Precio Unit.</TableHead>
                                    <TableHead className="text-right text-xs">Subtotal</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {sale.sale_items?.map((item) => (
                                    <TableRow key={item.id} className="text-sm">
                                      <TableCell>{item.products.name}</TableCell>
                                      <TableCell className="text-xs">{item.products.sku}</TableCell>
                                      <TableCell className="text-right">{item.quantity}</TableCell>
                                      <TableCell className="text-right">C$ {item.unit_price.toFixed(2)}</TableCell>
                                      <TableCell className="text-right font-medium">
                                        C$ {item.subtotal.toFixed(2)}
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </div>
                            <div className="border-t pt-3 space-y-1 text-sm">
                              <div className="flex justify-between">
                                <span>Subtotal:</span>
                                <span>C$ {sale.subtotal.toFixed(2)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Impuesto:</span>
                                <span>C$ {sale.tax.toFixed(2)}</span>
                              </div>
                              {sale.discount > 0 && (
                                <div className="flex justify-between text-yellow-600">
                                  <span>Descuento:</span>
                                  <span>-C$ {sale.discount.toFixed(2)}</span>
                                </div>
                              )}
                              <div className="flex justify-between font-bold text-base text-primary">
                                <span>Total:</span>
                                <span>C$ {sale.total.toFixed(2)}</span>
                              </div>
                            </div>
                          </div>
                        </CollapsibleContent>
                      </Collapsible>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  )
}
