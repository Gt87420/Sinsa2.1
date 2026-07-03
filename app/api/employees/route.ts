import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { data: profile } = await supabase
      .from("profiles")
      .select("branch_id, role")
      .eq("id", user.id)
      .single()

    const isAdmin = profile?.role === "Administrador"
    const branchId = request.nextUrl.searchParams.get("branch_id")

    let query = supabase
      .from("profiles")
      .select("id, full_name, role, branch_id")
      .neq("role", "Supervisor") // Exclude supervisors
      .order("full_name", { ascending: true })

    // Filter by branch if not admin
    if (!isAdmin && profile?.branch_id) {
      query = query.eq("branch_id", profile.branch_id)
    } else if (branchId) {
      query = query.eq("branch_id", branchId)
    }

    const { data, error } = await query

    if (error) return NextResponse.json({ error: error.message }, { status: 400 })
    return NextResponse.json(data)
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}
