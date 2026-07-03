"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ArrowLeftRight,
  BarChart3,
  Building2,
  DollarSign,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  MoreHorizontal,
  Package,
  Shield,
  ShoppingCart,
  Users,
  X,
} from "lucide-react"

import { createClient } from "@/lib/supabase/client"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useBranch } from "@/contexts/branch-context"
import { useUserRole } from "@/hooks/use-user-role"
import { canAccessModule } from "@/lib/permissions"
import { cn } from "@/lib/utils"

const primaryNavigation = [
  { name: "Panel", href: "/dashboard", icon: LayoutDashboard, module: null },
  { name: "Usuarios", href: "/dashboard/users", icon: Users, module: "users" as const },
  { name: "Inventario", href: "/dashboard/inventory", icon: Package, module: "inventory" as const },
  { name: "Ventas", href: "/dashboard/sales", icon: ShoppingCart, module: "sales" as const },
  { name: "Reportes", href: "/dashboard/reports", icon: BarChart3, module: "reports" as const },
]

const secondaryNavigation = [
  { name: "Solicitudes", href: "/dashboard/requests", icon: ArrowLeftRight, module: "requests" as const },
  { name: "Pagos", href: "/dashboard/payments", icon: DollarSign, module: "expenses" as const },
  { name: "Sucursales", href: "/dashboard/branches", icon: Building2, module: "branches" as const },
  { name: "Gobernanza", href: "/dashboard/governance", icon: Shield, module: "governance" as const },
  { name: "Auditoria", href: "/dashboard/audit", icon: FileText, module: "audit" as const },
]

export function DashboardNav() {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { selectedBranch } = useBranch()
  const { role } = useUserRole()
  const effectiveRole = role ?? profile?.role

  const visiblePrimaryNavigation = primaryNavigation.filter(
    (item) => item.module === null || canAccessModule(effectiveRole, item.module),
  )
  const visibleSecondaryNavigation = secondaryNavigation.filter(
    (item) => item.module === null || canAccessModule(effectiveRole, item.module),
  )

  useEffect(() => {
    const fetchUser = async () => {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        setUser(user)
        const { data: profileData } = await supabase
          .from("profiles")
          .select(`*, branches (name)`)
          .eq("id", user.id)
          .single()

        setProfile(profileData)
      }
    }

    fetchUser()
  }, [])

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/login")
    router.refresh()
  }

  if (!user) return null

  return (
    <>
      <header className="fixed top-0 z-50 w-full border-b-2 border-primary/20 bg-white shadow-sm">
        <div className="mx-auto max-w-[1600px] px-4 md:px-8 lg:px-12">
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex min-w-0 flex-1 items-center gap-6">
              <Link href="/dashboard" className="flex shrink-0 items-center gap-3">
                <Image
                  src="/sinsa-logo.jpg"
                  alt="SINSA Nicaragua"
                  width={120}
                  height={40}
                  className="h-10 w-auto"
                  priority
                />
              </Link>

              <nav className="hidden min-w-0 items-center gap-1 lg:flex">
                {visiblePrimaryNavigation.map((item) => {
                  const isActive = pathname === item.href

                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={cn(
                        "flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-all",
                        isActive
                          ? "bg-primary text-white shadow-sm"
                          : "text-muted-foreground hover:bg-primary/5 hover:text-foreground",
                      )}
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.name}</span>
                    </Link>
                  )
                })}

                {visibleSecondaryNavigation.length > 0 && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        className="flex h-10 items-center gap-2 px-3 text-sm font-medium text-muted-foreground hover:bg-primary/5 hover:text-foreground"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                        Mas
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-56">
                      {visibleSecondaryNavigation.map((item) => {
                        const isActive = pathname === item.href

                        return (
                          <DropdownMenuItem key={item.name} asChild>
                            <Link
                              href={item.href}
                              className={cn(
                                "flex items-center gap-2",
                                isActive ? "font-semibold text-primary" : "text-foreground",
                              )}
                            >
                              <item.icon className="h-4 w-4" />
                              {item.name}
                            </Link>
                          </DropdownMenuItem>
                        )
                      })}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </nav>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {selectedBranch && (
                <div className="hidden max-w-[220px] items-center gap-2 rounded-lg border border-primary/20 bg-primary/10 px-3 py-2 xl:flex">
                  <Badge variant="outline" className="border-primary text-xs font-semibold text-primary">
                    {selectedBranch.code}
                  </Badge>
                  <span className="truncate text-sm font-medium text-foreground">{selectedBranch.name}</span>
                </div>
              )}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex h-10 items-center gap-2 px-2">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-accent text-xs text-accent-foreground">
                        {profile?.full_name?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="hidden min-w-0 max-w-[170px] text-left xl:block">
                      <p className="truncate text-sm font-medium">{profile?.full_name || user.email}</p>
                      <p className="text-xs text-muted-foreground">{profile?.role}</p>
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-card">
                  <DropdownMenuLabel>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium">{profile?.full_name || user.email}</p>
                      <p className="text-xs text-muted-foreground">{profile?.role}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    Cerrar Sesion
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <div className="fixed left-0 right-0 top-16 border-b-2 border-primary/20 bg-white shadow-lg">
            <nav className="max-h-[calc(100vh-4rem)] space-y-1 overflow-y-auto px-4 py-6">
              {[...visiblePrimaryNavigation, ...visibleSecondaryNavigation].map((item) => {
                const isActive = pathname === item.href

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all",
                      isActive ? "bg-primary text-white" : "text-muted-foreground hover:bg-primary/5 hover:text-foreground",
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    <span>{item.name}</span>
                  </Link>
                )
              })}
            </nav>
          </div>
        </div>
      )}
    </>
  )
}
