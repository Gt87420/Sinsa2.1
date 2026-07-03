"use client"

import type React from "react"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createBrowserClient } from "@supabase/ssr"

interface InventoryItem {
  id: string
  quantity: number
  min_stock: number
  products: {
    id: string
    sku: string
    name: string
    category: string
    price: number
  }
  branches: {
    name: string
  }
}

interface EditInventoryDialogProps {
  item: InventoryItem | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function EditInventoryDialog({ item, open, onOpenChange, onSuccess }: EditInventoryDialogProps) {
  const [quantity, setQuantity] = useState("")
  const [minStock, setMinStock] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (item) {
      setQuantity(item.quantity.toString())
      setMinStock(item.min_stock.toString())
    }
  }, [item])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!item) return

    setLoading(true)

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )

    const { error } = await supabase
      .from("inventory")
      .update({
        quantity: Number.parseInt(quantity),
        min_stock: Number.parseInt(minStock),
      })
      .eq("id", item.id)

    setLoading(false)

    if (error) {
      console.error("Error updating inventory:", error)
      alert("Error al actualizar el inventario: " + error.message)
    } else {
      alert("Inventario actualizado exitosamente")
      onSuccess()
      onOpenChange(false)
    }
  }

  if (!item) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Editar Inventario</DialogTitle>
          <DialogDescription>Actualiza la cantidad y stock mínimo de {item.products.name}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Producto</Label>
              <Input value={item.products.name} disabled />
            </div>
            <div className="grid gap-2">
              <Label>SKU</Label>
              <Input value={item.products.sku} disabled />
            </div>
            <div className="grid gap-2">
              <Label>Sucursal</Label>
              <Input value={item.branches.name} disabled />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="quantity">Cantidad en Stock *</Label>
              <Input
                id="quantity"
                type="number"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="minStock">Stock Mínimo *</Label>
              <Input
                id="minStock"
                type="number"
                min="0"
                value={minStock}
                onChange={(e) => setMinStock(e.target.value)}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Guardando..." : "Guardar Cambios"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
