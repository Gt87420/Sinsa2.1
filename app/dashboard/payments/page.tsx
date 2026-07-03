'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Users, Zap, Shield, DollarSign, ArrowLeft } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface Payment {
  id: string
  payment_type: string
  amount: number
  recipient_name: string
  description?: string
  date: string
  branch_id?: string
  created_at: string
}

interface Employee {
  id: string
  full_name: string
  role: string
}

interface PaymentTypeOption {
  value: string
  label: string
  description: string
  icon: React.ReactNode
  color: string
}

const PAYMENT_TYPES: PaymentTypeOption[] = [
  {
    value: 'employee',
    label: 'Pago a Empleado',
    description: 'Salarios y bonificaciones',
    icon: <Users className="h-8 w-8" />,
    color: 'from-blue-500 to-blue-600',
  },
  {
    value: 'utility',
    label: 'Servicios Básicos',
    description: 'Agua, luz, teléfono, internet',
    icon: <Zap className="h-8 w-8" />,
    color: 'from-yellow-500 to-yellow-600',
  },
  {
    value: 'insurance',
    label: 'Seguros',
    description: 'Pólizas y coberturas',
    icon: <Shield className="h-8 w-8" />,
    color: 'from-green-500 to-green-600',
  },
]

const UTILITY_TYPES = ['Agua', 'Luz', 'Teléfono', 'Internet']

