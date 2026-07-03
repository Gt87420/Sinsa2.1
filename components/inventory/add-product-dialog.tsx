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
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createBrowserClient } from "@supabase/ssr"
import { logAudit } from "@/lib/audit-logger"
import { Package, Hash, Tag, DollarSign, TrendingUp, Warehouse, Building2 } from "lucide-react"

interface AddProductDialogProps {
  children: React.ReactNode
}

interface Branch {
  id: string
  name: string
}

export function AddProductDialog({ children }: AddProductDialogProps) {
  const [open, setOpen] = useState(false)
  const [branches, setBranches] = useState<Branch[]>([])
  const [userProfile, setUserProfile] = useState<{ role: string; branch_id: string | null } | null>(null)
  const [formData, setFormData] = useState({
    sku: "",
    name: "",
    category: "",
    stock: "",
    minStock: "",
    price: "",
    cost: "",
    branchId: "",
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      )

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        const { data: profile } = await supabase.from("profiles").select("role, branch_id").eq("id", user.id).single()

        if (profile) {
          setUserProfile(profile)
          if (profile.role === "Cajero" && profile.branch_id) {
            setFormData((prev) => ({ ...prev, branchId: profile.branch_id }))
          }
        }
      }

      if (userProfile?.role === "Administrador" || userProfile?.role === "Supervisor") {
        const { data } = await supabase.from("branches").select("id, name").order("name")
        if (data) setBranches(data)
      } else if (userProfile?.branch_id) {
        const { data } = await supabase.from("branches").select("id, name").eq("id", userProfile.branch_id).single()
        if (data) setBranches([data])
      }
    }

    fetchData()
  }, [userProfile?.role, userProfile?.branch_id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )

    console.log("[v0] Starting product creation with data:", {
      sku: formData.sku,
      name: formData.name,
      branchId: formData.branchId,
    })

    const {
      data: { user },
    } = await supabase.auth.getUser()
    console.log("[v0] Current user:", user?.id)

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, full_name, role, branch_id")
      .eq("id", user?.id)
      .single()

    if (profileError) {
      console.error("[v0] Error fetching user profile:", profileError)
      alert("Error al obtener el perfil del usuario: " + profileError.message)
      setSaving(false)
      return
    }

    console.log("[v0] User profile:", profile)

    if (!profile.role) {
      alert("Tu perfil no tiene un rol asignado. Contacta al administrador.")
      setSaving(false)
      return
    }

    if (!profile.branch_id) {
      alert("Tu perfil no tiene una sucursal asignada. Contacta al administrador.")
      setSaving(false)
      return
    }

    if (profile.role === "Cajero" && formData.branchId !== profile.branch_id) {
      alert("Los cajeros solo pueden agregar productos a su propia sucursal.")
      setSaving(false)
      return
    }

    if (!formData.branchId) {
      alert("Debe seleccionar una sucursal.")
      setSaving(false)
      return
    }

    const { data: existingProduct, error: checkError } = await supabase
      .from("products")
      .select("id, name")
      .eq("sku", formData.sku)
      .maybeSingle()

    if (checkError) {
      console.error("[v0] Error checking existing product:", checkError)
      alert("Error al verificar el producto: " + checkError.message)
      setSaving(false)
      return
    }

    if (existingProduct) {
      console.log("[v0] Product exists, checking inventory:", existingProduct.id)

      const { data: existingInventory, error: inventoryCheckError } = await supabase
        .from("inventory")
        .select("id, quantity")
        .eq("product_id", existingProduct.id)
        .eq("branch_id", formData.branchId)
        .maybeSingle()

      if (inventoryCheckError) {
        console.error("[v0] Error checking inventory:", inventoryCheckError)
        alert("Error al verificar el inventario: " + inventoryCheckError.message)
        setSaving(false)
        return
      }

      if (existingInventory) {
        console.log("[v0] Updating existing inventory:", existingInventory.id)

        const { error: updateError } = await supabase
          .from("inventory")
          .update({
            quantity: existingInventory.quantity + Number.parseInt(formData.stock),
          })
          .eq("id", existingInventory.id)

        if (updateError) {
          console.error("[v0] Error updating inventory:", updateError)
          alert("Error al actualizar el inventario: " + updateError.message)
        } else {
          await logAudit({
            actionType: "update",
            module: "inventory",
            entityType: "product",
            entityId: existingProduct.id,
            entityName: existingProduct.name,
            description: `Inventario actualizado para producto existente: ${existingProduct.name} (SKU: ${formData.sku})`,
            metadata: {
              sku: formData.sku,
              addedStock: formData.stock,
            },
          })
          setOpen(false)
          setFormData({ sku: "", name: "", category: "", stock: "", minStock: "", price: "", cost: "", branchId: "" })
          window.location.reload()
        }
      } else {
        console.log("[v0] Creating new inventory for existing product")

        const { error: inventoryError } = await supabase.from("inventory").insert({
          product_id: existingProduct.id,
          branch_id: formData.branchId,
          quantity: Number.parseInt(formData.stock),
          min_stock: Number.parseInt(formData.minStock),
          max_stock: Number.parseInt(formData.stock) * 2,
        })

        if (inventoryError) {
          console.error("[v0] Error creating inventory:", inventoryError)
          alert("Error al crear el inventario: " + inventoryError.message)
        } else {
          await logAudit({
            actionType: "create",
            module: "inventory",
            entityType: "product",
            entityId: existingProduct.id,
            entityName: existingProduct.name,
            description: `Inventario agregado para producto existente: ${existingProduct.name} (SKU: ${formData.sku})`,
            metadata: {
              sku: formData.sku,
              stock: formData.stock,
            },
          })
          setOpen(false)
          setFormData({ sku: "", name: "", category: "", stock: "", minStock: "", price: "", cost: "", branchId: "" })
          window.location.reload()
        }
      }
      setSaving(false)
      return
    }

    console.log("[v0] Creating new product")

    const { data: product, error: productError } = await supabase
      .from("products")
      .insert({
        sku: formData.sku,
        name: formData.name,
        category: formData.category,
        price: Number.parseFloat(formData.price),
        cost: Number.parseFloat(formData.cost),
      })
      .select()
      .single()

    if (productError) {
      console.error("[v0] Error creating product:", productError)
      console.error("[v0] Product error details:", {
        code: productError.code,
        message: productError.message,
        details: productError.details,
        hint: productError.hint,
      })
      alert("Error al crear el producto: " + productError.message)
      setSaving(false)
      return
    }

    console.log("[v0] Product created successfully, creating inventory:", product.id)

    console.log("[v0] Attempting to insert inventory with:", {
      product_id: product.id,
      branch_id: formData.branchId,
      quantity: Number.parseInt(formData.stock),
      min_stock: Number.parseInt(formData.minStock),
      max_stock: Number.parseInt(formData.stock) * 2,
      user_role: profile.role,
      user_branch_id: profile.branch_id,
    })

    const { error: inventoryError } = await supabase.from("inventory").insert({
      product_id: product.id,
      branch_id: formData.branchId,
      quantity: Number.parseInt(formData.stock),
      min_stock: Number.parseInt(formData.minStock),
      max_stock: Number.parseInt(formData.stock) * 2,
    })

    if (inventoryError) {
      console.error("[v0] Error creating inventory:", inventoryError)
      console.error("[v0] Inventory error details:", {
        code: inventoryError.code,
        message: inventoryError.message,
        details: inventoryError.details,
        hint: inventoryError.hint,
      })
      alert("Error al crear el inventario: " + inventoryError.message)
    } else {
      console.log("[v0] Inventory created successfully")

      await logAudit({
        actionType: "create",
        module: "inventory",
        entityType: "product",
        entityId: product.id,
        entityName: formData.name,
        description: `Producto creado: ${formData.name} (SKU: ${formData.sku})`,
        metadata: {
          sku: formData.sku,
          category: formData.category,
          stock: formData.stock,
          price: formData.price,
        },
      })

      setOpen(false)
      setFormData({ sku: "", name: "", category: "", stock: "", minStock: "", price: "", cost: "", branchId: "" })
      window.location.reload()
    }

    setSaving(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[650px] p-0 gap-0 overflow-hidden">
        <DialogHeader className="px-8 pt-8 pb-6 bg-gradient-to-br from-primary/5 via-secondary/5 to-transparent border-b">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-primary to-primary/80 text-white shadow-lg shadow-primary/20">
              <Package className="h-6 w-6" />
            </div>
            <div>
              <DialogTitle className="text-2xl font-bold">Agregar Nuevo Producto</DialogTitle>
              <DialogDescription className="text-muted-foreground mt-1">
                Complete la información para registrar un nuevo producto
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="px-8 py-6 space-y-6 max-h-[60vh] overflow-y-auto">
            {/* Product Information Section */}
            <div className="space-y-4 p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100/50 border border-slate-200">
              <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Tag className="h-4 w-4" />
                Información del Producto
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="sku" className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                    <Hash className="h-3 w-3" />
                    SKU
                  </Label>
                  <Input
                    id="sku"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    placeholder="LC-001234"
                    className="h-11 rounded-xl border-slate-300 bg-white focus:border-primary focus:ring-primary/20"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category" className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                    <Tag className="h-3 w-3" />
                    Categoría
                  </Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                  >
                    <SelectTrigger className="h-11 rounded-xl border-slate-300 bg-white">
                      <SelectValue placeholder="Seleccione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pintura">Pintura</SelectItem>
                      <SelectItem value="Electricidad">Electricidad</SelectItem>
                      <SelectItem value="Cemento y Concreto">Cemento y Concreto</SelectItem>
                      <SelectItem value="Herramientas Manuales">Herramientas Manuales</SelectItem>
                      <SelectItem value="Acabados">Acabados</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="name" className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                  <Package className="h-3 w-3" />
                  Nombre del Producto
                </Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Arroz Premium 5lb"
                  className="h-11 rounded-xl border-slate-300 bg-white focus:border-primary focus:ring-primary/20"
                  required
                />
              </div>
            </div>

            {/* Pricing Section */}
            <div className="space-y-4 p-5 rounded-2xl bg-gradient-to-br from-green-50 to-emerald-100/50 border border-green-200">
              <h3 className="text-sm font-semibold text-green-700 flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Precios
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cost" className="text-xs font-medium text-green-600 flex items-center gap-1.5">
                    <TrendingUp className="h-3 w-3" />
                    Costo (C$)
                  </Label>
                  <Input
                    id="cost"
                    type="number"
                    step="0.01"
                    value={formData.cost}
                    onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                    placeholder="100.00"
                    className="h-11 rounded-xl border-green-300 bg-white focus:border-primary focus:ring-primary/20"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price" className="text-xs font-medium text-green-600 flex items-center gap-1.5">
                    <DollarSign className="h-3 w-3" />
                    Precio (C$)
                  </Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="125.50"
                    className="h-11 rounded-xl border-green-300 bg-white focus:border-primary focus:ring-primary/20"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Inventory Section */}
            <div className="space-y-4 p-5 rounded-2xl bg-gradient-to-br from-orange-50 to-amber-100/50 border border-orange-200">
              <h3 className="text-sm font-semibold text-orange-700 flex items-center gap-2">
                <Warehouse className="h-4 w-4" />
                Inventario
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="stock" className="text-xs font-medium text-orange-600 flex items-center gap-1.5">
                    <Package className="h-3 w-3" />
                    Stock Inicial
                  </Label>
                  <Input
                    id="stock"
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    placeholder="100"
                    className="h-11 rounded-xl border-orange-300 bg-white focus:border-secondary focus:ring-secondary/20"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="minStock" className="text-xs font-medium text-orange-600 flex items-center gap-1.5">
                    <TrendingUp className="h-3 w-3" />
                    Stock Mínimo
                  </Label>
                  <Input
                    id="minStock"
                    type="number"
                    value={formData.minStock}
                    onChange={(e) => setFormData({ ...formData, minStock: e.target.value })}
                    placeholder="50"
                    className="h-11 rounded-xl border-orange-300 bg-white focus:border-secondary focus:ring-secondary/20"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="branch" className="text-xs font-medium text-orange-600 flex items-center gap-1.5">
                  <Building2 className="h-3 w-3" />
                  Sucursal
                </Label>
                <Select
                  value={formData.branchId}
                  onValueChange={(value) => setFormData({ ...formData, branchId: value })}
                  disabled={userProfile?.role === "Cajero"}
                >
                  <SelectTrigger className="h-11 rounded-xl border-orange-300 bg-white">
                    <SelectValue placeholder="Seleccione una sucursal" />
                  </SelectTrigger>
                  <SelectContent>
                    {branches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id}>
                        {branch.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter className="px-8 py-6 border-t bg-slate-50/50 flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={saving}
              className="flex-1 h-12 rounded-xl border-2 hover:bg-slate-100 font-medium"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={saving}
              className="flex-1 h-12 rounded-xl bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 text-white font-semibold shadow-lg shadow-primary/20"
            >
              {saving ? "Guardando..." : "Agregar Producto"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
