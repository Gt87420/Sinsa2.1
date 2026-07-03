"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Search, Activity, User, Package, ShoppingCart, Building2, LogIn, RefreshCw, AlertCircle, Clock, Calendar } from 'lucide-react'
import { formatDistanceToNow, format } from "date-fns"
import { es } from "date-fns/locale"
import {
  Alert,
  AlertTitle,
  AlertDescription
} from "@/components/ui/alert"

interface AuditLog {
  id: string
  user_name: string | null
  user_role: string | null
  branch_name: string | null
  action_type: string
  module: string
  entity_name: string | null
  description: string
  created_at: string
}

interface AuditLogsListProps {
  userRole: string
  branchName?: string
  branchId?: string
  isAdmin: boolean
}

const actionColors: Record<string, string> = {
  login: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  create: "bg-green-500/10 text-green-600 border-green-500/20",
  update: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  delete: "bg-red-500/10 text-red-600 border-red-500/20",
  transfer: "bg-purple-500/10 text-purple-600 border-purple-500/20",
  sale: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  return: "bg-orange-500/10 text-orange-600 border-orange-500/20",
}

const moduleIcons: Record<string, any> = {
  auth: LogIn,
  users: User,
  inventory: Package,
  sales: ShoppingCart,
  returns: RefreshCw,
  branches: Building2,
  settings: Activity,
  system: Activity,
}

