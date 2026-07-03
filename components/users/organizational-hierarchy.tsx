'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ChevronRight, Users, Shield, DollarSign, Package } from 'lucide-react'

interface HierarchyLevel {
  role: string
  description: string
  color: string
  icon: React.ReactNode
  responsibilities: string[]
  authority: string[]
  reportsTo?: string
}

const ORGANIZATIONAL_HIERARCHY: HierarchyLevel[] = [
  {
    role: "Administrador",
    description: "Máxima autoridad de la organización",
    color: "bg-red-500/10 text-red-500 border-red-500/20",
    icon: <Shield className="h-6 w-6" />,
    responsibilities: [
      "Supervisar todas las operaciones de la empresa",
      "Gestionar usuarios y permisos del sistema",
      "Aprobar decisiones estratégicas",
      "Acceso total a reportes financieros y operacionales",
      "Gestión de sucursales"
    ],
    authority: [
      "Crear y eliminar usuarios",
      "Asignar roles y permisos",
      "Acceder a datos de todas las sucursales",
      "Generar reportes completos",
      "Gestionar políticas y procedimientos"
    ],
  },
  {
    role: "Supervisor",
    description: "Encargado de sucursal y operaciones",
    color: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    icon: <Users className="h-6 w-6" />,
    reportsTo: "Administrador",
    responsibilities: [
      "Supervisar operaciones de la sucursal",
      "Gestionar personal de la sucursal",
      "Revisar reportes de ventas y gastos",
      "Autorizar gastos operacionales",
      "Reportar a administración"
    ],
    authority: [
      "Supervisar vendedores y personal de caja",
      "Acceso a reportes de su sucursal",
      "Gestionar inventario local",
      "Procesar devoluciones",
      "Generar órdenes de compra"
    ],
  },
  {
    role: "Cajero",
    description: "Encargado de transacciones y pagos",
    color: "bg-green-500/10 text-green-500 border-green-500/20",
    icon: <DollarSign className="h-6 w-6" />,
    reportsTo: "Supervisor",
    responsibilities: [
      "Procesar ventas y pagos",
      "Manejar caja",
      "Registrar ingresos",
      "Procesar devoluciones",
      "Reportar discrepancias"
    ],
    authority: [
      "Registrar nuevas ventas",
      "Procesar pagos",
      "Ver historial de transacciones",
      "Consultar disponibilidad de productos",
      "Imprimir recibos"
    ],
  },
  {
    role: "Inventario",
    description: "Encargado de control de stock",
    color: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    icon: <Package className="h-6 w-6" />,
    reportsTo: "Supervisor",
    responsibilities: [
      "Mantener control de inventario",
      "Procesar recibos de mercancía",
      "Realizar conteos físicos",
      "Actualizar niveles de stock",
      "Reportar faltantes"
    ],
    authority: [
      "Consultar niveles de inventario",
      "Registrar recibos de compra",
      "Ajustar cantidades de productos",
      "Generar reportes de inventario",
      "Registrar productos dañados"
    ],
  },
]

export function OrganizationalHierarchy() {
  return (
    <div className="space-y-6">
      {/* Estructura Visual */}
      <Card className="border-l-4 border-l-primary">
        <CardHeader>
          <CardTitle>Cadena de Mando</CardTitle>
          <CardDescription>
            Estructura jerárquica de la organización
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {ORGANIZATIONAL_HIERARCHY.map((level, index) => (
              <div key={level.role} className="relative">
                <div className={`rounded-lg border-2 p-4 ${level.color}`}>
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 mt-1">
                      {level.icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-lg">{level.role}</h3>
                        <Badge variant="outline" className={level.color}>
                          {index + 1}° nivel
                        </Badge>
                      </div>
                      <p className="text-sm opacity-90 mb-3">{level.description}</p>
                      
                      {level.reportsTo && (
                        <div className="text-xs opacity-75 mb-3 flex items-center gap-1">
                          <ChevronRight className="h-3 w-3" />
                          Reporta a: <span className="font-medium">{level.reportsTo}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Flecha entre niveles */}
                {index < ORGANIZATIONAL_HIERARCHY.length - 1 && (
                  <div className="flex justify-center py-2">
                    <div className="w-1 h-6 bg-gradient-to-b from-primary/50 to-primary/20 rounded-full" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Detalles de Responsabilidades y Autoridad */}
      <div className="grid gap-6 md:grid-cols-2">
        {ORGANIZATIONAL_HIERARCHY.map((level) => (
          <Card key={level.role} className="hover:shadow-lg transition-all">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className={`p-2 rounded-lg ${level.color}`}>
                  {level.icon}
                </div>
                <div>
                  <CardTitle className="text-base">{level.role}</CardTitle>
                  <CardDescription className="text-xs mt-0.5">
                    Nivel jerárquico
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Responsabilidades */}
              <div>
                <h4 className="font-semibold text-sm mb-2 text-foreground">Responsabilidades</h4>
                <ul className="space-y-1">
                  {level.responsibilities.map((responsibility, idx) => (
                    <li key={idx} className="text-sm text-muted-foreground flex gap-2">
                      <span className="text-primary font-bold">•</span>
                      {responsibility}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Autoridad */}
              <div>
                <h4 className="font-semibold text-sm mb-2 text-foreground">Autoridad</h4>
                <ul className="space-y-1">
                  {level.authority.map((auth, idx) => (
                    <li key={idx} className="text-sm text-muted-foreground flex gap-2">
                      <span className="text-green-500 font-bold">✓</span>
                      {auth}
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Leyenda y Notas */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Notas Importantes</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex gap-2">
              <span className="text-primary font-bold">•</span>
              La cadena de mando define la autoridad y responsabilidad dentro de la organización
            </li>
            <li className="flex gap-2">
              <span className="text-primary font-bold">•</span>
              Cada nivel reporta al nivel superior en la jerarquía
            </li>
            <li className="flex gap-2">
              <span className="text-primary font-bold">•</span>
              Los permisos de acceso se asignan según el rol específico del usuario
            </li>
            <li className="flex gap-2">
              <span className="text-primary font-bold">•</span>
              Los Supervisores solo pueden ver información de su sucursal asignada
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