export default function PaymentsPage() {
  const { toast } = useToast()
  const [payments, setPayments] = useState<Payment[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loadingPayments, setLoadingPayments] = useState(true)
  const [loadingEmployees, setLoadingEmployees] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [showTypeSelector, setShowTypeSelector] = useState(true)

  // Form state
  const [paymentType, setPaymentType] = useState('employee')
  const [amount, setAmount] = useState('')
  const [recipientName, setRecipientName] = useState('')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [utilityType, setUtilityType] = useState('Agua')

  useEffect(() => {
    loadPayments()
  }, [])

  useEffect(() => {
    if (paymentType === 'employee' && showTypeSelector === false) {
      loadEmployees()
    }
  }, [paymentType, showTypeSelector])

  const loadPayments = async () => {
    try {
      setLoadingPayments(true)
      const response = await fetch('/api/payments')

      if (!response.ok) {
        throw new Error('Error loading payments')
      }

      const data = await response.json()
      setPayments(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('[v0] Error loading payments:', error)
      toast({
        title: 'Error',
        description: 'No se pudieron cargar los pagos',
        variant: 'destructive',
      })
    } finally {
      setLoadingPayments(false)
    }
  }

  const loadEmployees = async () => {
    try {
      setLoadingEmployees(true)
      const response = await fetch('/api/employees')

      if (!response.ok) {
        throw new Error('Error loading employees')
      }

      const data = await response.json()
      setEmployees(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('[v0] Error loading employees:', error)
      toast({
        title: 'Error',
        description: 'No se pudieron cargar los empleados',
        variant: 'destructive',
      })
    } finally {
      setLoadingEmployees(false)
    }
  }

  const handleSelectPaymentType = (type: string) => {
    setPaymentType(type)
    setShowTypeSelector(false)
    setAmount('')
    setRecipientName('')
    setDescription('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!amount || !recipientName) {
      toast({
        title: 'Error',
        description: 'Por favor completa todos los campos requeridos',
        variant: 'destructive',
      })
      return
    }

    try {
      setSubmitting(true)

      const response = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentType: paymentType === 'utility' ? `${paymentType}-${utilityType}` : paymentType,
          amount: parseFloat(amount),
          recipientName,
          description,
          date,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Error creating payment')
      }

      const newPayment = await response.json()
      setPayments((prev) => [newPayment, ...prev])

      // Reset form
      setAmount('')
      setRecipientName('')
      setDescription('')
      setPaymentType('employee')
      setUtilityType('Agua')
      setDate(new Date().toISOString().split('T')[0])
      setShowTypeSelector(true)

      toast({
        title: 'Éxito',
        description: 'Pago registrado correctamente',
      })
    } catch (error: any) {
      console.error('[v0] Error creating payment:', error)
      toast({
        title: 'Error',
        description: error.message || 'Error al registrar el pago',
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const getPaymentTypeLabel = (type: string) => {
    const baseType = type.split('-')[0]
    return PAYMENT_TYPES.find((pt) => pt.value === baseType)?.label || type
  }

  const getPaymentTypeColor = (type: string) => {
    const baseType = type.split('-')[0]
    return PAYMENT_TYPES.find((pt) => pt.value === baseType)?.color || 'bg-gray-100 text-gray-800'
  }

  const totalPayments = payments.reduce((sum, p) => sum + p.amount, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-primary/10 rounded-xl">
          <DollarSign className="h-8 w-8 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-semibold text-foreground">Registro de Pagos</h1>
          <p className="text-muted-foreground mt-1">
            Registra pagos a empleados, servicios básicos y seguros
          </p>
        </div>
      </div>

      {/* MOSTRAR SELECTOR DE TIPO O FORMULARIO */}
      {showTypeSelector ? (
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-2">Selecciona el tipo de pago</h2>
            <p className="text-sm text-muted-foreground">
              Elige la categoría correspondiente para registrar el pago
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PAYMENT_TYPES.map((type) => (
              <Card
                key={type.value}
                className="cursor-pointer transition-all duration-200 border-2 hover:shadow-lg hover:border-primary/50"
                onClick={() => handleSelectPaymentType(type.value)}
              >
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center text-center space-y-3">
                    <div className={cn('p-3 rounded-full text-white', `bg-gradient-to-br ${type.color}`)}>
                      {type.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{type.label}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{type.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* RESUMEN Y HISTORIAL */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Total de Pagos</p>
                  <p className="text-2xl font-bold text-foreground">C$ {totalPayments.toFixed(2)}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Cantidad de Pagos</p>
                  <p className="text-2xl font-bold text-foreground">{payments.length}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Promedio por Pago</p>
                  <p className="text-2xl font-bold text-foreground">
                    C$ {payments.length > 0 ? (totalPayments / payments.length).toFixed(2) : '0.00'}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* HISTORIAL */}
          <Card>
            <CardHeader>
              <CardTitle>Historial de Pagos</CardTitle>
              <CardDescription>{payments.length} pagos registrados</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingPayments ? (
                <div className="space-y-2">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : payments.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No hay pagos registrados aún</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Fecha</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Beneficiario</TableHead>
                        <TableHead className="text-right">Monto</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {payments.map((payment) => {
                        const dateObj = new Date(payment.date)
                        const formattedDate = `${String(dateObj.getDate()).padStart(2, '0')}/${String(dateObj.getMonth() + 1).padStart(2, '0')}/${dateObj.getFullYear()}`

                        return (
                          <TableRow key={payment.id} className="hover:bg-muted/50">
                            <TableCell className="font-medium">{formattedDate}</TableCell>
                            <TableCell>
                              <Badge className={getPaymentTypeColor(payment.payment_type)}>
                                {getPaymentTypeLabel(payment.payment_type)}
                              </Badge>
                            </TableCell>
                            <TableCell>{payment.recipient_name}</TableCell>
                            <TableCell className="text-right font-semibold">
                              C$ {payment.amount.toFixed(2)}
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Registrar {PAYMENT_TYPES.find((t) => t.value === paymentType)?.label}</CardTitle>
                <CardDescription>Completa los detalles del pago</CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowTypeSelector(true)}
                className="gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Atrás
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {paymentType === 'utility' && (
                <div className="space-y-2">
                  <Label>Tipo de Servicio</Label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {UTILITY_TYPES.map((utility) => (
                      <Button
                        key={utility}
                        type="button"
                        variant={utilityType === utility ? 'default' : 'outline'}
                        onClick={() => setUtilityType(utility)}
                      >
                        {utility}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  {paymentType === 'employee' ? (
                    <>
                      <Label htmlFor="recipient">Beneficiario *</Label>
                      <Select value={recipientName} onValueChange={setRecipientName}>
                        <SelectTrigger id="recipient" disabled={loadingEmployees}>
                          <SelectValue placeholder="Selecciona un empleado" />
                        </SelectTrigger>
                        <SelectContent>
                          {employees.length === 0 ? (
                            <div className="p-2 text-sm text-muted-foreground">
                              No hay empleados disponibles
                            </div>
                          ) : (
                            employees.map((employee) => (
                              <SelectItem key={employee.id} value={employee.full_name}>
                                <span className="font-medium">{employee.full_name}</span>
                                <span className="text-xs text-muted-foreground ml-2">
                                  ({employee.role})
                                </span>
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                    </>
                  ) : (
                    <>
                      <Label htmlFor="recipient">Beneficiario *</Label>
                      <Input
                        id="recipient"
                        placeholder="Nombre del beneficiario"
                        value={recipientName}
                        onChange={(e) => setRecipientName(e.target.value)}
                        required
                      />
                    </>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="amount">Monto (C$) *</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="date">Fecha</Label>
                <Input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descripción (Opcional)</Label>
                <Textarea
                  id="description"
                  placeholder="Detalle adicional del pago..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="resize-none"
                />
              </div>

              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={submitting}
                  className="flex-1"
                >
                  {submitting ? 'Guardando...' : 'Registrar Pago'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowTypeSelector(true)}
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
