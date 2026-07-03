import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Shield, Lock, AlertTriangle, FileText, Scale } from "lucide-react"

export function EthicsManual() {
  return (
    <div className="space-y-6">
      <Alert className="border-primary/50 bg-primary/5">
        <Shield className="h-4 w-4 text-primary" />
        <AlertTitle>Manual de Normas de Ética</AlertTitle>
        <AlertDescription>
          Este manual establece las normas éticas y de conducta que todos los usuarios del sistema deben cumplir. El
          incumplimiento puede resultar en sanciones disciplinarias y legales.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-primary" />
            <CardTitle>1. Acceso y Uso Autorizado</CardTitle>
          </div>
          <CardDescription>Políticas de acceso al sistema</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
              <Badge variant="outline" className="mt-0.5">
                1.1
              </Badge>
              <div>
                <p className="font-medium mb-1">Usuarios Autorizados</p>
                <p className="text-sm text-muted-foreground">
                  Solo usuarios autorizados con rol definido (Administrador, Supervisor, Cajero, Inventario) pueden
                  acceder al sistema. Cada usuario debe tener credenciales únicas e intransferibles.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
              <Badge variant="outline" className="mt-0.5">
                1.2
              </Badge>
              <div>
                <p className="font-medium mb-1">Responsabilidad de Credenciales</p>
                <p className="text-sm text-muted-foreground">
                  Cada usuario es responsable de mantener la confidencialidad de sus credenciales de acceso. Está
                  prohibido compartir contraseñas o permitir el acceso no autorizado a través de su cuenta.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
              <Badge variant="outline" className="mt-0.5">
                1.3
              </Badge>
              <div>
                <p className="font-medium mb-1">Acceso Basado en Roles</p>
                <p className="text-sm text-muted-foreground">
                  Los usuarios solo pueden acceder a las funciones y datos correspondientes a su rol asignado. Intentar
                  acceder a áreas no autorizadas constituye una violación grave.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <CardTitle>2. Protección de Datos</CardTitle>
          </div>
          <CardDescription>Confidencialidad y seguridad de la información</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
              <Badge variant="outline" className="mt-0.5">
                2.1
              </Badge>
              <div>
                <p className="font-medium mb-1">Confidencialidad de Datos</p>
                <p className="text-sm text-muted-foreground">
                  Todos los datos de clientes, transacciones, inventario y operaciones son estrictamente confidenciales.
                  Los usuarios no deben divulgar, compartir o utilizar esta información fuera del contexto laboral
                  autorizado.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
              <Badge variant="outline" className="mt-0.5">
                2.2
              </Badge>
              <div>
                <p className="font-medium mb-1">Protección de Información Sensible</p>
                <p className="text-sm text-muted-foreground">
                  Los datos financieros, información personal de clientes y empleados, y datos estratégicos de la
                  empresa deben ser protegidos con el máximo nivel de seguridad. No se permite la extracción, fotografía
                  o copia no autorizada de información.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
              <Badge variant="outline" className="mt-0.5">
                2.3
              </Badge>
              <div>
                <p className="font-medium mb-1">Cumplimiento de Normativas</p>
                <p className="text-sm text-muted-foreground">
                  El manejo de datos debe cumplir con todas las leyes y regulaciones aplicables en Nicaragua, incluyendo
                  leyes de protección de datos personales y privacidad del consumidor.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-primary" />
            <CardTitle>3. Uso Responsable del Sistema</CardTitle>
          </div>
          <CardDescription>Prohibiciones y conductas inaceptables</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/20">
              <Badge variant="destructive" className="mt-0.5">
                3.1
              </Badge>
              <div>
                <p className="font-medium mb-1 text-destructive">Prohibido: Manipulación de Datos</p>
                <p className="text-sm text-muted-foreground">
                  Está estrictamente prohibido manipular, alterar o falsificar datos para beneficio personal o de
                  terceros. Esto incluye modificar precios, inventarios, ventas o cualquier registro del sistema sin
                  autorización.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/20">
              <Badge variant="destructive" className="mt-0.5">
                3.2
              </Badge>
              <div>
                <p className="font-medium mb-1 text-destructive">Prohibido: Uso Personal</p>
                <p className="text-sm text-muted-foreground">
                  El sistema es exclusivamente para uso laboral. No se permite utilizar el sistema para fines
                  personales, comerciales externos o actividades no relacionadas con las operaciones de SINSA.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/20">
              <Badge variant="destructive" className="mt-0.5">
                3.3
              </Badge>
              <div>
                <p className="font-medium mb-1 text-destructive">Prohibido: Sabotaje o Interferencia</p>
                <p className="text-sm text-muted-foreground">
                  Cualquier intento de sabotear, interferir o comprometer la integridad del sistema, incluyendo la
                  introducción de malware, virus o acceso no autorizado a otras cuentas, será sancionado severamente.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            <CardTitle>4. Reporte de Incidentes</CardTitle>
          </div>
          <CardDescription>Procedimientos para reportar irregularidades</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
              <Badge variant="outline" className="mt-0.5">
                4.1
              </Badge>
              <div>
                <p className="font-medium mb-1">Obligación de Reportar</p>
                <p className="text-sm text-muted-foreground">
                  Cualquier irregularidad, violación de seguridad, acceso no autorizado o conducta sospechosa debe ser
                  reportada inmediatamente a través del sistema de reporte de incidentes o al supervisor directo.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
              <Badge variant="outline" className="mt-0.5">
                4.2
              </Badge>
              <div>
                <p className="font-medium mb-1">Confidencialidad del Reporte</p>
                <p className="text-sm text-muted-foreground">
                  Los reportes de incidentes son tratados con confidencialidad. La empresa protege a los denunciantes de
                  buena fe contra represalias o discriminación.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
              <Badge variant="outline" className="mt-0.5">
                4.3
              </Badge>
              <div>
                <p className="font-medium mb-1">Tiempo de Respuesta</p>
                <p className="text-sm text-muted-foreground">
                  Todos los incidentes reportados serán investigados dentro de las 24 horas siguientes. Los incidentes
                  críticos de seguridad recibirán atención inmediata.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-destructive/50">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-destructive" />
            <CardTitle className="text-destructive">5. Implicaciones Legales</CardTitle>
          </div>
          <CardDescription>Consecuencias del incumplimiento</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Advertencia Legal</AlertTitle>
            <AlertDescription>
              El incumplimiento de estas normas puede resultar en acciones disciplinarias, terminación del empleo y
              acciones legales según la gravedad de la violación.
            </AlertDescription>
          </Alert>

          <div className="space-y-3">
            <div className="flex items-start gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/20">
              <Badge variant="destructive" className="mt-0.5">
                5.1
              </Badge>
              <div>
                <p className="font-medium mb-1 text-destructive">Violación de Datos</p>
                <p className="text-sm text-muted-foreground">
                  La divulgación no autorizada de datos confidenciales puede resultar en sanciones legales bajo las
                  leyes de protección de datos de Nicaragua, incluyendo multas y penas de prisión según la gravedad.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/20">
              <Badge variant="destructive" className="mt-0.5">
                5.2
              </Badge>
              <div>
                <p className="font-medium mb-1 text-destructive">Acceso Indebido</p>
                <p className="text-sm text-muted-foreground">
                  El acceso no autorizado a sistemas informáticos constituye un delito bajo el Código Penal de
                  Nicaragua. Las penalizaciones incluyen sanciones económicas y penas privativas de libertad.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/20">
              <Badge variant="destructive" className="mt-0.5">
                5.3
              </Badge>
              <div>
                <p className="font-medium mb-1 text-destructive">Alteración de Información</p>
                <p className="text-sm text-muted-foreground">
                  La manipulación fraudulenta de datos financieros o registros comerciales puede resultar en procesos
                  disciplinarios internos, terminación del contrato laboral y acciones legales por fraude.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <Shield className="h-6 w-6 text-primary mt-1" />
            <div>
              <p className="font-semibold mb-2">Compromiso de Cumplimiento</p>
              <p className="text-sm text-muted-foreground">
                Al acceder y utilizar este sistema, usted reconoce haber leído, comprendido y aceptado cumplir con todas
                las normas éticas y políticas establecidas en este manual. El cumplimiento de estas normas es esencial
                para mantener la integridad, seguridad y confianza en nuestras operaciones.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
