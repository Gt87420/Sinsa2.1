"use client"

import { usePathname } from 'next/navigation'
import Link from "next/link"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { LayoutDashboard, Users, Package, ShoppingCart, BarChart3, Settings, Building2, Shield, FileText, ArrowLeftRight, DollarSign } from 'lucide-react'
import { useUserRole } from "@/hooks/use-user-role"
import { canAccessModule } from "@/lib/permissions"
import { useBranch } from "@/contexts/branch-context"
import { Badge } from "@/components/ui/badge"

const navigation = [
  {
    name: "Panel de Control",
    href: "/dashboard",
    icon: LayoutDashboard,
    module: null,
  },
  {
    name: "Gestión de Usuarios",
    href: "/dashboard/users",
    icon: Users,
    module: "users" as const,
  },
  {
    name: "Inventario",
    href: "/dashboard/inventory",
    icon: Package,
    module: "inventory" as const,
  },
  {
    name: "Ventas y Devoluciones",
    href: "/dashboard/sales",
    icon: ShoppingCart,
    module: "sales" as const,
  },
  {
    name: "Solicitudes",
    href: "/dashboard/requests",
    icon: ArrowLeftRight,
    module: "requests" as const,
  },
  {
    name: "Reportes",
    href: "/dashboard/reports",
    icon: BarChart3,
    module: "reports" as const,
  },
  {
    name: "Finanzas",
    href: "/dashboard/finances",
    icon: DollarSign,
    module: "finances" as const,
  },
  {
    name: "Pagos",
    href: "/dashboard/payments",
    icon: DollarSign,
    module: "expenses" as const,
  },
  {
    name: "Sucursales",
    href: "/dashboard/branches",
    icon: Building2,
    module: "branches" as const,
  },
  {
    name: "Registro de Auditoría",
    href: "/dashboard/audit",
    icon: FileText,
    module: "audit" as const,
  },
  {
    name: "Gobernanza y Ética",
    href: "/dashboard/governance",
    icon: Shield,
    module: "governance" as const,
  },
  {
    name: "Configuración",
    href: "/dashboard/settings",
    icon: Settings,
    module: "settings" as const,
  },
  {
    name: "Gastos",
    href: "/dashboard/expenses",
    icon: DollarSign,
    module: "expenses" as const,
  },
]

export function DashboardSidebar() {
  const pathname = usePathname()
  const { role, loading } = useUserRole()
  const { selectedBranch, isHeadquarters } = useBranch()

  if (loading) {
    return (
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col lg:pt-16">
        <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r-2 border-primary/10 bg-white px-4 py-6 shadow-sm">
          <div className="flex justify-center pb-4 border-b-2 border-primary/20">
            <div className="bg-primary/5 rounded-lg p-3 border border-primary/20">
              <div className="h-12 w-32 bg-primary/10 animate-pulse rounded"></div>
            </div>
          </div>
        </div>
      </aside>
    )
  }

  return (
    <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col lg:pt-16">
      <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r-2 border-primary/10 bg-white px-4 py-6 shadow-sm">
        <div className="flex justify-center pb-4 border-b-2 border-primary/20">
          <div className="bg-primary/5 rounded-lg p-3 border border-primary/20">
            <Image
              src="/sinsa-logo.jpg"
              alt="SINSA Nicaragua"
              width={160}
              height={50}
              className="h-12 w-auto"
              priority
            />
          </div>
        </div>

        {selectedBranch && (
          <div className="rounded-lg bg-gradient-to-br from-primary/10 to-accent/5 border-2 border-primary/20 p-3 mb-2 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <Badge variant="outline" className="text-xs font-bold bg-primary text-primary-foreground border-primary">
                {selectedBranch.code}
              </Badge>
              {isHeadquarters && (
                <Badge variant="secondary" className="text-xs font-semibold bg-accent text-accent-foreground">
                  Matriz
                </Badge>
              )}
            </div>
            <p className="text-sm font-bold text-foreground">{selectedBranch.name}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {isHeadquarters ? "Vista completa del sistema" : "Vista de sucursal"}
            </p>
          </div>
        )}

        <nav className="flex flex-1 flex-col">
          <ul role="list" className="flex flex-1 flex-col gap-y-1">
            {navigation.map((item) => {
              const hasAccess = item.module === null || canAccessModule(role, item.module)
              if (!hasAccess) return null

              const isActive = pathname === item.href
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className={cn(
                      "group flex gap-x-3 rounded-lg p-3 text-sm font-semibold leading-6 transition-all duration-200",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-md scale-[1.02]"
                        : "text-foreground hover:text-primary hover:bg-primary/5 hover:border-l-4 hover:border-primary",
                    )}
                  >
                    <item.icon
                      className={cn(
                        "h-5 w-5 shrink-0 transition-transform duration-200",
                        isActive ? "scale-110" : "group-hover:scale-110",
                      )}
                      aria-hidden="true"
                    />
                    {item.name}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="border-t-2 border-primary/20 pt-4">
          <div className="rounded-lg bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/20 p-4">
            <p className="text-xs font-bold text-primary mb-1">SINSA Nicaragua</p>
            <p className="text-xs text-muted-foreground">{isHeadquarters ? "Acceso completo" : "Acceso limitado"}</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
