"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { createClient } from "@/lib/supabase/client"
import { getSubdomainFromHost } from "@/lib/utils/subdomain"
import { BRANCH_CONFIG } from "@/config/branch-config"
import { useUserProfile } from "@/hooks/use-user-profile"

interface Branch {
  id: string
  name: string
  code: string
  address: string
  phone: string
  manager_id: string | null
  is_active: boolean
  is_headquarters?: boolean
  subdomain?: string | null
  created_at: string
}

interface BranchContextType {
  selectedBranch: Branch | null
  branches: Branch[]
  setSelectedBranch: (branch: Branch | null) => void
  isLoading: boolean
  isHeadquarters: boolean
  currentSubdomain: string | null
}

const BranchContext = createContext<BranchContextType | undefined>(undefined)

function getSubdomain(): string | null {
  if (typeof window === "undefined") return null
  return getSubdomainFromHost(window.location.hostname)
}

export function BranchProvider({ children }: { children: ReactNode }) {
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null)
  const [branches, setBranches] = useState<Branch[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [currentSubdomain, setCurrentSubdomain] = useState<string | null>(null)
  const { profile, loading: profileLoading, isHeadquarters: userIsHeadquarters } = useUserProfile()

  useEffect(() => {
    if (profileLoading) return

    const subdomain = getSubdomain()
    setCurrentSubdomain(subdomain)

    const fetchBranches = async () => {
      const supabase = createClient()
      const { data } = await supabase.from("branches").select("*").order("name")

      if (data && data.length > 0) {
        setBranches(data)

        if (profile?.branch_id && !userIsHeadquarters) {
          const userBranch = data.find((b) => b.id === profile.branch_id)
          if (userBranch) {
            setSelectedBranch(userBranch)
            setIsLoading(false)
            return
          }
        }

        if (subdomain) {
          const branchForSubdomain = data.find((b) => b.subdomain === subdomain)
          if (branchForSubdomain) {
            setSelectedBranch(branchForSubdomain)
            setIsLoading(false)
            return
          }
        }

        if (userIsHeadquarters && !BRANCH_CONFIG.LOCK_BRANCH_SELECTION) {
          const savedBranchId = localStorage.getItem("selectedBranchId")
          if (savedBranchId) {
            const savedBranch = data.find((b) => b.id === savedBranchId)
            if (savedBranch) {
              setSelectedBranch(savedBranch)
              setIsLoading(false)
              return
            }
          }
        }

        const defaultBranch = data.find((b) => b.code === BRANCH_CONFIG.DEFAULT_BRANCH_CODE)

        const headquartersBranch = data.find((b) => b.is_headquarters === true)
        setSelectedBranch(defaultBranch || headquartersBranch || data[0])
      }
      setIsLoading(false)
    }

    fetchBranches()
  }, [profile, profileLoading, userIsHeadquarters])

  const handleSetSelectedBranch = (branch: Branch | null) => {
    if (!userIsHeadquarters) {
      console.warn("Only headquarters users can change branches")
      return
    }

    if (BRANCH_CONFIG.LOCK_BRANCH_SELECTION) {
      console.warn("Branch selection is locked in configuration")
      return
    }

    if (currentSubdomain) {
      console.warn("Cannot change branch when accessing via subdomain")
      return
    }

    setSelectedBranch(branch)
    if (branch) {
      localStorage.setItem("selectedBranchId", branch.id)
    } else {
      localStorage.removeItem("selectedBranchId")
    }
  }

  const isHeadquarters = userIsHeadquarters && !currentSubdomain

  return (
    <BranchContext.Provider
      value={{
        selectedBranch,
        branches,
        setSelectedBranch: handleSetSelectedBranch,
        isLoading,
        isHeadquarters,
        currentSubdomain,
      }}
    >
      {children}
    </BranchContext.Provider>
  )
}

export function useBranch() {
  const context = useContext(BranchContext)
  if (context === undefined) {
    throw new Error("useBranch must be used within a BranchProvider")
  }
  return context
}
