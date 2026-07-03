"use client"

import { useBranch } from "@/contexts/branch-context"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Building2, Lock } from "lucide-react"
import { useUserProfile } from "@/hooks/use-user-profile"

export function BranchSelector() {
  const { selectedBranch, branches, setSelectedBranch, isLoading, currentSubdomain, isHeadquarters } = useBranch()
  const { profile, loading: profileLoading } = useUserProfile()

  if (isLoading || profileLoading) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-muted/50">
        <Building2 className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Cargando...</span>
      </div>
    )
  }

  if (branches.length === 0) {
    return null
  }

  if (!isHeadquarters) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-muted/50 border border-border">
        <Building2 className="h-4 w-4 text-primary" />
        <div className="flex flex-col">
          <span className="text-sm font-medium">{selectedBranch?.name}</span>
          <span className="text-xs text-muted-foreground">[{selectedBranch?.code}]</span>
        </div>
      </div>
    )
  }

  if (currentSubdomain) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-muted/50 border border-border">
        <Lock className="h-4 w-4 text-amber-500" />
        <div className="flex flex-col">
          <span className="text-sm font-medium">{selectedBranch?.name}</span>
          <span className="text-xs text-muted-foreground">(Bloqueado por subdominio)</span>
        </div>
      </div>
    )
  }

  return (
    <Select
      value={selectedBranch?.id || ""}
      onValueChange={(value) => {
        const branch = branches.find((b) => b.id === value)
        if (branch) {
          setSelectedBranch(branch)
        }
      }}
    >
      <SelectTrigger className="w-[200px] bg-muted/50 border-border">
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-muted-foreground" />
          {selectedBranch ? (
            <div className="flex flex-col items-start">
              <span className="font-medium text-sm">{selectedBranch.name}</span>
              <span className="text-xs text-muted-foreground">
                {selectedBranch.code}
                {selectedBranch.is_headquarters && " • Matriz"}
              </span>
            </div>
          ) : (
            <SelectValue placeholder="Seleccionar sucursal" />
          )}
        </div>
      </SelectTrigger>
      <SelectContent>
        {branches.map((branch) => (
          <SelectItem key={branch.id} value={branch.id}>
            <div className="flex flex-col">
              <span className="font-medium">{branch.name}</span>
              <span className="text-xs text-muted-foreground">
                {branch.code}
                {branch.is_headquarters && " • Casa Matriz"}
              </span>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
