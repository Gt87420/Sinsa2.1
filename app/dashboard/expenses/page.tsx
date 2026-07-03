import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ExpensesList } from "@/components/expenses/expenses-list"
import { ExpensesStats } from "@/components/expenses/expenses-stats"
import { NewExpenseDialog } from "@/components/expenses/new-expense-dialog"
import { EmployeePayments } from "@/components/expenses/employee-payments"
import { OperationalPayments } from "@/components/expenses/operational-payments"
import { Button } from "@/components/ui/button"
import { Plus, Download } from 'lucide-react'
import { createClient } from "@/lib/supabase/server"
import { redirect } from 'next/navigation'
import { hasPermission } from "@/lib/permissions"

export default async function ExpensesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  // Obtener el perfil del usuario
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, branch_id")
    .eq("id", user.id)
    .single()

  if (!profile) {
    redirect("/login")
  }

  // Verificar permisos - solo Administrador y Supervisor
  const role = profile.role as any
  const canAccess = hasPermission(role, "expenses", "canView")

  if (!canAccess) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Acceso Denegado</h1>
          <p className="text-muted-foreground">No tienes permisos para acceder a esta sección de gastos</p>
        </div>
      </div>
    )
  }

  let branchesQuery = supabase.from("branches").select("*")
  const isAdmin = profile.role === "Administrador"
  if (!isAdmin && profile.branch_id) {
    branchesQuery = branchesQuery.eq("id", profile.branch_id)
  }
  const { data: branches } = await branchesQuery

  const { data: expenseTypes } = await supabase
    .from("expense_types")
    .select("*")
    .order("name", { ascending: true })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">Gestión de Gastos</h1>
          <p className="text-muted-foreground mt-1">
            Administra gastos operativos, servicios y pagos de empleados de tu sucursal
          </p>
        </div>
      </div>

      <ExpensesStats branch_id={profile.branch_id} isAdmin={isAdmin} />

      <Tabs defaultValue="operational-payments" className="space-y-4">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="operational-payments">Pagos Operativos</TabsTrigger>
            <TabsTrigger value="expenses">Gastos Operativos</TabsTrigger>
            <TabsTrigger value="employee-payments">Pagos de Empleados</TabsTrigger>
          </TabsList>
          <div className="flex gap-2">
            <NewExpenseDialog
              branches={branches || []}
              expenseTypes={expenseTypes || []}
              branch_id={profile.branch_id}
              isAdmin={isAdmin}
            >
              <Button className="bg-primary hover:bg-primary/90">
                <Plus className="mr-2 h-4 w-4" />
                Nuevo Gasto
              </Button>
            </NewExpenseDialog>
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Exportar
            </Button>
          </div>
        </div>

        <TabsContent value="operational-payments" className="space-y-4">
          <OperationalPayments
            branches={branches || []}
            branch_id={profile.branch_id}
            isAdmin={isAdmin}
          />
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4">
          <ExpensesList branch_id={profile.branch_id} isAdmin={isAdmin} />
        </TabsContent>

        <TabsContent value="employee-payments" className="space-y-4">
          <EmployeePayments branch_id={profile.branch_id} isAdmin={isAdmin} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
