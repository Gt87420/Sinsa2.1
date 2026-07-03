import { ReportFilters } from "@/components/reports/report-filters"
import { SalesChart } from "@/components/reports/sales-chart"
import { BranchComparison } from "@/components/reports/branch-comparison"
import { TopProducts } from "@/components/reports/top-products"
import { SalesDetailedReport } from "@/components/reports/sales-detailed-report"
import { DailyMonthlyReports } from "@/components/reports/daily-monthly-reports"
import { InventoryMovementReport } from "@/components/reports/inventory-movement-report"
import { TrendingUp, TrendingDown, DollarSign, Package, ShoppingCart, BarChart3, CreditCard } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"

export default async function ReportsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: profile } = await supabase.from("profiles").select("branch_id, role").eq("id", user?.id).single()

  const isAdmin = profile?.role === "Administrador"

  // Get last 30 days of sales data for the chart
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  let salesQuery = supabase
    .from("sales")
    .select("sale_date, total")
    .gte("sale_date", thirtyDaysAgo.toISOString())
    .order("sale_date", { ascending: true })

  if (!isAdmin && profile?.branch_id) {
    salesQuery = salesQuery.eq("branch_id", profile.branch_id)
  }

  const { data: salesData } = await salesQuery

  let returnsQuery = supabase
    .from("returns")
    .select("return_date, refund_amount")
    .gte("return_date", thirtyDaysAgo.toISOString())
    .order("return_date", { ascending: true })

  if (!isAdmin && profile?.branch_id) {
    returnsQuery = returnsQuery.eq("branch_id", profile.branch_id)
  }

  const { data: returnsData } = await returnsQuery

  let paymentsQuery = supabase
    .from("payments")
    .select("amount")
    .gte("date", thirtyDaysAgo.toISOString())

  if (!isAdmin && profile?.branch_id) {
    paymentsQuery = paymentsQuery.eq("branch_id", profile.branch_id)
  }

  const { data: paymentsData } = await paymentsQuery

  // Get today's sales by branch
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  let branchSalesQuery = supabase
    .from("sales")
    .select(`
      branch_id,
      total,
      branches (
        name
      )
    `)
    .gte("sale_date", today.toISOString())

  if (!isAdmin && profile?.branch_id) {
    branchSalesQuery = branchSalesQuery.eq("branch_id", profile.branch_id)
  }

  const { data: branchSales } = await branchSalesQuery

  let topProductsQuery = supabase
    .from("sale_items")
    .select(`
      product_id,
      quantity,
      subtotal,
      products (
        name,
        category
      ),
      sales!inner (
        branch_id,
        sale_date
      )
    `)
    .gte("created_at", thirtyDaysAgo.toISOString())

  if (!isAdmin && profile?.branch_id) {
    topProductsQuery = topProductsQuery.eq("sales.branch_id", profile.branch_id)
  }

  const { data: topProductsData } = await topProductsQuery

  const totalSales = salesData?.reduce((sum, sale) => sum + Number.parseFloat(sale.total || 0), 0) || 0
  const totalReturns = returnsData?.reduce((sum, ret) => sum + Number.parseFloat(ret.refund_amount || 0), 0) || 0
  const totalPayments = paymentsData?.reduce((sum, payment) => sum + Number.parseFloat(payment.amount || 0), 0) || 0
  const netRevenue = totalSales - totalReturns - totalPayments
  const totalProducts = topProductsData?.reduce((sum, item) => sum + Number.parseInt(item.quantity || 0), 0) || 0

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary/90 to-accent p-8 shadow-lg">
        <div className="absolute inset-0 bg-[url('/abstract-geometric-pattern.png')] opacity-10" />
        <div className="relative z-10">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                  <BarChart3 className="h-8 w-8 text-white" />
                </div>
                <h1 className="text-4xl font-bold text-white">Análisis de Rendimiento</h1>
              </div>
              <p className="text-white/90 text-lg max-w-2xl">
                Monitorea el desempeño de tu negocio con métricas en tiempo real y análisis detallados
              </p>
            </div>
            <Button variant="secondary" size="lg" className="shadow-md">
              <TrendingUp className="mr-2 h-5 w-5" />
              Exportar Datos
            </Button>
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 gap-2">
          <TabsTrigger value="overview" className="flex items-center gap-2 text-xs sm:text-sm">
            <BarChart3 className="h-4 w-4" />
            <span className="hidden sm:inline">Resumen</span>
            <span className="sm:hidden">General</span>
          </TabsTrigger>
          <TabsTrigger value="sales" className="flex items-center gap-2 text-xs sm:text-sm">
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">Ventas Detalladas</span>
            <span className="sm:hidden">Ventas</span>
          </TabsTrigger>
          <TabsTrigger value="daily-monthly" className="flex items-center gap-2 text-xs sm:text-sm">
            <TrendingUp className="h-4 w-4" />
            <span className="hidden sm:inline">Diarios/Mensuales</span>
            <span className="sm:hidden">Períodos</span>
          </TabsTrigger>
          <TabsTrigger value="inventory" className="flex items-center gap-2 text-xs sm:text-sm">
            <Package className="h-4 w-4" />
            <span className="hidden sm:inline">Movimiento</span>
            <span className="sm:hidden">Inv.</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
            <Card className="border-l-4 border-l-primary shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-primary/10 rounded-xl">
                    <DollarSign className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex items-center gap-1 text-green-600 text-sm font-semibold">
                    <TrendingUp className="h-4 w-4" />
                    <span>+12.5%</span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground font-medium mb-1">Ventas Totales</p>
                <p className="text-3xl font-bold text-foreground">C$ {totalSales.toLocaleString()}</p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-accent shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-accent/10 rounded-xl">
                    <TrendingDown className="h-6 w-6 text-accent" />
                  </div>
                  <div className="flex items-center gap-1 text-red-600 text-sm font-semibold">
                    <TrendingDown className="h-4 w-4" />
                    <span>-3.2%</span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground font-medium mb-1">Devoluciones</p>
                <p className="text-3xl font-bold text-foreground">C$ {totalReturns.toLocaleString()}</p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-orange-500 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-orange-500/10 rounded-xl">
                    <CreditCard className="h-6 w-6 text-orange-600" />
                  </div>
                  <div className="flex items-center gap-1 text-orange-600 text-sm font-semibold">
                    <TrendingDown className="h-4 w-4" />
                    <span>Pagos</span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground font-medium mb-1">Pagos Realizados</p>
                <p className="text-3xl font-bold text-foreground">C$ {totalPayments.toLocaleString()}</p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-green-500 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-green-500/10 rounded-xl">
                    <ShoppingCart className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="flex items-center gap-1 text-green-600 text-sm font-semibold">
                    <TrendingUp className="h-4 w-4" />
                    <span>+8.7%</span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground font-medium mb-1">Ingresos Netos</p>
                <p className="text-3xl font-bold text-foreground">C$ {netRevenue.toLocaleString()}</p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-blue-500 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-blue-500/10 rounded-xl">
                    <Package className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="flex items-center gap-1 text-green-600 text-sm font-semibold">
                    <TrendingUp className="h-4 w-4" />
                    <span>+15.3%</span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground font-medium mb-1">Productos Vendidos</p>
                <p className="text-3xl font-bold text-foreground">{totalProducts.toLocaleString()}</p>
              </CardContent>
            </Card>
          </div>

          <ReportFilters />

          <div className="space-y-6">
            <SalesChart salesData={salesData || []} returnsData={returnsData || []} />
            <BranchComparison branchSales={branchSales || []} />
          </div>

          <TopProducts topProductsData={topProductsData || []} />
        </TabsContent>

        <TabsContent value="sales" className="space-y-6">
          <SalesDetailedReport />
        </TabsContent>

        <TabsContent value="daily-monthly" className="space-y-6">
          <DailyMonthlyReports />
        </TabsContent>

        <TabsContent value="inventory" className="space-y-6">
          <InventoryMovementReport />
        </TabsContent>
      </Tabs>
    </div>
  )
}
