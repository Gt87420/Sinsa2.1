"use client"

import type React from "react"
import { useState } from "react"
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
import { Checkbox } from "@/components/ui/checkbox"
import { createBrowserClient } from "@supabase/ssr"
import { Building2, MapPin, Phone, Hash } from "lucide-react"

interface AddBranchDialogProps {
  children: React.ReactNode
}

export function AddBranchDialog({ children }: AddBranchDialogProps) {
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState({
    code: "",
    name: "",
    address: "",
    phone: "",
    isHeadquarters: false,
  })
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )

    const { error } = await supabase.from("branches").insert({
      code: formData.code,
      name: formData.name,
      address: formData.address,
      phone: formData.phone,
      is_headquarters: formData.isHeadquarters,
    })

    setSaving(false)

    if (error) {
      console.error("Error creating branch:", error)
      alert("Error al crear la sucursal: " + error.message)
    } else {
      setOpen(false)
      setFormData({ code: "", name: "", address: "", phone: "", isHeadquarters: false })
      window.location.reload()
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[540px] bg-card border-border/50 rounded-2xl p-0 gap-0">
        <DialogHeader className="px-8 pt-8 pb-6 border-b border-border/50">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
              <Building2 className="h-5 w-5" />
            </div>
            <DialogTitle className="text-2xl font-semibold">Nueva Sucursal</DialogTitle>
          </div>
          <DialogDescription className="text-muted-foreground text-base">
            Complete la información para registrar una nueva sucursal en el sistema
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="px-8 py-6 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="code" className="text-sm font-medium flex items-center gap-2">
                  <Hash className="h-3.5 w-3.5 text-muted-foreground" />
                  Código
                </Label>
                <Input
                  id="code"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="LC-001"
                  className="bg-accent border-border rounded-xl h-11 px-4 focus:ring-2 focus:ring-primary/20"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-medium flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                  Teléfono
                </Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="2222-3333"
                  className="bg-accent border-border rounded-xl h-11 px-4 focus:ring-2 focus:ring-primary/20"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium flex items-center gap-2">
                <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                Nombre de la Sucursal
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="SINSA Centro"
                className="bg-accent border-border rounded-xl h-11 px-4 focus:ring-2 focus:ring-primary/20"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address" className="text-sm font-medium flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                Dirección
              </Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Del Parque Central 2c al Norte"
                className="bg-accent border-border rounded-xl h-11 px-4 focus:ring-2 focus:ring-primary/20"
                required
              />
            </div>
            <div className="flex items-center space-x-3 p-4 rounded-xl bg-accent/50 border border-border/50">
              <Checkbox
                id="headquarters"
                checked={formData.isHeadquarters}
                onCheckedChange={(checked) => setFormData({ ...formData, isHeadquarters: checked as boolean })}
                className="rounded-md"
              />
              <Label htmlFor="headquarters" className="text-sm font-medium cursor-pointer flex-1">
                Marcar como sucursal matriz
              </Label>
            </div>
          </div>
          <DialogFooter className="px-8 py-6 border-t border-border/50 flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={saving}
              className="flex-1 h-11 rounded-xl border-border/50 hover:bg-accent"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={saving}
              className="flex-1 h-11 rounded-xl bg-primary hover:bg-primary/90 text-white font-medium"
            >
              {saving ? "Guardando..." : "Agregar Sucursal"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
