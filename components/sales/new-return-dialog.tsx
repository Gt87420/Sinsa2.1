"use client"

import type React from "react"
import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useUserProfile } from "@/hooks/use-user-profile"
import { createBrowserClient } from "@supabase/ssr"
import { RotateCcw, FileText, User, Package, DollarSign, MessageSquare, Building2 } from "lucide-react"

interface NewReturnDialogProps {
  children: React.ReactNode
}

interface Branch {
  id: string
  name: string
}

export function NewReturnDialog({ children }: NewReturnDialogProps) {
  const [open, setOpen] = useState(false)
  const [branches, setBranches] = useState<Branch[]>([])
  const { profile, isHeadquarters } = useUserProfile()
  const [formData, setFormData] = useState({
    branchId: "",
  })

  useEffect(() => {
    const fetchBranches = async () => {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      )

      const { data } = await supabase.from("branches").select("id, name").order("name")
      if (data) setBranches(data)
    }

    fetchBranches()
  }, [])

  useEffect(() => {
    if (profile && !isHeadquarters && profile.branch_id) {
      setFormData((prev) => ({ ...prev, branchId: profile.branch_id }))
    }
  }, [profile, isHeadquarters])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[540px] bg-card border-border/50 rounded-2xl p-0 gap-0">
        <DialogHeader className="px-8 pt-8 pb-6 border-b border-border/50">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 rounded-xl bg-warning/10 text-warning">
              <RotateCcw className="h-5 w-5" />
            </div>
            <DialogTitle className="text-2xl font-semibold">Registrar Devolución</DialogTitle>
          </div>
          <DialogDescription className="text-muted-foreground text-base">
            Complete la información de la devolución del cliente
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="px-8 py-6 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="invoice" className="text-sm font-medium flex items-center gap-2">
                <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                Número de Factura Original
              </Label>
              <Input
                id="invoice"
                placeholder="INV-2025-001234"
                className="bg-accent border-border rounded-xl h-11 px-4 focus:ring-2 focus:ring-primary/20"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="customer-return" className="text-sm font-medium flex items-center gap-2">
                <User className="h-3.5 w-3.5 text-muted-foreground" />
                Cliente
              </Label>
              <Input
                id="customer-return"
                placeholder="Nombre del cliente"
                className="bg-accent border-border rounded-xl h-11 px-4 focus:ring-2 focus:ring-primary/20"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="items-return" className="text-sm font-medium flex items-center gap-2">
                  <Package className="h-3.5 w-3.5 text-muted-foreground" />
                  Número de Items
                </Label>
                <Input
                  id="items-return"
                  type="number"
                  placeholder="2"
                  className="bg-accent border-border rounded-xl h-11 px-4 focus:ring-2 focus:ring-primary/20"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="refund" className="text-sm font-medium flex items-center gap-2">
                  <DollarSign className="h-3.5 w-3.5 text-muted-foreground" />
                  Monto (C$)
                </Label>
                <Input
                  id="refund"
                  type="number"
                  step="0.01"
                  placeholder="890.00"
                  className="bg-accent border-border rounded-xl h-11 px-4 focus:ring-2 focus:ring-primary/20"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reason" className="text-sm font-medium flex items-center gap-2">
                <MessageSquare className="h-3.5 w-3.5 text-muted-foreground" />
                Motivo de Devolución
              </Label>
              <Textarea
                id="reason"
                placeholder="Describa el motivo de la devolución..."
                className="bg-accent border-border rounded-xl px-4 py-3 min-h-[100px] focus:ring-2 focus:ring-primary/20"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="branch" className="text-sm font-medium flex items-center gap-2">
                <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                Sucursal
              </Label>
              <Select
                value={formData.branchId}
                onValueChange={(value) => setFormData({ ...formData, branchId: value })}
                disabled={!isHeadquarters}
              >
                <SelectTrigger className="bg-accent border-border rounded-xl h-11 px-4">
                  <SelectValue placeholder="Seleccione una sucursal" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border rounded-xl">
                  {branches.map((branch) => (
                    <SelectItem key={branch.id} value={branch.id}>
                      {branch.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {!isHeadquarters && (
                <p className="text-xs text-muted-foreground">Sucursal bloqueada según su asignación</p>
              )}
            </div>
          </div>
          <DialogFooter className="px-8 py-6 border-t border-border/50 flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1 h-11 rounded-xl border-border/50 hover:bg-accent"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 h-11 rounded-xl bg-primary hover:bg-primary/90 text-white font-medium"
            >
              Registrar Devolución
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
