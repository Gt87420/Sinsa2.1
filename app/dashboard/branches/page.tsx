import { BranchList } from "@/components/branches/branch-list"
import { AddBranchDialog } from "@/components/branches/add-branch-dialog"
import { Button } from "@/components/ui/button"
import { Building2 } from "lucide-react"
import { createClient } from "@/lib/supabase/server"

export default async function BranchesPage() {
  const supabase = await createClient()

  const { data: branches } = await supabase.from("branches").select("*").order("created_at", { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">Gestión de Sucursales</h1>
          <p className="text-muted-foreground mt-1">Administre las sucursales de SINSA</p>
        </div>
        <AddBranchDialog>
          <Button className="bg-primary hover:bg-primary/90">
            <Building2 className="mr-2 h-4 w-4" />
            Agregar Sucursal
          </Button>
        </AddBranchDialog>
      </div>

      <BranchList branches={branches || []} />
    </div>
  )
}
