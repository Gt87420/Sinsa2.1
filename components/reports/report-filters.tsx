"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { branches } from "@/lib/branches"
import { Calendar, Building2, FileText, GitCompare } from "lucide-react"

export function ReportFilters() {
  return (
    <Card className="border-2 border-primary/20 shadow-md">
      <CardContent className="pt-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-primary/10 rounded-md">
                <Calendar className="h-4 w-4 text-primary" />
              </div>
              <Label htmlFor="period" className="font-semibold text-foreground">
                Período de Tiempo
              </Label>
            </div>
            <Select defaultValue="today">
              <SelectTrigger id="period" className="border-primary/30 focus:ring-primary">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Hoy</SelectItem>
                <SelectItem value="week">Esta Semana</SelectItem>
                <SelectItem value="month">Este Mes</SelectItem>
                <SelectItem value="quarter">Este Trimestre</SelectItem>
                <SelectItem value="year">Este Año</SelectItem>
                <SelectItem value="custom">Personalizado</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-accent/10 rounded-md">
                <Building2 className="h-4 w-4 text-accent" />
              </div>
              <Label htmlFor="branch-filter" className="font-semibold text-foreground">
                Ubicación
              </Label>
            </div>
            <Select defaultValue="all">
              <SelectTrigger id="branch-filter" className="border-accent/30 focus:ring-accent">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las Sucursales</SelectItem>
                {branches.map((branch) => (
                  <SelectItem key={branch.id} value={branch.id}>
                    {branch.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-blue-500/10 rounded-md">
                <FileText className="h-4 w-4 text-blue-600" />
              </div>
              <Label htmlFor="report-type" className="font-semibold text-foreground">
                Categoría
              </Label>
            </div>
            <Select defaultValue="sales">
              <SelectTrigger id="report-type" className="border-blue-500/30 focus:ring-blue-500">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sales">Ventas</SelectItem>
                <SelectItem value="inventory">Inventario</SelectItem>
                <SelectItem value="returns">Devoluciones</SelectItem>
                <SelectItem value="performance">Rendimiento</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-purple-500/10 rounded-md">
                <GitCompare className="h-4 w-4 text-purple-600" />
              </div>
              <Label htmlFor="comparison" className="font-semibold text-foreground">
                Comparación
              </Label>
            </div>
            <Select defaultValue="previous">
              <SelectTrigger id="comparison" className="border-purple-500/30 focus:ring-purple-500">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="previous">Período Anterior</SelectItem>
                <SelectItem value="year">Año Anterior</SelectItem>
                <SelectItem value="none">Sin Comparación</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
