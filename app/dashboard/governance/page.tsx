import { EthicsManual } from "@/components/governance/ethics-manual"
import { GovernancePolicy } from "@/components/governance/governance-policy"
import { IncidentReport } from "@/components/governance/incident-report"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function GovernancePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-foreground">Gobernanza, Etica y Seguridad</h1>
        <p className="mt-1 text-muted-foreground">Manual de normas, politicas de datos y reporte de incidentes</p>
      </div>

      <Tabs defaultValue="ethics" className="space-y-4">
        <TabsList className="flex h-auto w-full flex-wrap justify-start">
          <TabsTrigger value="ethics">Manual de Etica</TabsTrigger>
          <TabsTrigger value="governance">Politicas de Gobernanza</TabsTrigger>
          <TabsTrigger value="incidents">Reportar Incidente</TabsTrigger>
        </TabsList>

        <TabsContent value="ethics">
          <EthicsManual />
        </TabsContent>

        <TabsContent value="governance">
          <GovernancePolicy />
        </TabsContent>

        <TabsContent value="incidents">
          <IncidentReport />
        </TabsContent>
      </Tabs>
    </div>
  )
}
