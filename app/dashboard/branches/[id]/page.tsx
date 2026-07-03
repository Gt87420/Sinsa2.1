import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Building2, MapPin, Phone, Users, Package, TrendingUp } from "lucide-react"
import Link from "next/link"
import { Separator } from "@/components/ui/separator"

interface BranchDetailsPageProps {
  params: {
    id: string
  }
}

export default async function BranchDetailsPage({ params }: BranchDetailsPageProps) {
  const supabase = await createClient()

  // Obtener información de la sucursal
  const { data: branch, error: branchError } = await supabase.from("branches").select("*").eq("id", params.id).single()

  if (branchError || !branch) {
    notFound()
  }

  // Obtener estadísticas de la sucursal
  const { count: employeeCount } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true })
    .eq("branch_id", params.id)

  const { count: productCount } = await supabase
    .from("inventory")
    .select("*", { count: "exact", head: true })
    .eq("branch_id", params.id)

  const { data: salesData } = await supabase
    .from("sales")
    .select("total")
    .eq("branch_id", params.id)
    .gte("created_at", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())

  const totalSales = salesData?.reduce((sum, sale) => sum + (sale.total || 0), 0) || 0

  // Obtener empleados de la sucursal
  const { data: employees } = await supabase
    .from("profiles")
    .select("full_name, email, role")
    .eq("branch_id", params.id)
    .order("full_name")

  // Obtener productos con bajo stock
  const { data: lowStockProducts } = await supabase
    .from("inventory")
    .select("product_id, quantity, products(name, sku)")
    .eq("branch_id", params.id)
    .lt("quantity", 10)
    .order("quantity", { ascending: true })
    .limit(5)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/branches">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-semibold text-foreground">{branch.name}</h1>
            {branch.is_headquarters && <Badge className="bg-primary/10 text-primary">Casa Matriz</Badge>}
          </div>
          <p className="text-muted-foreground mt-1">Información detallada de la sucursal</p>
        </div>
      </div>

      {/* Información General */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Información General
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Código</p>
              <p className="text-lg font-mono">{branch.code}</p>
            </div>
            <Separator />
            <div>
              <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Dirección
              </p>
              <p className="text-base mt-1">{branch.address}</p>
            </div>
            <Separator />
            <div>
              <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Phone className="h-4 w-4" />
                Teléfono
              </p>
              <p className="text-base mt-1">{branch.phone}</p>
            </div>
            {branch.subdomain && (
              <>
                <Separator />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Subdominio</p>
                  <p className="text-base mt-1 font-mono">{branch.subdomain}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Estadísticas */}
        <Card>
          <CardHeader>
            <CardTitle>Estadísticas</CardTitle>
            <CardDescription>Resumen de actividad de los últimos 30 días</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <Users className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Empleados</p>
                  <p className="text-2xl font-bold">{employeeCount || 0}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-500/10 rounded-lg">
                  <Package className="h-5 w-5 text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Productos en Inventario</p>
                  <p className="text-2xl font-bold">{productCount || 0}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-500/10 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-purple-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Ventas (30 días)</p>
                  <p className="text-2xl font-bold">C$ {totalSales.toLocaleString()}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Empleados */}
      <Card>
        <CardHeader>
          <CardTitle>Empleados</CardTitle>
          <CardDescription>Personal asignado a esta sucursal</CardDescription>
        </CardHeader>
        <CardContent>
          {employees && employees.length > 0 ? (
            <div className="space-y-3">
              {employees.map((employee, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div>
                    <p className="font-medium">{employee.full_name}</p>
                    <p className="text-sm text-muted-foreground">{employee.email}</p>
                  </div>
                  <Badge variant="outline">{employee.role}</Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">No hay empleados asignados</p>
          )}
        </CardContent>
      </Card>

      {/* Productos con Bajo Stock */}
      {lowStockProducts && lowStockProducts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-orange-500">Productos con Bajo Stock</CardTitle>
            <CardDescription>Productos con menos de 10 unidades en inventario</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {lowStockProducts.map((item: any, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-orange-500/5 rounded-lg border border-orange-500/20"
                >
                  <div>
                    <p className="font-medium">{item.products?.name}</p>
                    <p className="text-sm text-muted-foreground">SKU: {item.products?.sku}</p>
                  </div>
                  <Badge variant="destructive">{item.quantity} unidades</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
