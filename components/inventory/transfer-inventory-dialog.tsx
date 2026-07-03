"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createBrowserClient } from "@supabase/ssr"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, ArrowRight } from "lucide-react"

interface TransferInventoryDialogProps {
  item: {
    id: string
    quantity: number
    branch_id: string
    products: {
      id: string
      name: string
      sku: string
    }
    branches: {
      name: string
    }
  } | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

interface Branch {
  id: string
  name: string
  code: string
}

export function TransferInventoryDialog({ item, open, onOpenChange, onSuccess }: TransferInventoryDialogProps) {
  const [branches, setBranches] = useState<Branch[]>([])
  const [targetBranchId, setTargetBranchId] = useState("")
  const [quantity, setQuantity] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (open && item) {
      fetchBranches()
      setQuantity("")
      setTargetBranchId("")
      setError("")
    }
  }, [open, item])

  const fetchBranches = async () => {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )

    const { data, error } = await supabase
      .from("branches")
      .select("id, name, code")
      .neq("id", item?.branch_id || "")
      .order("name")

    if (error) {
      console.error("Error fetching branches:", error)
    } else {
      setBranches(data || [])
    }
  }

  const handleTransfer = async () => {
    if (!item || !targetBranchId || !quantity) {
      setError("Por favor complete todos los campos")
      return
    }

    const transferQty = Number.parseInt(quantity)
    if (isNaN(transferQty) || transferQty <= 0) {
      setError("La cantidad debe ser un número positivo")
      return
    }

    if (transferQty > item.quantity) {
      setError(`No hay suficiente stock. Disponible: ${item.quantity}`)
      return
    }

    setLoading(true)
    setError("")

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )

    try {
      // Verificar si el producto existe en la sucursal destino
      const { data: targetInventory } = await supabase
        .from("inventory")
        .select("id, quantity")
        .eq("branch_id", targetBranchId)
        .eq("product_id", item.products.id)
        .single()

      // Restar del inventario origen
      const { error: updateOriginError } = await supabase
        .from("inventory")
        .update({ quantity: item.quantity - transferQty })
        .eq("id", item.id)

      if (updateOriginError) throw updateOriginError

      // Si existe en destino, sumar; si no, crear nuevo registro
      if (targetInventory) {
        const { error: updateTargetError } = await supabase
          .from("inventory")
          .update({ quantity: targetInventory.quantity + transferQty })
          .eq("id", targetInventory.id)

        if (updateTargetError) throw updateTargetError
      } else {
        // Obtener min_stock y max_stock del origen para crear el nuevo registro
        const { data: originData } = await supabase
          .from("inventory")
          .select("min_stock, max_stock")
          .eq("id", item.id)
          .single()

        const { error: insertError } = await supabase.from("inventory").insert({
          branch_id: targetBranchId,
          product_id: item.products.id,
          quantity: transferQty,
          min_stock: originData?.min_stock || 10,
          max_stock: originData?.max_stock || 100,
        })

        if (insertError) throw insertError
      }

      onSuccess()
      onOpenChange(false)
    } catch (err) {
      console.error("Error transferring inventory:", err)
      setError("Error al realizar la transferencia. Por favor intente nuevamente.")
    } finally {
      setLoading(false)
    }
  }

  if (!item) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Transferir Stock</DialogTitle>
          <DialogDescription>Transferir producto entre sucursales</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Producto actual */}
          <div className="rounded-lg border p-4 bg-muted/50">
            <div className="space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium">{item.products.name}</p>
                  <p className="text-sm text-muted-foreground">SKU: {item.products.sku}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Stock actual</p>
                  <p className="text-2xl font-bold">{item.quantity}</p>
                </div>
              </div>
              <div className="pt-2 border-t">
                <p className="text-sm text-muted-foreground">Sucursal origen</p>
                <p className="font-medium">{item.branches.name}</p>
              </div>
            </div>
          </div>

          {/* Sucursal destino */}
          <div className="space-y-2">
            <Label htmlFor="target-branch">Sucursal destino</Label>
            <Select value={targetBranchId} onValueChange={setTargetBranchId}>
              <SelectTrigger id="target-branch">
                <SelectValue placeholder="Seleccione sucursal destino" />
              </SelectTrigger>
              <SelectContent>
                {branches.map((branch) => (
                  <SelectItem key={branch.id} value={branch.id}>
                    {branch.name} ({branch.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Cantidad a transferir */}
          <div className="space-y-2">
            <Label htmlFor="quantity">Cantidad a transferir</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              max={item.quantity}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Ingrese cantidad"
            />
            <p className="text-xs text-muted-foreground">Máximo disponible: {item.quantity} unidades</p>
          </div>

          {/* Visualización de la transferencia */}
          {targetBranchId &&
            quantity &&
            Number.parseInt(quantity) > 0 &&
            Number.parseInt(quantity) <= item.quantity && (
              <div className="rounded-lg border p-4 bg-blue-500/5 border-blue-500/20">
                <div className="flex items-center justify-between gap-4">
                  <div className="text-center flex-1">
                    <p className="text-sm text-muted-foreground mb-1">{item.branches.name}</p>
                    <p className="text-2xl font-bold">{item.quantity - Number.parseInt(quantity)}</p>
                    <p className="text-xs text-muted-foreground">unidades restantes</p>
                  </div>
                  <ArrowRight className="h-6 w-6 text-blue-500 flex-shrink-0" />
                  <div className="text-center flex-1">
                    <p className="text-sm text-muted-foreground mb-1">
                      {branches.find((b) => b.id === targetBranchId)?.name}
                    </p>
                    <p className="text-2xl font-bold text-blue-500">+{Number.parseInt(quantity)}</p>
                    <p className="text-xs text-muted-foreground">unidades recibidas</p>
                  </div>
                </div>
              </div>
            )}

          {/* Error message */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancelar
          </Button>
          <Button onClick={handleTransfer} disabled={loading || !targetBranchId || !quantity}>
            {loading ? "Transfiriendo..." : "Transferir Stock"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
