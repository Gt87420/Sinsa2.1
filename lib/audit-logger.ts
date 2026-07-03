"use server"

import { createClient } from "@/lib/supabase/server"

export type AuditAction = "login" | "create" | "update" | "delete" | "transfer" | "sale" | "return" | "view"
export type AuditModule = "users" | "inventory" | "sales" | "returns" | "branches" | "auth" | "settings"

interface LogAuditParams {
  actionType: AuditAction
  module: AuditModule
  entityType?: string
  entityId?: string
  entityName?: string
  description: string
  metadata?: Record<string, any>
}

export async function logAudit(params: LogAuditParams) {
  try {
    const supabase = await createClient()

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return { error: "No user found" }

    // Get user profile
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, role, branch_id, branches(name)")
      .eq("id", user.id)
      .single()

    // Insert audit log
    const { error } = await supabase.from("audit_logs").insert({
      user_id: user.id,
      user_name: profile?.full_name || "Unknown",
      user_role: profile?.role || "Unknown",
      branch_id: profile?.branch_id,
      branch_name: profile?.branches?.name || "Unknown",
      action_type: params.actionType,
      module: params.module,
      entity_type: params.entityType,
      entity_id: params.entityId,
      entity_name: params.entityName,
      description: params.description,
      metadata: params.metadata,
    })

    if (error) {
      console.error("[v0] Error logging audit:", error)
      return { error: error.message }
    }

    return { success: true }
  } catch (error) {
    console.error("[v0] Error in logAudit:", error)
    return { error: "Failed to log audit" }
  }
}
