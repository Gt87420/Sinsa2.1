import { DashboardOverview } from "@/components/dashboard/dashboard-overview"
import { BranchStats } from "@/components/dashboard/branch-stats"
import { RecentActivityByBranch } from "@/components/dashboard/recent-activity-by-branch"
import { createClient } from "@/lib/supabase/server"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: profile } = await supabase.from("profiles").select("branch_id, role").eq("id", user?.id).single()

  const { data: currentBranch } = await supabase
    .from("branches")
    .select("name, code")
    .eq("id", profile?.branch_id)
    .single()

  const isAdmin = profile?.role === "Administrador"
  let branchesQuery = supabase.from("branches").select("*")

  if (!isAdmin && profile?.branch_id) {
    branchesQuery = branchesQuery.eq("id", profile.branch_id)
  }

  const { data: branches } = await branchesQuery

  const { data: products } = await supabase.from("products").select("*")

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  let todaySalesQuery = supabase.from("sales").select("*, sale_items(*)").gte("sale_date", today.toISOString())

  if (!isAdmin && profile?.branch_id) {
    todaySalesQuery = todaySalesQuery.eq("branch_id", profile.branch_id)
  }

  const { data: todaySales } = await todaySalesQuery

  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  let yesterdaySalesQuery = supabase
    .from("sales")
    .select("*")
    .gte("sale_date", yesterday.toISOString())
    .lt("sale_date", today.toISOString())

  if (!isAdmin && profile?.branch_id) {
    yesterdaySalesQuery = yesterdaySalesQuery.eq("branch_id", profile.branch_id)
  }

  const { data: yesterdaySales } = await yesterdaySalesQuery

  const { data: users } = await supabase.from("profiles").select("*")

  const { data: auditLogs } = await supabase
    .from("audit_logs")
    .select(`
      *,
      branches:branch_id (
        id,
        name
      )
    `)
    .order("created_at", { ascending: false })
    .limit(50)

  let branchSalesQuery = supabase
    .from("sales")
    .select("branch_id, total, sale_date")
    .gte("sale_date", today.toISOString())

  if (!isAdmin && profile?.branch_id) {
    branchSalesQuery = branchSalesQuery.eq("branch_id", profile.branch_id)
  }

  const { data: branchSalesData } = await branchSalesQuery

  return (
    <div className="space-y-12 pb-12">
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-12 w-1.5 bg-gradient-to-b from-primary to-secondary rounded-full" />
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-foreground">
              {currentBranch?.name || "Panel de Control"}
            </h1>
            <p className="text-base font-medium text-muted-foreground mt-1">
              {currentBranch?.code ? `Código: ${currentBranch.code}` : "Resumen general del sistema"}
            </p>
          </div>
        </div>
      </div>

      <DashboardOverview
        todaySales={todaySales || []}
        yesterdaySales={yesterdaySales || []}
        products={products || []}
        users={users || []}
      />

      <BranchStats branches={branches || []} branchSalesData={branchSalesData || []} />

      <RecentActivityByBranch auditLogs={auditLogs || []} branches={branches || []} />
    </div>
  )
}
