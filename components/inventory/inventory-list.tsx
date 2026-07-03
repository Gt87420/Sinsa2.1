"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Edit, Trash2, ArrowRightLeft, Package, TrendingDown, TrendingUp, AlertTriangle, Filter } from "lucide-react"
import { createBrowserClient } from "@supabase/ssr"
import { useUserRole } from "@/hooks/use-user-role"
import { hasPermission } from "@/lib/permissions"
import { EditInventoryDialog } from "./edit-inventory-dialog"
import { TransferInventoryDialog } from "./transfer-inventory-dialog"
import { useUserProfile } from "@/hooks/use-user-profile"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface InventoryItem {
  id: string
  quantity: number
  min_stock: number
  branch_id: string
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

const CATEGORIES = ["Pintura", "Electricidad", "Cemento y Concreto", "Herramientas Manuales", "Acabados"]

const fetchInventory = async (
  setInventory: React.Dispatch<React.SetStateAction<InventoryItem[]>>,
  setLoading: React.Dispatch<React.SetStateAction<boolean>>,
  isHeadquarters: boolean,
  branchId: string | null,
) => {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  let query = supabase
    .from("inventory")
    .select(`
      *,
      products(id, sku, name, category, price),
      branches(name)
    `)
    .order("created_at", { ascending: false })

  if (!isHeadquarters && branchId) {
    query = query.eq("branch_id", branchId)
  }

  const { data, error } = await query

  if (error) {
    console.error("Error fetching inventory:", error)
  } else {
    setInventory(data || [])
  }
  setLoading(false)
}

export function InventoryList() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const { role } = useUserRole()
  const { profile, isHeadquarters } = useUserProfile()
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null)
  const [transferDialogOpen, setTransferDialogOpen] = useState(false)
  const [transferItem, setTransferItem] = useState<InventoryItem | null>(null)

  useEffect(() => {
    if (!profile) return
    fetchInventory(setInventory, setLoading, isHeadquarters, profile.branch_id)
  }, [profile, isHeadquarters])

  const handleDelete = async (id: string) => {
    if (!confirm("¿Está seguro de eliminar este producto del inventario?")) return

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )

    const { error } = await supabase.from("inventory").delete().eq("id", id)

    if (error) {
      console.error("Error deleting inventory:", error)
      alert("Error al eliminar el producto")
    } else {
      setInventory(inventory.filter((item) => item.id !== id))
    }
  }

  const handleEdit = (item: InventoryItem) => {
    setSelectedItem(item)
    setEditDialogOpen(true)
  }

  const handleTransfer = (item: InventoryItem) => {
    setTransferItem(item)
    setTransferDialogOpen(true)
  }

  const filteredInventory = inventory.filter(
    (item) =>
      (item.products.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.products.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.products.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.branches.name.toLowerCase().includes(searchQuery.toLowerCase())) &&
      (selectedCategory === "all" || item.products.category === selectedCategory),
  )

  const getStockStatus = (stock: number, minStock: number) => {
    if (stock <= minStock * 0.5) {
      return {
        label: "Crítico",
        color: "bg-red-500/10 text-red-600 border-red-500/20",
        icon: AlertTriangle,
        iconColor: "text-red-500",
      }
    } else if (stock <= minStock) {
      return {
        label: "Bajo",
        color: "bg-orange-500/10 text-orange-600 border-orange-500/20",
        icon: TrendingDown,
        iconColor: "text-orange-500",
      }
    }
    return {
      label: "Normal",
      color: "bg-green-500/10 text-green-600 border-green-500/20",
      icon: TrendingUp,
      iconColor: "text-green-500",
    }
  }

  const criticalCount = inventory.filter((i) => i.quantity <= i.min_stock * 0.5).length
  const lowCount = inventory.filter((i) => i.quantity > i.min_stock * 0.5 && i.quantity <= i.min_stock).length

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Inventario de Productos</CardTitle>
          <CardDescription>Cargando productos...</CardDescription>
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
        {/* Header con estadísticas */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="border-l-4 border-l-primary">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Productos</p>
                  <p className="text-3xl font-bold">{inventory.length}</p>
                </div>
                <Package className="h-10 w-10 text-primary opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Stock Crítico</p>
                  <p className="text-3xl font-bold text-red-600">{criticalCount}</p>
                </div>
                <AlertTriangle className="h-10 w-10 text-red-500 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-orange-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Stock Bajo</p>
                  <p className="text-3xl font-bold text-orange-600">{lowCount}</p>
                </div>
                <TrendingDown className="h-10 w-10 text-orange-500 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Stock Normal</p>
                  <p className="text-3xl font-bold text-green-600">{inventory.length - criticalCount - lowCount}</p>
                </div>
                <TrendingUp className="h-10 w-10 text-green-500 opacity-20" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Búsqueda y Filtro */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="flex-1">
                <Input
                  placeholder="Buscar por nombre, SKU, categoría o sucursal..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-11"
                />
              </div>
              <div className="w-full sm:w-48">
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="h-11">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Todas las categorías" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas las categorías</SelectItem>
                    {CATEGORIES.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lista de productos */}
        <div className="space-y-3">
          {filteredInventory.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12 text-muted-foreground">
                {searchQuery || selectedCategory !== "all"
                  ? "No se encontraron productos"
                  : "No hay productos en inventario"}
              </CardContent>
            </Card>
          ) : (
            filteredInventory.map((item) => {
              const status = getStockStatus(item.quantity, item.min_stock)
              const StatusIcon = status.icon
              const stockPercentage = (item.quantity / item.min_stock) * 100

              return (
                <Card key={item.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-4">
                      {/* Icono de estado */}
                      <div className={`p-3 rounded-lg ${status.color} border`}>
                        <StatusIcon className={`h-6 w-6 ${status.iconColor}`} />
                      </div>

                      {/* Información del producto */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg">{item.products.name}</h3>
                            <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground flex-wrap">
                              <span className="font-mono">{item.products.sku}</span>
                              <span>•</span>
                              <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded-md text-xs font-medium">
                                {item.products.category}
                              </span>
                              {isHeadquarters && (
                                <>
                                  <span>•</span>
                                  <span>{item.branches.name}</span>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="text-right">
                            <p className="text-2xl font-bold">C$ {item.products.price.toFixed(2)}</p>
                          </div>
                        </div>

                        {/* Barra de stock */}
                        <div className="mt-4 space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-medium">
                              Stock: <span className="text-lg font-bold">{item.quantity}</span> / {item.min_stock}{" "}
                              mínimo
                            </span>
                            <Badge variant="outline" className={`${status.color} border`}>
                              {status.label}
                            </Badge>
                          </div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all ${
                                stockPercentage <= 50
                                  ? "bg-red-500"
                                  : stockPercentage <= 100
                                    ? "bg-orange-500"
                                    : "bg-green-500"
                              }`}
                              style={{ width: `${Math.min(stockPercentage, 100)}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Acciones */}
                      <div className="flex flex-col gap-2">
                        {hasPermission(role, "inventory", "canEdit") && (
                          <Button variant="outline" size="sm" onClick={() => handleEdit(item)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Editar
                          </Button>
                        )}
                        {hasPermission(role, "inventory", "canEdit") && (
                          <Button variant="outline" size="sm" onClick={() => handleTransfer(item)}>
                            <ArrowRightLeft className="h-4 w-4 mr-2" />
                            Transferir
                          </Button>
                        )}
                        {hasPermission(role, "inventory", "canDelete") && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(item.id)}
                            className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Eliminar
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })
          )}
        </div>
      </div>

      <EditInventoryDialog
        item={selectedItem}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onSuccess={fetchInventory}
      />

      <TransferInventoryDialog
        item={transferItem}
        open={transferDialogOpen}
        onOpenChange={setTransferDialogOpen}
        onSuccess={() => fetchInventory(setInventory, setLoading, isHeadquarters, profile?.branch_id || null)}
      />
    </>
  )
}
