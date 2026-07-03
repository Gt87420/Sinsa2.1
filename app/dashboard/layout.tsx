import type React from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardNav } from "@/components/layout/dashboard-nav"
import { BranchProvider } from "@/contexts/branch-context"

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/login")
  }

  return (
    <BranchProvider>
      <div className="min-h-screen bg-background">
        <DashboardNav />
        <main className="pt-20 px-4 md:px-8 lg:px-12 pb-12 max-w-[1600px] mx-auto">{children}</main>
      </div>
    </BranchProvider>
  )
}
