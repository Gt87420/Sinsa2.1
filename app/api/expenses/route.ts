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
    .from("monthly_expenses")
    .select(`
      *,
      branches(name),
      expense_types(name, category),
      profiles(full_name)
    `)
    .order("created_at", { ascending: false })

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

  const { data: profile } = await supabase.from("profiles").select("branch_id, role").eq("id", user.id).single()

  const isAdmin = profile?.role === "Administrador"
  const body = await request.json()

  if (!isAdmin && body.branch_id !== profile?.branch_id) {
    return NextResponse.json({ error: "No tienes permiso para esta sucursal" }, { status: 403 })
  }

  const { data, error } = await supabase
    .from("monthly_expenses")
    .insert([
      {
        ...body,
        recorded_by: user.id,
      },
    ])
    .select()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json(data[0], { status: 201 })
}
