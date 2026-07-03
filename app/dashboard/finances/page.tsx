import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { FinancialDashboard } from "@/components/finances/financial-dashboard"
import { ExpensesManagement } from "@/components/finances/expenses-management"
import { PayrollManagement } from "@/components/finances/payroll-management"
import { createClient } from "@/lib/supabase/server"
import { TrendingUp, DollarSign, Users } from "lucide-react"

export default async function FinancesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return <div>No autorizado</div>

  const { data: profile } = await supabase.from("profiles").select("branch_id, role").eq("id", user.id).single()

  const isAdmin = profile?.role === "Administrador"

  // Obtener sucursales
  let branchesQuery = supabase.from("branches").select("*")
  if (!isAdmin && profile?.branch_id) {
    branchesQuery = branchesQuery.eq("id", profile.branch_id)
  }
  const { data: branches } = await branchesQuery

  // Obtener tipos de gastos
  const { data: expenseTypes } = await supabase.from("expense_types").select("*")

  // Obtener trabajadores
  let workersQuery = supabase
    .from("profiles")
    .select("id, full_name, email, branch_id")
    .in("role", ["employee", "Empleado"])
  if (!isAdmin && profile?.branch_id) {
    workersQuery = workersQuery.eq("branch_id", profile.branch_id)
  }
  const { data: workers } = await workersQuery

  // Obtener resumen financiero
  let summaryQuery = supabase
    .from("monthly_financial_summary")
    .select(`
      *,
      branches(name)
    `)
    .order("month_year", { ascending: false })
  if (!isAdmin && profile?.branch_id) {
    summaryQuery = summaryQuery.eq("branch_id", profile.branch_id)
  }
  const { data: financialSummary } = await summaryQuery

  // Calcular resumen financiero automáticamente si no existe
  if (isAdmin && (!financialSummary || financialSummary.length === 0)) {
    const today = new Date()
    const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`

    for (const branch of branches || []) {
      // Obtener ventas del mes
      const { data: salesData } = await supabase
        .from("sales")
        .select("total")
        .eq("branch_id", branch.id)
        .gte("created_at", `${currentMonth}-01`)
        .lt("created_at", `${currentMonth}-32`)

      const { data: returnsData } = await supabase
        .from("returns")
        .select("refund_amount")
        .eq("branch_id", branch.id)
        .gte("created_at", `${currentMonth}-01`)
        .lt("created_at", `${currentMonth}-32`)

      const { data: expensesData } = await supabase
        .from("monthly_expenses")
        .select("amount")
        .eq("branch_id", branch.id)
        .eq("month_year", `${currentMonth}`)

      const { data: payrollData } = await supabase
        .from("worker_payroll")
        .select("net_payment")
        .eq("branch_id", branch.id)
        .eq("payment_month", `${currentMonth}`)

      const totalSales = salesData?.reduce((sum, s) => sum + Number(s.total || 0), 0) || 0
      const totalReturns = returnsData?.reduce((sum, r) => sum + Number(r.refund_amount || 0), 0) || 0
      const totalExpenses = expensesData?.reduce((sum, e) => sum + Number(e.amount || 0), 0) || 0
      const totalPayroll = payrollData?.reduce((sum, p) => sum + Number(p.net_payment || 0), 0) || 0

      const grossRevenue = totalSales - totalReturns
      const netEarnings = grossRevenue - totalExpenses - totalPayroll

      await supabase
        .from("monthly_financial_summary")
        .upsert(
          {
            branch_id: branch.id,
            month_year: `${currentMonth}`,
            total_sales: totalSales,
            total_returns: totalReturns,
            gross_revenue: grossRevenue,
            total_expenses: totalExpenses,
            total_payroll: totalPayroll,
            net_earnings: netEarnings,
          },
          { onConflict: "branch_id,month_year" },
        )
        .select()
    }
  }

  const formattedSummary = (financialSummary || []).map((summary) => ({
    branch_id: summary.branch_id,
    branch_name: summary.branches?.name || "Desconocida",
    month_year: summary.month_year,
    total_sales: summary.total_sales,
    total_returns: summary.total_returns,
    gross_revenue: summary.gross_revenue,
    total_expenses: summary.total_expenses,
    total_payroll: summary.total_payroll,
    net_earnings: summary.net_earnings,
  }))

  return (
    <div className="space-y-8 pb-12">
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-primary/10 rounded-xl">
            <DollarSign className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight">Gestión Financiera</h1>
            <p className="text-muted-foreground mt-1">Administra ingresos, gastos y nómina de tu empresa</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="dashboard" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 gap-2">
          <TabsTrigger value="dashboard" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            <span className="hidden sm:inline">Dashboard</span>
            <span className="sm:hidden">General</span>
          </TabsTrigger>
          <TabsTrigger value="expenses" className="flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            <span className="hidden sm:inline">Gastos</span>
            <span className="sm:hidden">Gastos</span>
          </TabsTrigger>
          <TabsTrigger value="payroll" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">Nómina</span>
            <span className="sm:hidden">Nómina</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          <FinancialDashboard financialData={formattedSummary} />
        </TabsContent>

        <TabsContent value="expenses" className="space-y-6">
          <ExpensesManagement branches={branches || []} expenseTypes={expenseTypes || []} />
        </TabsContent>

        <TabsContent value="payroll" className="space-y-6">
          <PayrollManagement branches={branches || []} workers={workers || []} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
