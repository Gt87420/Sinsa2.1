"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { createBrowserClient } from "@supabase/ssr"
import { Edit, Trash2, Eye, Building2, MapPin, Phone, Star } from "lucide-react"
import { useUserRole } from "@/hooks/use-user-role"
import { hasPermission } from "@/lib/permissions"
import { EditBranchDialog } from "./edit-branch-dialog"
import { useRouter } from "next/navigation"

interface Branch {
  id: string
  code: string
  name: string
  address: string
  phone: string
  is_headquarters: boolean
  created_at: string
}

interface BranchListProps {
  branches: Branch[]
}

export function BranchList({ branches: initialBranches }: BranchListProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [branches, setBranches] = useState(initialBranches)
  const { role } = useUserRole()
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null)
  const router = useRouter()

  const fetchBranches = async () => {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )

    const { data, error } = await supabase.from("branches").select("*").order("created_at", { ascending: false })

    if (!error && data) {
      setBranches(data)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("¿Está seguro de eliminar esta sucursal?")) return

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )

    const { error } = await supabase.from("branches").delete().eq("id", id)

    if (error) {
      console.error("Error deleting branch:", error)
      alert("Error al eliminar la sucursal: " + error.message)
    } else {
      setBranches(branches.filter((branch) => branch.id !== id))
    }
  }

  const handleEdit = (branch: Branch) => {
    setSelectedBranch(branch)
    setEditDialogOpen(true)
  }

  const handleViewDetails = (branchId: string) => {
    router.push(`/dashboard/branches/${branchId}`)
  }

  const filteredBranches = branches.filter(
    (branch) =>
      branch.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      branch.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      branch.address.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const headquarters = filteredBranches.filter((b) => b.is_headquarters)
  const regularBranches = filteredBranches.filter((b) => !b.is_headquarters)

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <Card className="border-l-4 border-l-primary">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl">Red de Sucursales SINSA</CardTitle>
                <CardDescription className="mt-1">
                  {filteredBranches.length} {filteredBranches.length === 1 ? "sucursal" : "sucursales"} en Nicaragua
                </CardDescription>
              </div>
              <Building2 className="h-12 w-12 text-primary opacity-20" />
            </div>
          </CardHeader>
          <CardContent>
            <Input
              placeholder="Buscar por nombre, código o dirección..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-11"
            />
          </CardContent>
        </Card>

        {/* Casa Matriz */}
        {headquarters.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
              Casa Matriz
            </h2>
            {headquarters.map((branch) => (
              <Card key={branch.id} className="border-2 border-primary/20 hover:shadow-xl transition-all duration-200">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-6">
                    {/* Icono destacado */}
                    <div className="p-4 rounded-xl bg-gradient-to-br from-primary to-secondary">
                      <Building2 className="h-10 w-10 text-white" />
                    </div>

                    {/* Información */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-2xl font-bold">{branch.name}</h3>
                            <Badge className="bg-yellow-500/10 text-yellow-700 border-yellow-500/20 border">
                              <Star className="h-3 w-3 mr-1 fill-yellow-700" />
                              Matriz
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground font-mono">{branch.code}</p>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4 mb-4">
                        <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                          <MapPin className="h-5 w-5 text-primary mt-0.5" />
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Dirección</p>
                            <p className="font-medium">{branch.address}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                          <Phone className="h-5 w-5 text-primary mt-0.5" />
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Teléfono</p>
                            <p className="font-medium">{branch.phone}</p>
                          </div>
                        </div>
                      </div>

                      {/* Acciones */}
                      <div className="flex gap-2">
                        <Button variant="default" size="sm" onClick={() => handleViewDetails(branch.id)}>
                          <Eye className="h-4 w-4 mr-2" />
                          Ver Detalles
                        </Button>
                        {hasPermission(role, "branches", "canEdit") && (
                          <Button variant="outline" size="sm" onClick={() => handleEdit(branch)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Editar
                          </Button>
                        )}
                        {hasPermission(role, "branches", "canDelete") && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(branch.id)}
                            className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Eliminar
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Sucursales */}
        {regularBranches.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              Sucursales ({regularBranches.length})
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {regularBranches.map((branch) => (
                <Card
                  key={branch.id}
                  className="hover:shadow-lg transition-all duration-200 border-l-4 border-l-secondary"
                >
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      {/* Header */}
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className="p-2 rounded-lg bg-secondary/10">
                            <Building2 className="h-6 w-6 text-secondary" />
                          </div>
                          <div>
                            <h3 className="font-bold text-lg">{branch.name}</h3>
                            <p className="text-xs text-muted-foreground font-mono">{branch.code}</p>
                          </div>
                        </div>
                        <Badge variant="outline">Sucursal</Badge>
                      </div>

                      {/* Info */}
                      <div className="space-y-2">
                        <div className="flex items-start gap-2 text-sm">
                          <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                          <span className="text-muted-foreground">{branch.address}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <span className="text-muted-foreground">{branch.phone}</span>
                        </div>
                      </div>

                      {/* Acciones */}
                      <div className="flex gap-2 pt-2 border-t">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewDetails(branch.id)}
                          className="flex-1"
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          Ver
                        </Button>
                        {hasPermission(role, "branches", "canEdit") && (
                          <Button variant="outline" size="sm" onClick={() => handleEdit(branch)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                        )}
                        {hasPermission(role, "branches", "canDelete") && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(branch.id)}
                            className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {filteredBranches.length === 0 && (
          <Card>
            <CardContent className="text-center py-12 text-muted-foreground">
              {searchQuery ? "No se encontraron sucursales" : "No hay sucursales registradas"}
            </CardContent>
          </Card>
        )}
      </div>

      <EditBranchDialog
        branch={selectedBranch}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onSuccess={fetchBranches}
      />
    </>
  )
}
