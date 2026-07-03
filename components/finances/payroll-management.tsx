"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, Plus, Trash2, Users, Filter } from 'lucide-react'
import { useUserRole } from "@/hooks/use-user-role"

interface PayrollRecord {
  id: string
  profile_id: string
  branch_id: string
  payment_month: string
  base_salary: number
  bonus: number
  deductions: number
  net_payment: number
  payment_method: string
  status: string
  profiles?: { full_name: string; email: string }
}

interface Worker {
  id: string
  full_name: string
  email: string
  branch_id: string
}

export function PayrollManagement({ branches, workers }: { branches: any[]; workers: Worker[] }) {
  const { profile } = useUserRole()
  const [payroll, setPayroll] = useState<PayrollRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedBranch, setSelectedBranch] = useState<string>(
    profile?.role === "Supervisor" && profile?.branch_id ? profile.branch_id : branches[0]?.id || "",
  )
  const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString().split("T")[0])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    profile_id: "",
    base_salary: "",
    bonus: "0",
    deductions: "0",
    payment_method: "transfer",
  })

  const accessibleBranches = profile?.role === "Supervisor" && profile?.branch_id ? branches.filter((b) => b.id === profile.branch_id) : branches

  useEffect(() => {
    fetchPayroll()
  }, [selectedBranch, selectedMonth])

  const fetchPayroll = async () => {
    setLoading(true)
    const response = await fetch(
      `/api/payroll?branch_id=${selectedBranch}&payment_month=${selectedMonth.substring(0, 7)}`,
    )
    const data = await response.json()
    setPayroll(data)
    setLoading(false)
  }

  const handleAddPayroll = async (e: React.FormEvent) => {
    e.preventDefault()

    const baseSalary = Number.parseFloat(formData.base_salary)
    const bonus = Number.parseFloat(formData.bonus)
    const deductions = Number.parseFloat(formData.deductions)
    const netPayment = baseSalary + bonus - deductions

    const response = await fetch("/api/payroll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        profile_id: formData.profile_id,
        branch_id: selectedBranch,
        payment_month: selectedMonth.substring(0, 7),
        base_salary: baseSalary,
        bonus,
        deductions,
        net_payment: netPayment,
        payment_method: formData.payment_method,
        status: "pending",
      }),
    })

    if (response.ok) {
      setFormData({ profile_id: "", base_salary: "", bonus: "0", deductions: "0", payment_method: "transfer" })
      setShowForm(false)
      await fetchPayroll()
    }
  }

  const handleDeletePayroll = async (id: string) => {
    if (!confirm("¿Seguro que deseas eliminar este registro de nómina?")) return

    const response = await fetch(`/api/payroll/${id}`, { method: "DELETE" })
    if (response.ok) {
      await fetchPayroll()
    }
  }

  const branchWorkers = workers.filter((w) => w.branch_id === selectedBranch)
  const totalPayroll = payroll.reduce((sum, p) => sum + p.net_payment, 0)
  const totalBonus = payroll.reduce((sum, p) => sum + p.bonus, 0)
  const totalDeductions = payroll.reduce((sum, p) => sum + p.deductions, 0)
  const paidCount = payroll.filter((p) => p.status === "paid").length

  return (
    <div className="space-y-6">
      {profile?.role === "Supervisor" && (
        <Alert className="border-blue-200 bg-blue-50">
          <AlertCircle className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            Solo puedes gestionar la nómina de empleados en tu sucursal: <strong>{accessibleBranches[0]?.name}</strong>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Nómina Total</p>
                <p className="text-3xl font-bold text-primary">C$ {totalPayroll.toFixed(2)}</p>
              </div>
              <Users className="h-10 w-10 text-primary/20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-sm text-muted-foreground mb-3">Detalles</p>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Bonos: C$ {totalBonus.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Descuentos: C$ {totalDeductions.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-semibold pt-2 border-t">
                  <span>
                    Pagados: {paidCount}/{payroll.length}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {profile?.role !== "Supervisor" && (
              <div>
                <label className="text-sm font-medium mb-2 block">Sucursal</label>
                <Select value={selectedBranch} onValueChange={setSelectedBranch}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {accessibleBranches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id}>
                        {branch.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div>
              <label className="text-sm font-medium mb-2 block">Mes</label>
              <Input
                type="month"
                value={selectedMonth.substring(0, 7)}
                onChange={(e) => setSelectedMonth(e.target.value + "-01")}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Registro de Nómina</CardTitle>
            <CardDescription>Gestión de pagos a trabajadores</CardDescription>
          </div>
          <Button onClick={() => setShowForm(!showForm)} className="gap-2">
            <Plus className="h-4 w-4" />
            Nuevo Pago
          </Button>
        </CardHeader>

        {showForm && (
          <CardContent className="border-t pt-6">
            <form onSubmit={handleAddPayroll} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium mb-2 block">Trabajador</label>
                  <Select
                    value={formData.profile_id}
                    onValueChange={(v) => setFormData({ ...formData, profile_id: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      {branchWorkers.map((worker) => (
                        <SelectItem key={worker.id} value={worker.id}>
                          {worker.full_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Salario Base (C$)</label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.base_salary}
                    onChange={(e) => setFormData({ ...formData, base_salary: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium mb-2 block">Bonos (C$)</label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.bonus}
                    onChange={(e) => setFormData({ ...formData, bonus: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Descuentos (C$)</label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.deductions}
                    onChange={(e) => setFormData({ ...formData, deductions: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Método de Pago</label>
                <Select
                  value={formData.payment_method}
                  onValueChange={(v) => setFormData({ ...formData, payment_method: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Efectivo</SelectItem>
                    <SelectItem value="transfer">Transferencia</SelectItem>
                    <SelectItem value="check">Cheque</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2">
                <Button type="submit">Registrar Pago</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        )}

        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Cargando nómina...</div>
          ) : payroll.length === 0 ? (
            <div className="text-center py-8">
              <AlertCircle className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground">No hay registros de nómina para este período</p>
            </div>
          ) : (
            <div className="space-y-3">
              {payroll.map((record) => (
                <div
                  key={record.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h4 className="font-semibold">{record.profiles?.full_name}</h4>
                      <Badge variant="outline">
                        {record.payment_method === "cash"
                          ? "Efectivo"
                          : record.payment_method === "transfer"
                            ? "Transferencia"
                            : "Cheque"}
                      </Badge>
                      <Badge
                        className={
                          record.status === "paid"
                            ? "bg-green-500/10 text-green-600"
                            : "bg-yellow-500/10 text-yellow-600"
                        }
                      >
                        {record.status === "paid" ? "Pagado" : "Pendiente"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{record.profiles?.email}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-lg font-bold">C$ {record.net_payment.toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">
                        Base: {record.base_salary.toFixed(2)} + Bonos: {record.bonus.toFixed(2)} - Desc:{" "}
                        {record.deductions.toFixed(2)}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeletePayroll(record.id)}
                      className="text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
