'use client'

import { Card, CardContent } from "@/components/ui/card"
import { Users, Zap, Shield } from 'lucide-react'
import { cn } from "@/lib/utils"

interface PaymentType {
  value: string
  label: string
  description: string
  icon: React.ReactNode
  color: string
}

interface PaymentTypeSelectorProps {
  selected: string
  onSelect: (value: string) => void
}

const PAYMENT_TYPES: PaymentType[] = [
  {
    value: "employee",
    label: "Pago a Empleado",
    description: "Salarios y bonificaciones",
    icon: <Users className="h-8 w-8" />,
    color: "from-blue-500 to-blue-600"
  },
  {
    value: "utility",
    label: "Servicios Básicos",
    description: "Agua, luz, teléfono, internet",
    icon: <Zap className="h-8 w-8" />,
    color: "from-yellow-500 to-yellow-600"
  },
  {
    value: "insurance",
    label: "Seguros",
    description: "Pólizas y coberturas",
    icon: <Shield className="h-8 w-8" />,
    color: "from-green-500 to-green-600"
  },
]

export function PaymentTypeSelector({
  selected,
  onSelect,
}: PaymentTypeSelectorProps) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-2">Selecciona el tipo de pago</h2>
        <p className="text-sm text-muted-foreground">Elige la categoría correspondiente para registrar el pago</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PAYMENT_TYPES.map((type) => (
          <Card
            key={type.value}
            className={cn(
              "cursor-pointer transition-all duration-200 border-2 hover:shadow-lg",
              selected === type.value
                ? `border-primary bg-primary/5 shadow-md`
                : "border-muted hover:border-primary/50"
            )}
            onClick={() => onSelect(type.value)}
          >
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center space-y-3">
                <div className={cn(
                  "p-3 rounded-full text-white",
                  `bg-gradient-to-br ${type.color}`
                )}>
                  {type.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{type.label}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{type.description}</p>
                </div>
                {selected === type.value && (
                  <div className="mt-2 pt-2 border-t border-primary/20">
                    <span className="text-xs font-medium text-primary">Seleccionado</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
