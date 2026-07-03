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
import { useUserProfile } from "@/hooks/use-user-profile"
import { Plus, Trash2 } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface NewSaleDialogProps {
  children: React.ReactNode
}

interface Branch {
  id: string
  name: string
}

interface Product {
  id: string
  name: string
  price: number
  stock: number
  inventoryId: string
}

interface SaleItem {
  productId: string
  productName: string
  quantity: number
  unitPrice: number
  subtotal: number
  inventoryId: string
}

const CATEGORIES = ["Pintura", "Electricidad", "Cemento y Concreto", "Herramientas Manuales", "Acabados"]

export function NewSaleDialog({ children }: NewSaleDialogProps) {
  const [open, setOpen] = useState(false)
  const [branches, setBranches] = useState<Branch[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [saleItems, setSaleItems] = useState<SaleItem[]>([])
  const { profile, isHeadquarters } = useUserProfile()
  const [formData, setFormData] = useState({
    customerName: "Cliente General",
    customerId: "",
    paymentMethod: "",
    branchId: "",
  })
  const [selectedCategory, setSelectedCategory] = useState("")
  const [selectedProduct, setSelectedProduct] = useState("")
  const [quantity, setQuantity] = useState(1)
  const [saving, setSaving] = useState(false)
  const [paymentPercentage, setPaymentPercentage] = useState(100)

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      )

      const { data: branchData } = await supabase.from("branches").select("id, name").order("name")
      if (branchData) setBranches(branchData)

      if (formData.branchId && selectedCategory) {
        const { data: inventoryData } = await supabase
          .from("inventory")
          .select(`
            id,
            quantity,
            product_id,
            products (
              id,
              name,
              price,
              category
            )
          `)
          .eq("branch_id", formData.branchId)
          .eq("products.category", selectedCategory)
          .gt("quantity", 0)
          .order("products(name)")

        if (inventoryData) {
          const productsWithStock = inventoryData
            .filter((item) => item.products)
            .map((item) => ({
              id: item.products.id,
              name: item.products.name,
              price: Number(item.products.price),
              stock: item.quantity,
              inventoryId: item.id,
            }))
          setProducts(productsWithStock)
        }
      } else {
        setProducts([])
      }
    }

    if (open) {
      fetchData()
    }
  }, [open, formData.branchId, selectedCategory])

  useEffect(() => {
    if (profile && !isHeadquarters && profile.branch_id) {
      setFormData((prev) => ({ ...prev, branchId: profile.branch_id }))
    }
  }, [profile, isHeadquarters])

  const handleAddProduct = () => {
    if (!selectedProduct || quantity <= 0) return

    const product = products.find((p) => p.id === selectedProduct)
    if (!product) return

    if (quantity > product.stock) {
      alert(`Solo hay ${product.stock} unidades disponibles`)
      return
    }

    const existingItem = saleItems.find((item) => item.productId === selectedProduct)
    if (existingItem) {
      setSaleItems(
        saleItems.map((item) =>
          item.productId === selectedProduct
            ? {
                ...item,
                quantity: item.quantity + quantity,
                subtotal: (item.quantity + quantity) * item.unitPrice,
              }
            : item,
        ),
      )
    } else {
      setSaleItems([
        ...saleItems,
        {
          productId: product.id,
          productName: product.name,
          quantity,
          unitPrice: product.price,
          subtotal: quantity * product.price,
          inventoryId: product.inventoryId,
        },
      ])
    }

    setSelectedProduct("")
    setQuantity(1)
  }

  const handleRemoveProduct = (productId: string) => {
    setSaleItems(saleItems.filter((item) => item.productId !== productId))
  }

  const subtotal = saleItems.reduce((sum, item) => sum + item.subtotal, 0)
  const tax = subtotal * 0.15
  const total = subtotal + tax

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (saleItems.length === 0) {
      alert("Debe agregar al menos un producto a la venta")
      return
    }

    setSaving(true)

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      alert("Debe iniciar sesión para registrar ventas")
      setSaving(false)
      return
    }

    const invoiceNumber = `INV-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000000)
      .toString()
      .padStart(6, "0")}`

    const paidAmount = total * (paymentPercentage / 100)
    const pendingAmount = total - paidAmount
    const paymentStatus = paymentPercentage === 100 ? "paid" : paymentPercentage >= 50 ? "partial" : "pending"

    const { data: saleData, error: saleError } = await supabase
      .from("sales")
      .insert({
        invoice_number: invoiceNumber,
        customer_name: formData.customerName,
        customer_id: formData.customerId || null,
        subtotal: subtotal,
        tax: tax,
        discount: 0,
        total: total,
        payment_method: formData.paymentMethod,
        branch_id: formData.branchId,
        cashier_id: user.id,
        sale_date: new Date().toISOString(),
        status: "completado",
        payment_status: paymentStatus,
        paid_amount: paidAmount,
        pending_amount: pendingAmount,
      })
      .select()
      .single()

    if (saleError) {
      console.error("Error creating sale:", saleError)
      alert("Error al registrar la venta: " + saleError.message)
      setSaving(false)
      return
    }

    if (paymentPercentage > 0) {
      const { error: paymentError } = await supabase.from("sale_payments").insert({
        sale_id: saleData.id,
        amount_paid: paidAmount,
        payment_method: formData.paymentMethod,
        received_by: user.id,
        payment_date: new Date().toISOString(),
      })

      if (paymentError) {
        console.error("Error creating payment record:", paymentError)
      }
    }

    for (const item of saleItems) {
      const { data: currentInventory } = await supabase
        .from("inventory")
        .select("quantity")
        .eq("id", item.inventoryId)
        .single()

      if (currentInventory) {
        const newQuantity = currentInventory.quantity - item.quantity
        const { error: stockError } = await supabase
          .from("inventory")
          .update({ quantity: newQuantity })
          .eq("id", item.inventoryId)

        if (stockError) {
          console.error("Error updating stock:", stockError)
        }
      }
    }

    setSaving(false)
    setOpen(false)
    setSaleItems([])
    setFormData({ customerName: "Cliente General", customerId: "", paymentMethod: "", branchId: "" })
    setSelectedCategory("")
    setSelectedProduct("")
    window.location.reload()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Registrar Nueva Venta</DialogTitle>
          <DialogDescription>Complete la información de la transacción de venta</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="customer">Cliente</Label>
              <Input
                id="customer"
                value={formData.customerName}
                onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                placeholder="Nombre del cliente"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="customerId">Cédula/RUC (Opcional)</Label>
              <Input
                id="customerId"
                value={formData.customerId}
                onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                placeholder="001-010180-0001A"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="branch">Sucursal</Label>
              <Select
                value={formData.branchId}
                onValueChange={(value) => setFormData({ ...formData, branchId: value })}
                disabled={!isHeadquarters}
              >
                <SelectTrigger>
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
              {!isHeadquarters && (
                <p className="text-xs text-muted-foreground">Sucursal bloqueada según su asignación</p>
              )}
            </div>

            {formData.branchId && (
              <>
                <div className="border-t pt-4">
                  <div className="grid gap-2">
                    <Label htmlFor="category">Seleccionar Categoría</Label>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccione una categoría de productos" />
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
                </div>

                {selectedCategory && (
                  <>
                    <div className="border-t pt-4">
                      <Label className="text-base font-semibold">Productos</Label>
                      <div className="grid grid-cols-[1fr_100px_auto] gap-2 mt-2">
                        <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccione un producto" />
                          </SelectTrigger>
                          <SelectContent>
                            {products.length > 0 ? (
                              products.map((product) => (
                                <SelectItem key={product.id} value={product.id}>
                                  {product.name} - C$ {product.price.toFixed(2)} ({product.stock} disponibles)
                                </SelectItem>
                              ))
                            ) : (
                              <SelectItem value="no-products" disabled>
                                No hay productos disponibles
                              </SelectItem>
                            )}
                          </SelectContent>
                        </Select>
                        <Input
                          type="number"
                          min="1"
                          value={quantity}
                          onChange={(e) => setQuantity(Number.parseInt(e.target.value) || 1)}
                          placeholder="Cant."
                        />
                        <Button type="button" onClick={handleAddProduct} size="icon">
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {saleItems.length > 0 && (
                      <div className="border rounded-md">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Producto</TableHead>
                              <TableHead className="text-right">Cant.</TableHead>
                              <TableHead className="text-right">Precio</TableHead>
                              <TableHead className="text-right">Subtotal</TableHead>
                              <TableHead className="w-[50px]"></TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {saleItems.map((item) => (
                              <TableRow key={item.productId}>
                                <TableCell>{item.productName}</TableCell>
                                <TableCell className="text-right">{item.quantity}</TableCell>
                                <TableCell className="text-right">C$ {item.unitPrice.toFixed(2)}</TableCell>
                                <TableCell className="text-right">C$ {item.subtotal.toFixed(2)}</TableCell>
                                <TableCell>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleRemoveProduct(item.productId)}
                                  >
                                    <Trash2 className="h-4 w-4 text-red-500" />
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}

                    {saleItems.length > 0 && (
                      <div className="border-t pt-4 space-y-4">
                        <div className="grid gap-2">
                          <Label>Porcentaje de Pago</Label>
                          <div className="space-y-3">
                            <div className="grid grid-cols-4 gap-2">
                              <Button
                                type="button"
                                variant={paymentPercentage === 50 ? "default" : "outline"}
                                onClick={() => setPaymentPercentage(50)}
                              >
                                50%
                              </Button>
                              <Button
                                type="button"
                                variant={paymentPercentage === 75 ? "default" : "outline"}
                                onClick={() => setPaymentPercentage(75)}
                              >
                                75%
                              </Button>
                              <Button
                                type="button"
                                variant={paymentPercentage === 100 ? "default" : "outline"}
                                onClick={() => setPaymentPercentage(100)}
                              >
                                100%
                              </Button>
                              <Input
                                type="number"
                                min="50"
                                max="100"
                                value={paymentPercentage}
                                onChange={(e) =>
                                  setPaymentPercentage(Math.max(50, Number(e.target.value)))
                                }
                                className="text-center"
                              />
                            </div>
                            <p className="text-xs text-muted-foreground">
                              Mínimo 50% de la venta debe ser pagado
                            </p>
                          </div>
                        </div>

                        <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-foreground">
                              Monto a Pagar ({paymentPercentage}%):
                            </span>
                            <span className="font-semibold text-primary">
                              C$ {(total * paymentPercentage / 100).toFixed(2)}
                            </span>
                          </div>
                          {paymentPercentage < 100 && (
                            <div className="flex justify-between text-sm">
                              <span className="text-foreground">Saldo Pendiente:</span>
                              <span className="font-semibold text-orange-600">
                                C$ {(total * (100 - paymentPercentage) / 100).toFixed(2)}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Subtotal:</span>
                            <span>C$ {subtotal.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>IVA (15%):</span>
                            <span>C$ {tax.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-lg font-semibold">
                            <span>Total:</span>
                            <span>C$ {total.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </>
            )}

            <div className="grid gap-2">
              <Label htmlFor="payment">Método de Pago</Label>
              <Select
                value={formData.paymentMethod}
                onValueChange={(value) => setFormData({ ...formData, paymentMethod: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccione método de pago" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Efectivo">Efectivo</SelectItem>
                  <SelectItem value="Tarjeta">Tarjeta</SelectItem>
                  <SelectItem value="Transferencia">Transferencia</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={saving}>
              Cancelar
            </Button>
            <Button type="submit" className="bg-primary hover:bg-primary/90" disabled={saving}>
              {saving ? "Guardando..." : "Registrar Venta"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
