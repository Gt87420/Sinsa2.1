import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

let paymentsDB: any[] = []

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const month = request.nextUrl.searchParams.get("month")
    const branchId = request.nextUrl.searchParams.get("branch_id")

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      console.error("[v0] No user found in payments GET")
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    let query = supabase
      .from("payments")
      .select("*")
      .order("created_at", { ascending: false })

    if (month) {
      // month is in format "2025-11"
      const [year, monthNum] = month.split("-")
      const monthStart = `${month}-01`
      // Calculate the last day of the month correctly
      const daysInMonth = new Date(parseInt(year), parseInt(monthNum), 0).getDate()
      const monthEnd = `${month}-${String(daysInMonth).padStart(2, "0")}`
      
      query = query.gte("date", monthStart).lte("date", monthEnd)
    }

    if (branchId) {
      query = query.eq("branch_id", branchId)
    }

    const { data, error } = await query

    if (error) {
      console.error("[v0] Error in payments query:", error)
      return NextResponse.json(
        { error: error.message || "Error fetching payments" },
        { status: 500 }
      )
    }

    console.log("[v0] Payments retrieved:", data?.length || 0)
    return NextResponse.json(data || [])
  } catch (error: any) {
    console.error("[v0] Error fetching payments:", error)
    return NextResponse.json(
      { error: error.message || "Error fetching payments" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const body = await request.json()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      console.error("[v0] No user found in payments POST")
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get user profile for branch_id
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("branch_id, role")
      .eq("id", user.id)
      .single()

    if (profileError || !profile) {
      console.error("[v0] Error fetching profile:", profileError)
      return NextResponse.json({ error: "Profile not found" }, { status: 404 })
    }

    const {
      paymentType,
      amount,
      recipientName,
      description,
      selectedBranchId,
      date,
      month,
    } = body

    if (!paymentType || !amount || !recipientName) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Create payment record
    const { data, error } = await supabase
      .from("payments")
      .insert({
        payment_type: paymentType,
        amount: parseFloat(amount),
        recipient_name: recipientName,
        description: description || "",
        branch_id: selectedBranchId || profile.branch_id,
        date: date || new Date().toISOString().split("T")[0],
        month: month || new Date().toISOString().substring(0, 7),
        created_by: user.id,
      })
      .select()

    if (error) {
      console.error("[v0] Error inserting payment:", error)
      throw new Error(error.message)
    }

    return NextResponse.json(data[0] || {})
  } catch (error: any) {
    console.error("[v0] Error creating payment:", error.message)
    return NextResponse.json(
      { error: error.message || "Error creating payment" },
      { status: 500 }
    )
  }
}
