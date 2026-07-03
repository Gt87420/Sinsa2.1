import { Suspense } from "react"
import { BranchRequestsList } from "@/components/requests/branch-requests-list"
import { Skeleton } from "@/components/ui/skeleton"

export default function RequestsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Solicitudes Entre Sucursales</h1>
        <p className="text-muted-foreground mt-2">Gestione las solicitudes de productos entre sucursales de SINSA</p>
      </div>

      <Suspense fallback={<Skeleton className="h-[600px] w-full" />}>
        <BranchRequestsList />
      </Suspense>
    </div>
  )
}
