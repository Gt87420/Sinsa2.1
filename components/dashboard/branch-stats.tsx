import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Building2, TrendingUp, Award } from "lucide-react"

interface BranchStatsProps {
  branches: any[]
  branchSalesData: any[]
}

export function BranchStats({ branches, branchSalesData }: BranchStatsProps) {
  const branchStats = branches.map((branch) => {
    const branchSales = branchSalesData.filter((sale) => sale.branch_id === branch.id)
    const totalSales = branchSales.reduce((sum, sale) => sum + Number.parseFloat(sale.total || 0), 0)
    const transactionCount = branchSales.length

    return {
      branchId: branch.id,
      name: branch.name,
      code: branch.code,
      sales: totalSales,
      transactions: transactionCount,
    }
  })

  branchStats.sort((a, b) => b.sales - a.sales)

  const maxSales = Math.max(...branchStats.map((s) => s.sales), 1)

  return (
    <Card className="modern-card overflow-hidden">
      <CardHeader className="border-b border-border bg-muted/30 pb-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1.5">
            <CardTitle className="text-xl font-bold tracking-tight">Rendimiento por Sucursal</CardTitle>
            <CardDescription className="text-sm font-medium text-muted-foreground">
              Ventas del día de hoy
            </CardDescription>
          </div>
          <div className="rounded-xl bg-primary/10 p-3">
            <Building2 className="h-6 w-6 text-primary" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        {branchStats.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="rounded-2xl bg-muted p-4 mb-4">
              <TrendingUp className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">No hay datos de ventas hoy</p>
          </div>
        ) : (
          <div className="space-y-5">
            {branchStats.map((stat, index) => {
              const percentage = (stat.sales / maxSales) * 100

              return (
                <div key={stat.branchId} className="space-y-3 group">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div
                        className={`flex items-center justify-center w-10 h-10 rounded-xl text-sm font-bold transition-all ${
                          index === 0
                            ? "bg-gradient-to-br from-primary to-emerald-500 text-white shadow-lg"
                            : "bg-muted text-foreground"
                        }`}
                      >
                        {index === 0 ? <Award className="h-5 w-5" /> : index + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-base text-foreground group-hover:text-primary transition-colors">
                          {stat.name}
                        </p>
                        <div className="flex items-center gap-2.5 mt-1">
                          <Badge variant="outline" className="text-xs font-mono font-semibold px-2 py-0.5">
                            {stat.code}
                          </Badge>
                          <span className="text-xs font-medium text-muted-foreground">
                            {stat.transactions} {stat.transactions === 1 ? "transacción" : "transacciones"}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg text-foreground">
                        C$ {stat.sales.toLocaleString("es-NI", { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>
                  <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary via-emerald-500 to-secondary transition-all duration-700 ease-out rounded-full"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
