"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@supabase/ssr"
import type { UserRole } from "@/lib/permissions"

interface UserProfile {
  id: string
  email: string
  full_name: string
  role: UserRole
  branch_id: string | null
  is_active: boolean
  branches?: {
    id: string
    name: string
    code: string
    is_headquarters: boolean
  }
}

export function useUserProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [isHeadquarters, setIsHeadquarters] = useState(false)

  useEffect(() => {
    const fetchUserProfile = async () => {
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
          .select(`
            *,
            branches (
              id,
              name,
              code,
              is_headquarters
            )
          `)
          .eq("id", user.id)
          .single()

        if (profileData) {
          setProfile(profileData)
          setIsHeadquarters(profileData.branches?.is_headquarters || false)
        }
      }
      setLoading(false)
    }

    fetchUserProfile()
  }, [])

  return { profile, loading, isHeadquarters }
}