export function AuditLogsList({ userRole, branchName, branchId, isAdmin }: AuditLogsListProps) {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [filteredLogs, setFilteredLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterModule, setFilterModule] = useState<string>("all")
  const [filterAction, setFilterAction] = useState<string>("all")
  const [filterBranch, setFilterBranch] = useState<string>("all")
  const [branches, setBranches] = useState<string[]>([])
  
  const [dateFrom, setDateFrom] = useState<string>("")
  const [dateTo, setDateTo] = useState<string>("")

  useEffect(() => {
    loadLogs()
  }, [branchId, isAdmin])

  useEffect(() => {
    filterLogs()
  }, [logs, searchTerm, filterModule, filterAction, filterBranch, dateFrom, dateTo])

  async function loadLogs() {
    try {
      setError(null)
      const supabase = createClient()

      let query = supabase
        .from("audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(2000)

      // Si es supervisor, filtrar automáticamente por su sucursal
      if (!isAdmin && branchName) {
        query = query.eq("branch_name", branchName)
      }

      const { data, error: fetchError } = await query

      if (fetchError) {
        console.error("[v0] Error loading audit logs:", fetchError)
        setError(`Error al cargar los registros: ${fetchError.message}`)
        setLogs([])
      } else {
        setLogs(data || [])

        const uniqueBranches = Array.from(
          new Set(
            data?.map((log) => log.branch_name).filter((name): name is string => name !== null && name !== undefined),
          ),
        ) as string[]
        setBranches(uniqueBranches.sort())
      }
    } catch (err) {
      console.error("[v0] Exception loading audit logs:", err)
      setError("Error inesperado al cargar los registros")
      setLogs([])
    } finally {
      setLoading(false)
    }
  }

  function filterLogs() {
    let filtered = logs

    if (!isAdmin && branchName) {
      filtered = filtered.filter((log) => log.branch_name === branchName)
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (log) =>
          log.user_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.entity_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.branch_name?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (filterModule !== "all") {
      filtered = filtered.filter((log) => log.module === filterModule)
    }

    if (filterAction !== "all") {
      filtered = filtered.filter((log) => log.action_type === filterAction)
    }

    if (isAdmin && filterBranch !== "all") {
      filtered = filtered.filter((log) => log.branch_name === filterBranch)
    }

    if (dateFrom) {
      const fromDate = new Date(dateFrom)
      fromDate.setHours(0, 0, 0, 0)
      filtered = filtered.filter((log) => {
        const logDate = new Date(log.created_at)
        return logDate >= fromDate
      })
    }

    if (dateTo) {
      const toDate = new Date(dateTo)
      toDate.setHours(23, 59, 59, 999)
      filtered = filtered.filter((log) => {
        const logDate = new Date(log.created_at)
        return logDate <= toDate
      })
    }

    setFilteredLogs(filtered)
  }

  if (loading) {
    return <div className="text-center py-8">Cargando registros de auditoría...</div>
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          {error}
          <button onClick={loadLogs} className="ml-4 underline hover:no-underline">
            Reintentar
          </button>
        </AlertDescription>
      </Alert>
    )
  }

  const todayLogs = filteredLogs.filter((l) => {
    const logDate = new Date(l.created_at)
    const today = new Date()
    return logDate.toDateString() === today.toDateString()
  })

  const resetDateFilters = () => {
    setDateFrom("")
    setDateTo("")
  }

  return (
    <div className="space-y-6">
      {/* Estadísticas en grid */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-l-4 border-l-primary">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Registros</p>
                <p className="text-3xl font-bold">{filteredLogs.length}</p>
              </div>
              <Activity className="h-10 w-10 text-primary opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Ventas</p>
                <p className="text-3xl font-bold text-green-600">
                  {filteredLogs.filter((l) => l.module === "sales").length}
                </p>
              </div>
              <ShoppingCart className="h-10 w-10 text-green-500 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Inicios Sesión</p>
                <p className="text-3xl font-bold text-blue-600">
                  {filteredLogs.filter((l) => l.module === "auth").length}
                </p>
              </div>
              <LogIn className="h-10 w-10 text-blue-500 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Hoy</p>
                <p className="text-3xl font-bold text-orange-600">{todayLogs.length}</p>
              </div>
              <Clock className="h-10 w-10 text-orange-500 opacity-20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros de Búsqueda</CardTitle>
          <CardDescription>
            {isAdmin
              ? "Busca y filtra los registros de auditoría de todas las sucursales"
              : `Registros de auditoría de ${branchName || "tu sucursal"}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Primera fila de filtros */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>

              {isAdmin && (
                <Select value={filterBranch} onValueChange={setFilterBranch}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sucursal" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    {branches.map((branch) => (
                      <SelectItem key={branch} value={branch}>
                        {branch}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              <Select value={filterModule} onValueChange={setFilterModule}>
                <SelectTrigger>
                  <SelectValue placeholder="Módulo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="auth">Inicios de Sesión</SelectItem>
                  <SelectItem value="users">Usuarios</SelectItem>
                  <SelectItem value="inventory">Inventario</SelectItem>
                  <SelectItem value="sales">Ventas</SelectItem>
                  <SelectItem value="returns">Devoluciones</SelectItem>
                  <SelectItem value="branches">Sucursales</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterAction} onValueChange={setFilterAction}>
                <SelectTrigger>
                  <SelectValue placeholder="Acción" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value="login">Login</SelectItem>
                  <SelectItem value="create">Crear</SelectItem>
                  <SelectItem value="update">Actualizar</SelectItem>
                  <SelectItem value="delete">Eliminar</SelectItem>
                  <SelectItem value="sale">Venta</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Segunda fila: Filtros de fecha */}
            <div className="grid gap-4 md:grid-cols-3">
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label className="text-sm font-medium mb-2 block">Desde</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <input
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                      className="pl-9 w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label className="text-sm font-medium mb-2 block">Hasta</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <input
                      type="date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                      className="pl-9 w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-end">
                <Button 
                  variant="outline" 
                  onClick={resetDateFilters}
                  className="w-full"
                >
                  Limpiar fechas
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Timeline de actividad */}
      <Card>
        <CardHeader>
          <CardTitle>Línea de Tiempo de Actividad</CardTitle>
          <CardDescription>
            {filteredLogs.length === 0
              ? "No hay registros para mostrar"
              : `${filteredLogs.length} ${filteredLogs.length === 1 ? "registro" : "registros"}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredLogs.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Activity className="h-16 w-16 mx-auto mb-4 opacity-20" />
              <p className="text-lg font-medium">No se encontraron registros</p>
              <p className="text-sm mt-2">
                {isAdmin
                  ? "Los registros aparecerán aquí cuando se realicen acciones"
                  : `Los registros de ${branchName || "tu sucursal"} aparecerán aquí`}
              </p>
            </div>
          ) : (
            <div className="relative space-y-4">
              {/* Línea vertical */}
              <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-secondary to-transparent" />

              {filteredLogs.map((log, index) => {
                const Icon = moduleIcons[log.module] || Activity
                const isLast = index === filteredLogs.length - 1

                return (
                  <div key={log.id} className="relative pl-16">
                    {/* Punto en la línea */}
                    <div
                      className={`absolute left-3 top-3 p-2 rounded-full border-4 border-background ${
                        actionColors[log.action_type]?.replace("/10", "") || "bg-gray-500"
                      }`}
                    >
                      <Icon className="h-4 w-4 text-white" />
                    </div>

                    {/* Contenido */}
                    <Card className="hover:shadow-md transition-shadow">
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-semibold">{log.user_name || "Usuario desconocido"}</p>
                              <Badge variant="outline" className="text-xs">
                                {log.user_role || "Sin rol"}
                              </Badge>
                              {log.branch_name && (
                                <Badge variant="secondary" className="text-xs">
                                  <Building2 className="h-3 w-3 mr-1" />
                                  {log.branch_name}
                                </Badge>
                              )}
                              <Badge variant="outline" className={`${actionColors[log.action_type]} border text-xs`}>
                                {log.action_type}
                              </Badge>
                            </div>
                            <p className="text-sm">{log.description}</p>
                            {log.entity_name && (
                              <p className="text-xs text-muted-foreground">
                                <span className="font-medium">Entidad:</span> {log.entity_name}
                              </p>
                            )}
                          </div>
                          <div className="text-right text-xs text-muted-foreground whitespace-nowrap flex flex-col gap-1">
                            <span>{format(new Date(log.created_at), "HH:mm:ss")}</span>
                            <span>{format(new Date(log.created_at), "dd/MM/yyyy", { locale: es })}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
