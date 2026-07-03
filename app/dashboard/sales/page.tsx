import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SalesList } from "@/components/sales/sales-list"
import { SalesStats } from "@/components/sales/sales-stats"
import { ReturnsList } from "@/components/sales/returns-list"
import { NewSaleDialog } from "@/components/sales/new-sale-dialog"
import { NewReturnDialog } from "@/components/sales/new-return-dialog"
import { Button } from "@/components/ui/button"
import { Plus, RotateCcw } from 'lucide-react'
import { PendingInvoices } from "@/components/sales/pending-invoices"
import { PartialPaymentsView } from "@/components/sales/partial-payments-view"

export default function SalesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">Ventas y Devoluciones</h1>
          <p className="text-muted-foreground mt-1">Gestión de transacciones y devoluciones de clientes</p>
        </div>
      </div>

      <SalesStats />

      <Tabs defaultValue="sales" className="space-y-4">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="sales">Ventas Completas</TabsTrigger>
            <TabsTrigger value="partial">Abonos</TabsTrigger>
            <TabsTrigger value="pending">Facturas Pendientes</TabsTrigger>
            <TabsTrigger value="returns">Devoluciones</TabsTrigger>
          </TabsList>
          <div className="flex gap-2">
            <NewSaleDialog>
              <Button className="bg-primary hover:bg-primary/90">
                <Plus className="mr-2 h-4 w-4" />
                Nueva Venta
              </Button>
            </NewSaleDialog>
            <NewReturnDialog>
              <Button variant="outline">
                <RotateCcw className="mr-2 h-4 w-4" />
                Nueva Devolución
              </Button>
            </NewReturnDialog>
          </div>
        </div>

        <TabsContent value="sales" className="space-y-4">
          <SalesList />
        </TabsContent>

        <TabsContent value="partial" className="space-y-4">
          <PartialPaymentsView />
        </TabsContent>

        <TabsContent value="pending" className="space-y-4">
          <PendingInvoices />
        </TabsContent>

        <TabsContent value="returns" className="space-y-4">
          <ReturnsList />
        </TabsContent>
      </Tabs>
    </div>
  )
}
