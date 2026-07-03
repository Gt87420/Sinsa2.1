"use client"

import { createContext, useContext, type ReactNode } from "react"

interface BranchContextType {
  branchCode: string | null
  isHeadquarters: boolean
}

const BranchContext = createContext<BranchContextType>({
  branchCode: null,
  isHeadquarters: true,
})

export function BranchProvider({
  children,
  branchCode,
  isHeadquarters,
}: {
  children: ReactNode
  branchCode: string | null
  isHeadquarters: boolean
}) {
  return <BranchContext.Provider value={{ branchCode, isHeadquarters }}>{children}</BranchContext.Provider>
}

export function useBranch() {
  return useContext(BranchContext)
}
