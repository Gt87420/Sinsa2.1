import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const month = request.nextUrl.searchParams.get("month")
    const branchId = request.nextUrl.searchParams.get("branch_id")

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get sales total
    let salesQuery = supabase
      .from("sales")
      .select("total")

    if (month) {
      salesQuery = salesQuery
        .gte("created_at", `${month}-01`)
        .lt("created_at", `${month}-32`)
    }

    if (branchId) {
      salesQuery = salesQuery.eq("branch_id", branchId)
    }

    const { data: salesData } = await salesQuery

    // Get payments total
    let paymentsQuery = supabase
      .from("payments")
      .select("payment_type, amount")

    if (month) {
      paymentsQuery = paymentsQuery
        .gte("date", `${month}-01`)
        .lt("date", `${month}-32`)
    }

    if (branchId) {
      paymentsQuery = paymentsQuery.eq("branch_id", branchId)
    }

    const { data: paymentsData } = await paymentsQuery

    const totalSales = salesData?.reduce((sum, s) => sum + (Number(s.total) || 0), 0) || 0
    const totalPayments = paymentsData?.reduce((sum, p) => sum + (Number(p.amount) || 0), 0) || 0
    const employeePayments = paymentsData?.filter((p) => p.payment_type === "employee").reduce((sum, p) => sum + (Number(p.amount) || 0), 0) || 0
    const utilityPayments = paymentsData?.filter((p) => p.payment_type === "utility").reduce((sum, p) => sum + (Number(p.amount) || 0), 0) || 0
    const insurancePayments = paymentsData?.filter((p) => p.payment_type === "insurance").reduce((sum, p) => sum + (Number(p.amount) || 0), 0) || 0

    return NextResponse.json({
      totalSales,
      totalPayments,
      employeePayments,
      utilityPayments,
      insurancePayments,
      netEarnings: totalSales - totalPayments,
    })
  } catch (error: any) {
    console.error("[v0] Error fetching summary:", error)
    return NextResponse.json(
      { error: error.message || "Error fetching summary" },
      { status: 500 }
    )
  }
}
