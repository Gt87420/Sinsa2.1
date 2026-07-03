import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: profile } = await supabase.from("profiles").select("branch_id, role").eq("id", user.id).single()

  const isAdmin = profile?.role === "Administrador"
  const branchId = request.nextUrl.searchParams.get("branch_id")
  const monthYear = request.nextUrl.searchParams.get("month_year")

  let query = supabase
    .from("monthly_financial_summary")
    .select(`
      *,
      branches(name)
    `)
    .order("month_year", { ascending: false })

  if (!isAdmin && profile?.branch_id) {
    query = query.eq("branch_id", profile.branch_id)
  } else if (branchId) {
    query = query.eq("branch_id", branchId)
  }

  if (monthYear) {
    query = query.eq("month_year", monthYear)
  }

  const { data, error } = await query

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json(data)
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

  if (profile?.role !== "Administrador") {
    return NextResponse.json({ error: "No tienes permiso para esta operación" }, { status: 403 })
  }

  const body = await request.json()

  const { data, error } = await supabase
    .from("monthly_financial_summary")
    .upsert([body], { onConflict: "branch_id,month_year" })
    .select()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json(data[0], { status: 201 })
}
