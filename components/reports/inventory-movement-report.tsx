"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Label } from "@/components/ui/label"
import { Calendar, Download, Package, AlertTriangle, Eye } from 'lucide-react'
import { createBrowserClient } from "@supabase/ssr"
import { useUserProfile } from "@/hooks/use-user-profile"
import { TransactionDetailsDialog } from "./transaction-details-dialog"

interface TransactionItem {
  id: string
  quantity: number
  subtotal: number
  sale_date: string
  branch_name?: string
  sale_id?: string
}

interface InventoryMovement {
  product_id: string
  product_name: string
  category: string
  sku: string
  totalQuantitySold: number
  totalRevenue: number
  transactions: number
  lastSaleDate: string
  transactionDetails: TransactionItem[]
}

export function InventoryMovementReport() {
  const [movements, setMovements] = useState<InventoryMovement[]>([])
  const [loading, setLoading] = useState(true)
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedMovement, setSelectedMovement] = useState<InventoryMovement | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const { profile, isHeadquarters } = useUserProfile()

  useEffect(() => {
    if (!profile) return
    fetchInventoryMovement()
  }, [profile, isHeadquarters, dateFrom, dateTo, searchQuery])

  const fetchInventoryMovement = async () => {
    setLoading(true)
    try {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      )

      const query = supabase
        .from("sale_items")
        .select(`
          id,
          product_id,
          quantity,
          subtotal,
          created_at,
          products(name, sku, category),
          sales(sale_date, branch_id, branches(name))
        `)
        .order("created_at", { ascending: false })

      const { data, error } = await query

      if (error) {
        console.error("[v0] Error fetching inventory movement:", error)
        setMovements([])
      } else if (data && Array.isArray(data)) {
        const filtered = data
          .filter((item: any) => {
            if (!isHeadquarters && profile?.branch_id) {
              return item.sales?.branch_id === profile.branch_id
            }
            return true
          })
          .filter((item: any) => {
            if (!item.sales?.sale_date) return false
            const date = new Date(item.sales.sale_date).toISOString().split("T")[0]
            const matchesDateFrom = !dateFrom || date >= dateFrom
            const matchesDateTo = !dateTo || date <= dateTo
            return matchesDateFrom && matchesDateTo
          })

        // Group by product
        const grouped = new Map<string, InventoryMovement>()
        filtered.forEach((item: any) => {
          if (!item.products) return
          const key = item.product_id
          if (!grouped.has(key)) {
            grouped.set(key, {
              product_id: item.product_id,
              product_name: item.products.name || "Desconocido",
              category: item.products.category || "Otros",
              sku: item.products.sku || "N/A",
              totalQuantitySold: 0,
              totalRevenue: 0,
              transactions: 0,
              lastSaleDate: "",
              transactionDetails: [],
            })
          }
          const current = grouped.get(key)!
          current.totalQuantitySold += Number(item.quantity) || 0
          current.totalRevenue += Number(item.subtotal) || 0
          current.transactions += 1
          if (!current.lastSaleDate || item.sales?.sale_date > current.lastSaleDate) {
            current.lastSaleDate = item.sales?.sale_date || new Date().toISOString()
          }
          
          current.transactionDetails.push({
            id: item.id,
            quantity: Number(item.quantity) || 0,
            subtotal: Number(item.subtotal) || 0,
            sale_date: item.sales?.sale_date || new Date().toISOString(),
            branch_name: item.sales?.branches?.name || "N/A",
            sale_id: item.sales?.id,
          })
        })

        const result = Array.from(grouped.values())
          .filter(
            (m) =>
              m.product_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              m.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
              m.category.toLowerCase().includes(searchQuery.toLowerCase()),
          )
          .sort((a, b) => b.totalQuantitySold - a.totalQuantitySold)

        setMovements(result)
      }
    } catch (err) {
      console.error("[v0] Exception in fetchInventoryMovement:", err)
    }
    setLoading(false)
  }

  const handleExport = () => {
    if (movements.length === 0) {
      alert("No hay movimientos de inventario para exportar")
      return
    }

    const headers = [
      "SKU",
      "Producto",
      "Categoría",
      "Cantidad Vendida",
      "Transacciones",
      "Ingreso Total",
      "Última Venta",
    ]
    const rows = movements.map((m) => [
      m.sku,
      m.product_name,
      m.category,
      m.totalQuantitySold,
      m.transactions,
      m.totalRevenue.toFixed(2),
      m.lastSaleDate ? new Date(m.lastSaleDate).toLocaleDateString("es-NI") : "N/A",
    ])

    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `reporte-movimiento-inventario-${new Date().toISOString().split("T")[0]}.csv`)
    link.click()
  }

  const handleViewDetails = (movement: InventoryMovement) => {
    setSelectedMovement(movement)
    setDialogOpen(true)
  }

  const totalQuantity = movements.reduce((sum, m) => sum + m.totalQuantitySold, 0)
  const totalRevenue = movements.reduce((sum, m) => sum + m.totalRevenue, 0)

  if (loading) {
    return (
      <Card>
        <CardContent className="text-center py-12 text-muted-foreground">Cargando reporte de movimiento...</CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Resumen */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-l-4 border-l-primary">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground mb-1">Productos Vendidos</p>
            <p className="text-3xl font-bold">{movements.length}</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground mb-1">Cantidad Total Salida</p>
            <p className="text-3xl font-bold">{totalQuantity}</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground mb-1">Ingreso Total</p>
            <p className="text-3xl font-bold">C$ {totalRevenue.toFixed(2)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Filtros de Búsqueda
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label>Búsqueda</Label>
              <Input
                placeholder="Producto, SKU o categoría..."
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

            <div className="flex items-end">
              <Button onClick={handleExport} className="w-full bg-primary hover:bg-primary/90">
                <Download className="h-4 w-4 mr-2" />
                Exportar CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabla */}
      <Card>
        <CardHeader>
          <CardTitle>Movimiento de Productos</CardTitle>
          <CardDescription>{movements.length} producto(s) con salidas registradas</CardDescription>
        </CardHeader>
        <CardContent>
          {movements.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              {searchQuery || dateFrom || dateTo
                ? "No se encontraron movimientos con los filtros aplicados"
                : "No hay movimientos de inventario registrados"}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU</TableHead>
                    <TableHead>Producto</TableHead>
                    <TableHead>Categoría</TableHead>
                    <TableHead className="text-right">Cantidad Vendida</TableHead>
                    <TableHead className="text-right">Transacciones</TableHead>
                    <TableHead className="text-right">Ingreso Total</TableHead>
                    <TableHead>Última Venta</TableHead>
                    <TableHead className="text-center">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {movements.map((movement) => (
                    <TableRow key={movement.product_id} className="hover:bg-muted/50">
                      <TableCell className="font-mono font-bold">{movement.sku}</TableCell>
                      <TableCell className="font-medium">{movement.product_name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{movement.category}</Badge>
                      </TableCell>
                      <TableCell className="text-right font-semibold">{movement.totalQuantitySold}</TableCell>
                      <TableCell className="text-right">{movement.transactions}</TableCell>
                      <TableCell className="text-right font-bold">C$ {movement.totalRevenue.toFixed(2)}</TableCell>
                      <TableCell>
                        {movement.lastSaleDate ? new Date(movement.lastSaleDate).toLocaleDateString("es-NI") : "N/A"}
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewDetails(movement)}
                          className="gap-1 hover:bg-primary/10"
                        >
                          <Eye className="h-4 w-4" />
                          <span className="hidden sm:inline">Ver</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Nota de seguridad */}
      <Card className="border-yellow-500/50 bg-yellow-50/50">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-yellow-900 mb-1">Comparación de Inconsistencias</p>
              <p className="text-sm text-yellow-800">
                Este reporte permite comparar las salidas de inventario (productos vendidos) con los registros de
                ventas. Las discrepancias pueden indicar pérdidas, hurtos o errores en la entrada de datos.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedMovement && (
        <TransactionDetailsDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          productName={selectedMovement.product_name}
          productSku={selectedMovement.sku}
          transactions={selectedMovement.transactionDetails}
          totalQuantity={selectedMovement.totalQuantitySold}
          totalRevenue={selectedMovement.totalRevenue}
        />
      )}
    </div>
  )
}
