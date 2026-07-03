"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { Loader2, ChevronLeft } from 'lucide-react'
import { PaymentTypeSelector } from "./payment-type-selector"

interface Branch {
  id: string
  name: string
  code: string
}

interface Employee {
  id: string
  full_name: string
  role: string
  branch_id: string
}

interface PaymentFormProps {
  branches: Branch[]
  branch_id: string
  isAdmin: boolean
  onSuccess: () => void
  currentMonth: string
}

interface EmployeeFormProps {
  paymentType: string
  recipientName: string
  description: string
  onRecipientChange: (value: string) => void
  onDescriptionChange: (value: string) => void
  branchId: string
  isAdmin: boolean
}

interface UtilityFormProps {
  paymentType: string
  recipientName: string
  description: string
  onRecipientChange: (value: string) => void
  onDescriptionChange: (value: string) => void
}

interface InsuranceFormProps {
  paymentType: string
  recipientName: string
  description: string
  onRecipientChange: (value: string) => void
  onDescriptionChange: (value: string) => void
}

function EmployeePaymentFields({
  recipientName,
  description,
  onRecipientChange,
  onDescriptionChange,
  branchId,
  isAdmin,
}: EmployeeFormProps) {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        setLoading(true)
        const url = `/api/employees?branch_id=${branchId}`
        const response = await fetch(url)
        if (!response.ok) throw new Error("Failed to fetch employees")
        const data = await response.json()
        setEmployees(data)
      } catch (error) {
        console.error("[v0] Error fetching employees:", error)
        setEmployees([])
      } finally {
        setLoading(false)
      }
    }

    if (branchId) {
      fetchEmployees()
    }
  }, [branchId])

  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="employeeName">Selecciona un Empleado *</Label>
        <Select value={recipientName} onValueChange={onRecipientChange}>
          <SelectTrigger id="employeeName" disabled={loading || employees.length === 0}>
            <SelectValue placeholder={loading ? "Cargando empleados..." : "Selecciona un empleado"} />
          </SelectTrigger>
          <SelectContent>
            {employees.length === 0 ? (
              <SelectItem value="" disabled>
                {loading ? "Cargando..." : "No hay empleados disponibles"}
              </SelectItem>
            ) : (
              employees.map((employee) => (
                <SelectItem key={employee.id} value={employee.full_name}>
                  {employee.full_name} ({employee.role})
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="employeeDescription">Detalles (opcional)</Label>
        <Textarea
          id="employeeDescription"
          placeholder="Ej: Salario mes de noviembre, bonificación por..."
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          className="resize-none"
          rows={3}
        />
      </div>
    </>
  )
}

function UtilityPaymentFields({
  recipientName,
  description,
  onRecipientChange,
  onDescriptionChange,
}: UtilityFormProps) {
  const UTILITY_TYPES = [
    "Agua",
    "Luz",
    "Teléfono",
    "Internet",
    "Otros"
  ]

  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="utilityType">Tipo de Servicio *</Label>
        <Select value={recipientName} onValueChange={onRecipientChange}>
          <SelectTrigger id="utilityType">
            <SelectValue placeholder="Selecciona el servicio" />
          </SelectTrigger>
          <SelectContent>
            {UTILITY_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="utilityDescription">Detalles (opcional)</Label>
        <Textarea
          id="utilityDescription"
          placeholder="Ej: Factura #12345, período de..."
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          className="resize-none"
          rows={3}
        />
      </div>
    </>
  )
}

function InsurancePaymentFields({
  recipientName,
  description,
  onRecipientChange,
  onDescriptionChange,
}: InsuranceFormProps) {
  const INSURANCE_TYPES = [
    "Seguro General",
    "Seguro de Empleados",
    "Seguro de Propiedad",
    "Otros"
  ]

  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="insuranceProvider">Aseguradora *</Label>
        <Input
          id="insuranceProvider"
          placeholder="Ej: Aseguradora XYZ"
          value={recipientName}
          onChange={(e) => onRecipientChange(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="insuranceDescription">Tipo de Póliza (opcional)</Label>
        <Select value={description} onValueChange={onDescriptionChange}>
          <SelectTrigger id="insuranceDescription">
            <SelectValue placeholder="Selecciona el tipo" />
          </SelectTrigger>
          <SelectContent>
            {INSURANCE_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </>
  )
}

export function PaymentForm({
  branches,
  branch_id,
  isAdmin,
  onSuccess,
  currentMonth,
}: PaymentFormProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [selectedType, setSelectedType] = useState<string>("")
  const [formData, setFormData] = useState({
    amount: "",
    recipientName: "",
    description: "",
    selectedBranchId: branch_id,
    date: new Date().toISOString().split("T")[0],
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedType || !formData.amount || !formData.recipientName) {
      toast({
        title: "Error",
        description: "Por favor completa todos los campos requeridos",
        variant: "destructive",
      })
      return
    }

    try {
      setLoading(true)
      const response = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          paymentType: selectedType,
          amount: parseFloat(formData.amount),
          month: currentMonth,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || "Error al registrar pago")
      }

      setFormData({
        amount: "",
        recipientName: "",
        description: "",
        selectedBranchId: branch_id,
        date: new Date().toISOString().split("T")[0],
      })
      setSelectedType("")

      toast({
        title: "Éxito",
        description: "Pago registrado correctamente",
      })

      onSuccess()
    } catch (error: any) {
      console.error("[v0] Error submitting payment:", error)
      toast({
        title: "Error",
        description: error.message || "No se pudo registrar el pago",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Registrar Nuevo Pago</CardTitle>
        <CardDescription>
          {selectedType 
            ? "Completa los detalles del pago"
            : "Selecciona el tipo de pago para comenzar"
          }
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <PaymentTypeSelector
            selected={selectedType}
            onSelect={setSelectedType}
          />

          {/* Show fields only when a type is selected */}
          {selectedType && (
            <>
              <div className="border-t pt-6 space-y-4">
                <h3 className="font-semibold text-foreground">Detalles del pago</h3>

                {isAdmin && (
                  <div className="space-y-2">
                    <Label htmlFor="branch">Sucursal</Label>
                    <Select
                      value={formData.selectedBranchId}
                      onValueChange={(value) =>
                        setFormData((prev) => ({ ...prev, selectedBranchId: value }))
                      }
                    >
                      <SelectTrigger id="branch">
                        <SelectValue placeholder="Selecciona una sucursal" />
                      </SelectTrigger>
                      <SelectContent>
                        {branches.map((branch) => (
                          <SelectItem key={branch.id} value={branch.id}>
                            {branch.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {selectedType === "employee" && (
                  <EmployeePaymentFields
                    paymentType={selectedType}
                    recipientName={formData.recipientName}
                    description={formData.description}
                    onRecipientChange={(value) =>
                      setFormData((prev) => ({ ...prev, recipientName: value }))
                    }
                    onDescriptionChange={(value) =>
                      setFormData((prev) => ({ ...prev, description: value }))
                    }
                    branchId={formData.selectedBranchId}
                    isAdmin={isAdmin}
                  />
                )}

                {selectedType === "utility" && (
                  <UtilityPaymentFields
                    paymentType={selectedType}
                    recipientName={formData.recipientName}
                    description={formData.description}
                    onRecipientChange={(value) =>
                      setFormData((prev) => ({ ...prev, recipientName: value }))
                    }
                    onDescriptionChange={(value) =>
                      setFormData((prev) => ({ ...prev, description: value }))
                    }
                  />
                )}

                {selectedType === "insurance" && (
                  <InsurancePaymentFields
                    paymentType={selectedType}
                    recipientName={formData.recipientName}
                    description={formData.description}
                    onRecipientChange={(value) =>
                      setFormData((prev) => ({ ...prev, recipientName: value }))
                    }
                    onDescriptionChange={(value) =>
                      setFormData((prev) => ({ ...prev, description: value }))
                    }
                  />
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="amount">Monto (C$) *</Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={formData.amount}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, amount: e.target.value }))
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="date">Fecha</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.date}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, date: e.target.value }))
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedType("")}
                  className="flex-1"
                >
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Atrás
                </Button>
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Registrando...
                    </>
                  ) : (
                    "Registrar Pago"
                  )}
                </Button>
              </div>
            </>
          )}
        </form>
      </CardContent>
    </Card>
  )
}
