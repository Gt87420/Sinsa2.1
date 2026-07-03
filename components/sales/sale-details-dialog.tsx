"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { createBrowserClient } from "@supabase/ssr"
import { InvoicePrinter } from "./invoice-printer"

interface SaleItem {
  id: string
  quantity: number
  unit_price: number
  subtotal: number
  products: {
    name: string
    sku: string
  }
}

interface Sale {
  id: string
  invoice_number: string
  sale_date: string
  customer_name: string
  total: number
  payment_method: string
  branches?: {
    name: string
  }
  profiles?: {
    full_name: string
  }
}

interface SaleDetailsDialogProps {
  sale: Sale | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SaleDetailsDialog({ sale, open, onOpenChange }: SaleDetailsDialogProps) {
  const [items, setItems] = useState<SaleItem[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (sale && open) {
      fetchSaleItems()
    }
  }, [sale, open])

  const fetchSaleItems = async () => {
    if (!sale) return

    setLoading(true)
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )

    const { data, error } = await supabase
      .from("sale_items")
      .select(`
        *,
        products(name, sku)
      `)
      .eq("sale_id", sale.id)

    if (error) {
      console.error("Error fetching sale items:", error)
    } else {
      setItems(data || [])
    }
    setLoading(false)
  }

  if (!sale) return null

  const date = new Date(sale.sale_date)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Detalles de Venta</DialogTitle>
          <DialogDescription>Factura {sale.invoice_number}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Cliente</p>
              <p className="font-medium">{sale.customer_name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Fecha</p>
              <p className="font-medium">
                {date.toLocaleDateString("es-NI")}{" "}
                {date.toLocaleTimeString("es-NI", { hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Sucursal</p>
              <p className="font-medium">{sale.branches?.name || "N/A"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Cajero</p>
              <p className="font-medium">{sale.profiles?.full_name || "N/A"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Método de Pago</p>
              <Badge variant="secondary">{sale.payment_method}</Badge>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total</p>
              <p className="text-lg font-bold">C$ {sale.total.toFixed(2)}</p>
            </div>
          </div>

          <div className="border-t pt-4">
            <h4 className="font-semibold mb-3">Productos</h4>
            {loading ? (
              <p className="text-center text-muted-foreground py-4">Cargando productos...</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU</TableHead>
                    <TableHead>Producto</TableHead>
                    <TableHead className="text-right">Cantidad</TableHead>
                    <TableHead className="text-right">Precio Unit.</TableHead>
                    <TableHead className="text-right">Subtotal</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-mono text-sm">{item.products.sku}</TableCell>
                      <TableCell>{item.products.name}</TableCell>
                      <TableCell className="text-right">{item.quantity}</TableCell>
                      <TableCell className="text-right">C$ {item.unit_price.toFixed(2)}</TableCell>
                      <TableCell className="text-right font-medium">C$ {item.subtotal.toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>

          {!loading && items.length > 0 && (
            <div className="border-t pt-4">
              <InvoicePrinter sale={sale} items={items} />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
