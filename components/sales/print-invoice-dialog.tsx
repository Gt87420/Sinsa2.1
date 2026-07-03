"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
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

interface PrintInvoiceDialogProps {
  sale: Sale | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PrintInvoiceDialog({ sale, open, onOpenChange }: PrintInvoiceDialogProps) {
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Descargar Factura</DialogTitle>
          <DialogDescription>Factura #{sale.invoice_number}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Cargando datos de factura...</div>
          ) : (
            <>
              <div className="bg-muted p-4 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Cliente:</span>
                  <span className="font-medium">{sale.customer_name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Sucursal:</span>
                  <span className="font-medium">{sale.branches?.name || "N/A"}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Fecha:</span>
                  <span className="font-medium">
                    {new Date(sale.sale_date).toLocaleDateString("es-NI")}
                  </span>
                </div>
                <div className="flex justify-between text-sm border-t pt-2 mt-2">
                  <span className="font-semibold">Total:</span>
                  <span className="font-bold text-primary">C$ {sale.total.toFixed(2)}</span>
                </div>
              </div>

              <InvoicePrinter sale={sale} items={items} />
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
