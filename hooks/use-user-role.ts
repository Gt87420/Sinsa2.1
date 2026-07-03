"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@supabase/ssr"
import type { UserRole } from "@/lib/permissions"

interface Profile {
  id: string
  role: UserRole
  branch_id: string
  full_name: string
}

export function useUserRole() {
  const [role, setRole] = useState<UserRole | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUserRole = async () => {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      )

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        const { data: profileData } = await supabase
          .from("profiles")
          .select("id, role, branch_id, full_name")
          .eq("id", user.id)
          .single()

        if (profileData) {
          setRole(profileData.role as UserRole)
          setProfile(profileData as Profile)
        }
      }
      setLoading(false)
    }

    fetchUserRole()
  }, [])

  return { role, profile, loading }
}
