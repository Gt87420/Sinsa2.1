"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertTriangle, CheckCircle2 } from "lucide-react"

export function IncidentReport() {
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 5000)
  }

  return (
    <div className="space-y-6">
      <Alert className="border-primary/50 bg-primary/5">
        <AlertTriangle className="h-4 w-4 text-primary" />
        <AlertDescription>
          Use este formulario para reportar cualquier irregularidad, violación de seguridad o conducta sospechosa. Los
          reportes son confidenciales y serán investigados dentro de las 24 horas.
        </AlertDescription>
      </Alert>

      {submitted && (
        <Alert className="border-green-500/50 bg-green-500/5">
          <CheckCircle2 className="h-4 w-4 text-green-500" />
          <AlertDescription className="text-green-500">
            Su reporte ha sido enviado exitosamente. Recibirá una confirmación por correo electrónico y el equipo de
            gobernanza iniciará la investigación.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Formulario de Reporte de Incidentes</CardTitle>
          <CardDescription>Complete todos los campos con la mayor precisión posible</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="reporter-name">Nombre del Reportante</Label>
                <Input id="reporter-name" placeholder="Su nombre completo" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reporter-email">Correo Electrónico</Label>
                <Input id="reporter-email" type="email" placeholder="correo@sinsa.com.ni" required />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="incident-type">Tipo de Incidente</Label>
                <Select required>
                  <SelectTrigger id="incident-type">
                    <SelectValue placeholder="Seleccione el tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="data-breach">Violación de Datos</SelectItem>
                    <SelectItem value="unauthorized-access">Acceso No Autorizado</SelectItem>
                    <SelectItem value="data-manipulation">Manipulación de Datos</SelectItem>
                    <SelectItem value="policy-violation">Violación de Políticas</SelectItem>
                    <SelectItem value="suspicious-activity">Actividad Sospechosa</SelectItem>
                    <SelectItem value="system-error">Error del Sistema</SelectItem>
                    <SelectItem value="other">Otro</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="severity">Nivel de Gravedad</Label>
                <Select required>
                  <SelectTrigger id="severity">
                    <SelectValue placeholder="Seleccione la gravedad" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="critical">Crítico</SelectItem>
                    <SelectItem value="high">Alto</SelectItem>
                    <SelectItem value="medium">Medio</SelectItem>
                    <SelectItem value="low">Bajo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="incident-date">Fecha y Hora del Incidente</Label>
              <Input id="incident-date" type="datetime-local" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Ubicación / Sucursal</Label>
              <Select required>
                <SelectTrigger id="location">
                  <SelectValue placeholder="Seleccione la sucursal" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="casa-matriz">Casa Matriz</SelectItem>
                  <SelectItem value="metrocentro">Metrocentro Managua</SelectItem>
                  <SelectItem value="leon">León</SelectItem>
                  <SelectItem value="granada">Granada</SelectItem>
                  <SelectItem value="masaya">Masaya</SelectItem>
                  <SelectItem value="multiple">Múltiples Ubicaciones</SelectItem>
                  <SelectItem value="unknown">Desconocido</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descripción Detallada del Incidente</Label>
              <Textarea
                id="description"
                placeholder="Describa el incidente con el mayor detalle posible, incluyendo qué sucedió, quién estuvo involucrado, y cualquier evidencia relevante..."
                rows={6}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="witnesses">Testigos o Personas Involucradas (Opcional)</Label>
              <Input id="witnesses" placeholder="Nombres de testigos o personas involucradas" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="evidence">Evidencia o Documentación (Opcional)</Label>
              <Textarea
                id="evidence"
                placeholder="Describa cualquier evidencia disponible (capturas de pantalla, documentos, logs, etc.)"
                rows={3}
              />
            </div>

            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
              <input type="checkbox" id="confidential" className="mt-1" required />
              <Label htmlFor="confidential" className="text-sm cursor-pointer">
                Confirmo que la información proporcionada es veraz y comprendo que los reportes falsos pueden resultar
                en acciones disciplinarias. Entiendo que este reporte será tratado con confidencialidad.
              </Label>
            </div>

            <div className="flex gap-3">
              <Button type="submit" className="bg-primary hover:bg-primary/90">
                Enviar Reporte
              </Button>
              <Button type="button" variant="outline">
                Cancelar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="bg-muted/50">
        <CardContent className="pt-6">
          <div className="space-y-3">
            <p className="font-medium">¿Qué sucede después de enviar un reporte?</p>
            <ol className="space-y-2 text-sm text-muted-foreground ml-4">
              <li>1. Recibirá una confirmación por correo electrónico con un número de caso</li>
              <li>2. El equipo de gobernanza revisará el reporte dentro de las 24 horas</li>
              <li>3. Se iniciará una investigación según la gravedad del incidente</li>
              <li>4. Será contactado si se requiere información adicional</li>
              <li>5. Recibirá actualizaciones sobre el estado de la investigación</li>
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
