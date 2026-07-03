"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Edit, Trash2, Eye } from "lucide-react"
import { useUserRole } from "@/hooks/use-user-role"
import { hasPermission } from "@/lib/permissions"
import { ReturnsDetailsDialog } from "./returns-details-dialog"

interface Return {
  id: string
  returnNumber: string
  originalInvoice: string
  date: Date
  customer: string
  items: number
  refundAmount: number
  reason: string
  branch: string
  status: "approved" | "pending" | "rejected"
}

const mockReturns: Return[] = [
  {
    id: "1",
    returnNumber: "DEV-2025-00123",
    originalInvoice: "INV-2025-001100",
    date: new Date("2025-01-10T13:45:00"),
    customer: "Ana Martínez",
    items: 2,
    refundAmount: 890.0,
    reason: "Producto defectuoso",
    branch: "Estelí",
    status: "approved",
  },
  {
    id: "2",
    returnNumber: "DEV-2025-00124",
    originalInvoice: "INV-2025-001150",
    date: new Date("2025-01-10T12:30:00"),
    customer: "Roberto López",
    items: 1,
    refundAmount: 125.5,
    reason: "Cambio de opinión",
    branch: "León",
    status: "approved",
  },
  {
    id: "3",
    returnNumber: "DEV-2025-00125",
    originalInvoice: "INV-2025-001180",
    date: new Date("2025-01-10T11:15:00"),
    customer: "Cliente General",
    items: 3,
    refundAmount: 450.0,
    reason: "Producto vencido",
    branch: "Metrocentro Managua",
    status: "pending",
  },
]

const statusColors = {
  approved: "bg-green-500/10 text-green-500",
  pending: "bg-yellow-500/10 text-yellow-500",
  rejected: "bg-red-500/10 text-red-500",
}

const statusLabels = {
  approved: "Aprobada",
  pending: "Pendiente",
  rejected: "Rechazada",
}

export function ReturnsList() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [returns, setReturns] = useState(mockReturns)
  const { role } = useUserRole()
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false)
  const [selectedReturn, setSelectedReturn] = useState<Return | null>(null)

  const handleDelete = (returnId: string) => {
    if (!confirm("¿Está seguro de eliminar esta devolución?")) return

    setReturns(returns.filter((ret) => ret.id !== returnId))
    alert("Devolución eliminada exitosamente")
  }

  const handleEdit = (returnItem: Return) => {
    alert(`Editar devolución: ${returnItem.returnNumber}\n\nEsta funcionalidad se implementará próximamente.`)
  }

  const handleViewDetails = (returnItem: Return) => {
    setSelectedReturn(returnItem)
    setDetailsDialogOpen(true)
  }

  const filteredReturns = returns.filter(
    (ret) =>
      ret.returnNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ret.originalInvoice.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ret.customer.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Registro de Devoluciones</CardTitle>
          <CardDescription>Historial de devoluciones procesadas</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por número de devolución, factura o cliente..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nº Devolución</TableHead>
                  <TableHead>Factura Original</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Reembolso</TableHead>
                  <TableHead>Motivo</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReturns.map((ret) => (
                  <TableRow key={ret.id}>
                    <TableCell className="font-mono text-sm">{ret.returnNumber}</TableCell>
                    <TableCell className="font-mono text-sm">{ret.originalInvoice}</TableCell>
                    <TableCell className="text-sm">
                      {ret.date.toLocaleDateString("es-NI")}{" "}
                      {ret.date.toLocaleTimeString("es-NI", { hour: "2-digit", minute: "2-digit" })}
                    </TableCell>
                    <TableCell className="font-medium">{ret.customer}</TableCell>
                    <TableCell className="text-sm">{ret.items}</TableCell>
                    <TableCell className="font-semibold">C$ {ret.refundAmount.toFixed(2)}</TableCell>
                    <TableCell className="text-sm">{ret.reason}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={statusColors[ret.status]}>
                        {statusLabels[ret.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {hasPermission(role, "returns", "canView") && (
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Ver Detalles"
                            onClick={() => handleViewDetails(ret)}
                          >
                            <Eye className="h-4 w-4 text-green-500" />
                          </Button>
                        )}
                        {hasPermission(role, "returns", "canEdit") && (
                          <Button variant="ghost" size="icon" title="Editar" onClick={() => handleEdit(ret)}>
                            <Edit className="h-4 w-4 text-blue-500" />
                          </Button>
                        )}
                        {hasPermission(role, "returns", "canDelete") && (
                          <Button variant="ghost" size="icon" title="Eliminar" onClick={() => handleDelete(ret.id)}>
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredReturns.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No se encontraron devoluciones que coincidan con la búsqueda
            </div>
          )}
        </CardContent>
      </Card>

      <ReturnsDetailsDialog returnItem={selectedReturn} open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen} />
    </>
  )
}
