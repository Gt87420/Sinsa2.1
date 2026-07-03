"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Package, Calendar, DollarSign, TrendingUp, ArrowRight, Download, ArrowUpDown, X } from 'lucide-react'
import { Button } from "@/components/ui/button"

interface Transaction {
  id: string
  quantity: number
  subtotal: number
  sale_date: string
  branch_name?: string
  sale_id?: string
}

interface TransactionDetailsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  productName: string
  productSku: string
  transactions: Transaction[]
  totalQuantity: number
  totalRevenue: number
}

export function TransactionDetailsDialog({
  open,
  onOpenChange,
  productName,
  productSku,
  transactions,
  totalQuantity,
  totalRevenue,
}: TransactionDetailsDialogProps) {
  const [sortBy, setSortBy] = useState<'date' | 'quantity' | 'subtotal'>('date')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  const sortedTransactions = [...transactions].sort((a, b) => {
    let compareA, compareB
    
    if (sortBy === 'date') {
      compareA = new Date(a.sale_date).getTime()
      compareB = new Date(b.sale_date).getTime()
    } else if (sortBy === 'quantity') {
      compareA = a.quantity
      compareB = b.quantity
    } else {
      compareA = a.subtotal
      compareB = b.subtotal
    }

    return sortOrder === 'asc' ? compareA - compareB : compareB - compareA
  })

  const avgUnitPrice = totalQuantity > 0 ? totalRevenue / totalQuantity : 0

  const handleSort = (column: 'date' | 'quantity' | 'subtotal') => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(column)
      setSortOrder('desc')
    }
  }

  const handleDownloadCSV = () => {
    const headers = ['#', 'Fecha', 'Cantidad', 'Subtotal', 'Precio Unitario', 'Sucursal']
    const rows = sortedTransactions.map((t, idx) => [
      idx + 1,
      new Date(t.sale_date).toLocaleDateString('es-NI'),
      t.quantity,
      `C$ ${t.subtotal.toFixed(2)}`,
      `C$ ${(t.subtotal / t.quantity).toFixed(2)}`,
      t.branch_name || 'N/A',
    ])

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `transacciones_${productSku}.csv`)
    link.click()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[95vh] bg-background overflow-y-auto">
        <div className="sticky top-0 bg-background z-50 pb-6 border-b border-border/50 mb-6">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div className="flex items-center gap-4 flex-1">
              <div className="p-3 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl border border-primary/30">
                <Package className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <DialogTitle className="text-3xl font-bold text-foreground">
                  {productName}
                </DialogTitle>
                <p className="text-sm text-muted-foreground mt-2">
                  SKU: <span className="font-mono font-semibold text-foreground bg-muted px-2 py-1 rounded">{productSku}</span>
                </p>
              </div>
            </div>
            <Button 
              variant="outline" 
              size="icon" 
              onClick={() => onOpenChange(false)}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {/* Total Transactions */}
            <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-blue-50 to-blue-50/30 border border-blue-200/50 p-4 transition-all hover:border-blue-300 hover:shadow-md">
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-br from-blue-100/20 to-transparent pointer-events-none" />
              <div className="relative">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
                    Transacciones
                  </p>
                  <div className="p-2 bg-blue-100/50 rounded-lg group-hover:bg-blue-100 transition-colors">
                    <TrendingUp className="h-4 w-4 text-blue-600" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-blue-900">{transactions.length}</p>
                <p className="text-xs text-blue-600 mt-2">movimientos registrados</p>
              </div>
            </div>

            {/* Total Quantity */}
            <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-50/30 border border-emerald-200/50 p-4 transition-all hover:border-emerald-300 hover:shadow-md">
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-br from-emerald-100/20 to-transparent pointer-events-none" />
              <div className="relative">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">
                    Cantidad Total
                  </p>
                  <div className="p-2 bg-emerald-100/50 rounded-lg group-hover:bg-emerald-100 transition-colors">
                    <Package className="h-4 w-4 text-emerald-600" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-emerald-900">{totalQuantity}</p>
                <p className="text-xs text-emerald-600 mt-2">unidades vendidas</p>
              </div>
            </div>

            {/* Total Revenue */}
            <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-green-50 to-green-50/30 border border-green-200/50 p-4 transition-all hover:border-green-300 hover:shadow-md">
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-br from-green-100/20 to-transparent pointer-events-none" />
              <div className="relative">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-semibold text-green-600 uppercase tracking-wider">
                    Ingresos Totales
                  </p>
                  <div className="p-2 bg-green-100/50 rounded-lg group-hover:bg-green-100 transition-colors">
                    <DollarSign className="h-4 w-4 text-green-600" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-green-900">C$ {totalRevenue.toFixed(2)}</p>
                <p className="text-xs text-green-600 mt-2">monto generado</p>
              </div>
            </div>

            {/* Average Price */}
            <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-amber-50 to-amber-50/30 border border-amber-200/50 p-4 transition-all hover:border-amber-300 hover:shadow-md">
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-br from-amber-100/20 to-transparent pointer-events-none" />
              <div className="relative">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-semibold text-amber-600 uppercase tracking-wider">
                    Precio Promedio
                  </p>
                  <div className="p-2 bg-amber-100/50 rounded-lg group-hover:bg-amber-100 transition-colors">
                    <TrendingUp className="h-4 w-4 text-amber-600" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-amber-900">C$ {avgUnitPrice.toFixed(2)}</p>
                <p className="text-xs text-amber-600 mt-2">por unidad</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-lg font-semibold text-foreground">Detalle de Transacciones</h3>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="bg-muted text-foreground font-semibold">
                {sortedTransactions.length} registros
              </Badge>
              <Button 
                onClick={handleDownloadCSV}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <Download className="h-4 w-4" />
                CSV
              </Button>
            </div>
          </div>

          <div className="rounded-xl border border-border/50 overflow-hidden bg-background">
            <ScrollArea className="h-[400px]">
              <Table>
                <TableHeader className="sticky top-0 bg-muted/60 z-10">
                  <TableRow className="hover:bg-muted/60 border-b border-border/50">
                    <TableHead className="w-12 text-center font-semibold text-foreground">#</TableHead>
                    <TableHead 
                      className="font-semibold text-foreground cursor-pointer hover:bg-muted/80 transition-colors"
                      onClick={() => handleSort('date')}
                    >
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        Fecha
                        {sortBy === 'date' && (
                          <ArrowUpDown className={`h-4 w-4 transition-transform ${sortOrder === 'desc' ? 'rotate-180' : ''}`} />
                        )}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="text-right font-semibold text-foreground cursor-pointer hover:bg-muted/80 transition-colors"
                      onClick={() => handleSort('quantity')}
                    >
                      <div className="flex items-center justify-end gap-2">
                        Cantidad
                        {sortBy === 'quantity' && (
                          <ArrowUpDown className={`h-4 w-4 transition-transform ${sortOrder === 'desc' ? 'rotate-180' : ''}`} />
                        )}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="text-right font-semibold text-foreground cursor-pointer hover:bg-muted/80 transition-colors"
                      onClick={() => handleSort('subtotal')}
                    >
                      <div className="flex items-center justify-end gap-2">
                        Subtotal
                        {sortBy === 'subtotal' && (
                          <ArrowUpDown className={`h-4 w-4 transition-transform ${sortOrder === 'desc' ? 'rotate-180' : ''}`} />
                        )}
                      </div>
                    </TableHead>
                    <TableHead className="text-right font-semibold text-foreground">Precio Unit.</TableHead>
                    <TableHead className="font-semibold text-foreground">Sucursal</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedTransactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        <Package className="h-8 w-8 mx-auto mb-2 text-muted-foreground/30" />
                        <p>No hay transacciones para mostrar</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    sortedTransactions.map((transaction, index) => (
                      <TableRow 
                        key={`${transaction.id}-${index}`} 
                        className="hover:bg-muted/40 border-b border-border/30 transition-colors"
                      >
                        <TableCell className="text-center font-semibold text-sm">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary">
                            {index + 1}
                          </span>
                        </TableCell>
                        <TableCell className="font-medium text-foreground">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-blue-500" />
                            {new Date(transaction.sale_date).toLocaleDateString("es-NI", {
                              year: "numeric",
                              month: "short",
                              day: "2-digit",
                            })}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge className="bg-emerald-100 text-emerald-700 font-bold border border-emerald-200">
                            {transaction.quantity} ud
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-bold text-green-600">
                          C$ {transaction.subtotal.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right font-medium text-muted-foreground">
                          C$ {(transaction.subtotal / transaction.quantity).toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-slate-100/50 border-border text-foreground font-medium">
                            {transaction.branch_name || "N/A"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          </div>
        </div>

        <div className="flex items-start gap-3 bg-gradient-to-r from-primary/5 to-primary/2 border border-primary/20 rounded-xl p-4 mt-6">
          <div className="p-2 bg-primary/10 rounded-lg mt-0.5 flex-shrink-0">
            <TrendingUp className="h-4 w-4 text-primary" />
          </div>
          <div className="flex-1 space-y-1">
            <p className="text-sm font-semibold text-foreground">
              Análisis de Transacciones
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Se muestran <span className="font-semibold text-foreground">{sortedTransactions.length}</span> transacciones. Haz clic en los encabezados de fecha, cantidad o subtotal para ordenar. Cada fila representa una venta individual. Usa el botón CSV para exportar los datos.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
