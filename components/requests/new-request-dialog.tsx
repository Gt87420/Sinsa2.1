"use client"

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
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { createBrowserClient } from "@/lib/supabase/client"
import { useBranch } from "@/contexts/branch-context"
import { Plus, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Branch {
  id: string
  name: string
  code: string
}

interface Product {
  id: string
  name: string
  sku: string
  category: string
}

interface RequestItem {
  product_id: string
  quantity: number
}

interface NewRequestDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

const CATEGORIES = ["Pintura", "Electricidad", "Cemento y Concreto", "Herramientas Manuales", "Acabados"]

export function NewRequestDialog({ open, onOpenChange, onSuccess }: NewRequestDialogProps) {
  const [branches, setBranches] = useState<Branch[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [supplyingBranchId, setSupplyingBranchId] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("")
  const [notes, setNotes] = useState("")
  const [items, setItems] = useState<RequestItem[]>([{ product_id: "", quantity: 1 }])
  const [loading, setLoading] = useState(false)
  const { selectedBranch } = useBranch()
  const { toast } = useToast()
  const supabase = createBrowserClient()

  useEffect(() => {
    if (open) {
      fetchBranches()
    }
  }, [open])

  useEffect(() => {
    if (selectedCategory) {
      fetchProducts()
    } else {
      setProducts([])
    }
  }, [selectedCategory])

  async function fetchBranches() {
    const { data } = await supabase
      .from("branches")
      .select("id, name, code")
      .neq("id", selectedBranch?.id || "")
      .order("name")
    setBranches(data || [])
  }

  async function fetchProducts() {
    if (!selectedCategory) return

    const { data } = await supabase
      .from("products")
      .select("id, name, sku, category")
      .eq("category", selectedCategory)
      .order("name")
    setProducts(data || [])
  }

  function addItem() {
    setItems([...items, { product_id: "", quantity: 1 }])
  }

  function removeItem(index: number) {
    setItems(items.filter((_, i) => i !== index))
  }

  function updateItem(index: number, field: keyof RequestItem, value: string | number) {
    const newItems = [...items]
    newItems[index] = { ...newItems[index], [field]: value }
    setItems(newItems)
  }

  async function handleSubmit() {
    if (!supplyingBranchId || !selectedCategory || items.some((item) => !item.product_id || item.quantity <= 0)) {
      toast({
        title: "Error",
        description: "Complete todos los campos requeridos",
        variant: "destructive",
      })
      return
    }

    try {
      setLoading(true)

      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("No user found")

      const requestNumber = `REQ-${Date.now()}`

      const { data: request, error: requestError } = await supabase
        .from("branch_requests")
        .insert({
          request_number: requestNumber,
          requesting_branch_id: selectedBranch?.id,
          supplying_branch_id: supplyingBranchId,
          requested_by: user.id,
          notes,
          status: "Pendiente",
        })
        .select()
        .single()

      if (requestError) throw requestError

      const { error: itemsError } = await supabase.from("branch_request_items").insert(
        items.map((item) => ({
          request_id: request.id,
          product_id: item.product_id,
          quantity_requested: item.quantity,
        })),
      )

      if (itemsError) throw itemsError

      toast({
        title: "Solicitud creada",
        description: `Solicitud ${requestNumber} creada exitosamente`,
      })

      onSuccess()
      onOpenChange(false)
    } catch (error) {
      console.error("Error creating request:", error)
      toast({
        title: "Error",
        description: "No se pudo crear la solicitud",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nueva Solicitud de Productos</DialogTitle>
          <DialogDescription>Solicite productos de otra sucursal para {selectedBranch?.name}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="supplying-branch">Sucursal Proveedora *</Label>
            <Select value={supplyingBranchId} onValueChange={setSupplyingBranchId}>
              <SelectTrigger id="supplying-branch">
                <SelectValue placeholder="Seleccione sucursal" />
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

          <div className="space-y-2">
            <Label htmlFor="category">Categoría de Productos *</Label>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger id="category">
                <SelectValue placeholder="Seleccione una categoría" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedCategory && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Productos Solicitados *</Label>
                <Button type="button" variant="outline" size="sm" onClick={addItem}>
                  <Plus className="h-4 w-4 mr-1" />
                  Agregar producto
                </Button>
              </div>

              <div className="space-y-3">
                {items.map((item, index) => (
                  <div key={index} className="flex gap-2 items-start">
                    <div className="flex-1">
                      <Select value={item.product_id} onValueChange={(value) => updateItem(index, "product_id", value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccione producto" />
                        </SelectTrigger>
                        <SelectContent>
                          {products.map((product) => (
                            <SelectItem key={product.id} value={product.id}>
                              {product.name} ({product.sku})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="w-24">
                      <Input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, "quantity", Number.parseInt(e.target.value) || 1)}
                        placeholder="Cant."
                      />
                    </div>
                    {items.length > 1 && (
                      <Button type="button" variant="ghost" size="icon" onClick={() => removeItem(index)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="notes">Notas (opcional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Información adicional sobre la solicitud"
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? "Creando..." : "Crear Solicitud"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
