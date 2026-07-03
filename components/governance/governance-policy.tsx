import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Database, Building2, Users, RefreshCw, FileCheck } from "lucide-react"

export function GovernancePolicy() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-primary" />
            <CardTitle>Programa de Gobernanza de Datos</CardTitle>
          </div>
          <CardDescription>Estructura y reglas para la gestión de dominios y subdominios</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="p-4 rounded-lg bg-muted/50">
              <p className="font-medium mb-2">Objetivo del Programa</p>
              <p className="text-sm text-muted-foreground">
                Establecer reglas claras para la incorporación y gestión de dominios y subdominios en el sistema
                multi-sucursal de SINSA Nicaragua, garantizando la integridad, consistencia y seguridad de los datos.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            <CardTitle>Estructura de Dominios</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-4 rounded-lg bg-primary/10 border border-primary/20">
              <Badge className="mt-0.5 bg-primary">Principal</Badge>
              <div>
                <p className="font-medium mb-1">Dominio Principal</p>
                <p className="text-sm text-muted-foreground mb-2">SINSA Nicaragua</p>
                <p className="text-xs text-muted-foreground">
                  El dominio principal representa la organización completa y tiene autoridad sobre todos los
                  subdominios.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
              <Badge variant="outline" className="mt-0.5">
                Subdominios
              </Badge>
              <div>
                <p className="font-medium mb-2">Sucursales (5 Subdominios)</p>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>• Casa Matriz (Managua) - Subdominio HQ</li>
                  <li>• Metrocentro Managua - Subdominio MGA-MC</li>
                  <li>• León - Subdominio LEO</li>
                  <li>• Granada - Subdominio GRA</li>
                  <li>• Masaya - Subdominio MAS</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <FileCheck className="h-5 w-5 text-primary" />
            <CardTitle>Reglas de Gobernanza</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
              <Badge variant="outline" className="mt-0.5">
                R1
              </Badge>
              <div>
                <p className="font-medium mb-1">Registro de Estructura Organizacional</p>
                <p className="text-sm text-muted-foreground">
                  Todo dominio y subdominio debe registrar su estructura organizacional completa, incluyendo jerarquía,
                  responsables y áreas funcionales.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
              <Badge variant="outline" className="mt-0.5">
                R2
              </Badge>
              <div>
                <p className="font-medium mb-1">Repositorio Central de Metadatos</p>
                <p className="text-sm text-muted-foreground mb-2">Debe existir un repositorio central que registre:</p>
                <ul className="space-y-1 text-sm text-muted-foreground ml-4">
                  <li>• Datos del dominio/subdominio</li>
                  <li>• Usuarios y roles asignados</li>
                  <li>• Políticas de acceso específicas</li>
                  <li>• Historial de cambios y auditoría</li>
                </ul>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
              <Badge variant="outline" className="mt-0.5">
                R3
              </Badge>
              <div>
                <p className="font-medium mb-1">Sincronización de Datos</p>
                <p className="text-sm text-muted-foreground">
                  Las sucursales deben sincronizar datos con la Casa Matriz en tiempo real o casi real (máximo 5 minutos
                  de latencia). La sincronización incluye ventas, inventario, devoluciones y transferencias.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
              <Badge variant="outline" className="mt-0.5">
                R4
              </Badge>
              <div>
                <p className="font-medium mb-1">Control de Calidad de Datos</p>
                <p className="text-sm text-muted-foreground">
                  Todos los datos ingresados deben pasar por validaciones automáticas de integridad, consistencia y
                  formato antes de ser almacenados en el sistema.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
              <Badge variant="outline" className="mt-0.5">
                R5
              </Badge>
              <div>
                <p className="font-medium mb-1">Auditoría y Trazabilidad</p>
                <p className="text-sm text-muted-foreground">
                  Todas las operaciones críticas (creación, modificación, eliminación de datos) deben ser registradas
                  con información del usuario, fecha/hora y detalles de la operación.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            <CardTitle>Roles y Responsabilidades</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="p-4 rounded-lg bg-muted/50">
              <Badge className="mb-2 bg-red-500">Administrador</Badge>
              <p className="text-sm text-muted-foreground">
                Acceso completo al sistema. Responsable de la gestión de usuarios, configuración de políticas y
                supervisión general.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-muted/50">
              <Badge className="mb-2 bg-blue-500">Supervisor</Badge>
              <p className="text-sm text-muted-foreground">
                Gestión de operaciones de sucursal. Puede aprobar devoluciones, transferencias y generar reportes.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-muted/50">
              <Badge className="mb-2 bg-green-500">Cajero</Badge>
              <p className="text-sm text-muted-foreground">
                Registro de ventas y devoluciones. Acceso limitado a funciones de punto de venta.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-muted/50">
              <Badge className="mb-2 bg-purple-500">Inventario</Badge>
              <p className="text-sm text-muted-foreground">
                Gestión de productos y stock. Puede registrar entradas, salidas y transferencias de inventario.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5 text-primary" />
            <CardTitle>Arquitectura del Sistema</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="p-4 rounded-lg bg-muted/50">
              <p className="font-medium mb-2">Modelo Cliente-Servidor con Réplica de Datos</p>
              <p className="text-sm text-muted-foreground mb-3">
                El sistema utiliza una arquitectura distribuida que garantiza disponibilidad y rendimiento:
              </p>

              <div className="space-y-3">
                <div className="pl-4 border-l-2 border-primary">
                  <p className="font-medium text-sm mb-1">Servidor Central (Casa Matriz)</p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Base de datos central maestra</li>
                    <li>• Control de gobernanza y políticas</li>
                    <li>• API REST para comunicación</li>
                    <li>• Sistema de auditoría centralizado</li>
                  </ul>
                </div>

                <div className="pl-4 border-l-2 border-blue-500">
                  <p className="font-medium text-sm mb-1">Servidores Locales (4 Sucursales)</p>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Réplica parcial o completa de la base de datos</li>
                    <li>• Cache local para velocidad de operación</li>
                    <li>• Sincronización bidireccional con servidor central</li>
                    <li>• Operación autónoma en caso de desconexión temporal</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
