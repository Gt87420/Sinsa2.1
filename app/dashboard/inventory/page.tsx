"use client"

import { InventoryList } from "@/components/inventory/inventory-list"
import { InventoryStats } from "@/components/inventory/inventory-stats"
import { AddProductDialog } from "@/components/inventory/add-product-dialog"
import { Button } from "@/components/ui/button"
import { PackagePlus } from "lucide-react"
import { useUserRole } from "@/hooks/use-user-role"
import { hasPermission } from "@/lib/permissions"

export default function InventoryPage() {
  const { role } = useUserRole()
  const canCreate = hasPermission(role, "inventory", "canCreate")

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">Gestión de Inventario</h1>
          <p className="text-muted-foreground mt-1">Control de productos en todas las sucursales</p>
        </div>
        {canCreate && (
          <AddProductDialog>
            <Button className="bg-primary hover:bg-primary/90">
              <PackagePlus className="mr-2 h-4 w-4" />
              Agregar Producto
            </Button>
          </AddProductDialog>
        )}
      </div>

      <InventoryStats />
      <InventoryList />
    </div>
  )
}
