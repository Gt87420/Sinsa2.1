"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Download, Loader2 } from 'lucide-react'

interface SaleItem {
  id: string
  quantity: number
  unit_price: number
  subtotal: number
  products: {
    name: string
    sku: string
  }
}

interface Sale {
  id: string
  invoice_number: string
  sale_date: string
  customer_name: string
  total: number
  payment_method: string
  branches?: {
    name: string
  }
  profiles?: {
    full_name: string
  }
}

interface InvoicePrinterProps {
  sale: Sale
  items: SaleItem[]
}

export function InvoicePrinter({ sale, items }: InvoicePrinterProps) {
  const [isGenerating, setIsGenerating] = useState(false)

  const handleDownloadPDF = async () => {
    setIsGenerating(true)
    try {
      const { jsPDF } = await import("jspdf")

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      })

      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()
      const margin = 10
      let yPosition = margin

      // Colores
      const primaryColor = [108, 181, 45] // Verde SINSA
      const textColor = [0, 0, 0]
      const grayColor = [100, 100, 100]

      // Encabezado
      pdf.setFillColor(...primaryColor)
      pdf.rect(margin, yPosition, pageWidth - 2 * margin, 20, 'F')
      
      pdf.setFont("helvetica", "bold")
      pdf.setTextColor(255, 255, 255)
      pdf.setFontSize(24)
      pdf.text("SINSA", pageWidth / 2, yPosition + 10, { align: "center" })
      
      pdf.setFontSize(10)
      pdf.text("Ferretería y Materiales de Construcción", pageWidth / 2, yPosition + 17, { align: "center" })
      
      yPosition += 25

      // Número de factura
      pdf.setTextColor(...textColor)
      pdf.setFont("helvetica", "bold")
      pdf.setFontSize(14)
      pdf.text(`FACTURA #${sale.invoice_number}`, margin, yPosition)
      yPosition += 10

      // Información general
      pdf.setFontSize(10)
      pdf.setFont("helvetica", "normal")
      pdf.setTextColor(...grayColor)
      
      const date = new Date(sale.sale_date)
      const infoList = [
        [`Cliente: ${sale.customer_name}`],
        [`Sucursal: ${sale.branches?.name || 'N/A'}`],
        [`Cajero: ${sale.profiles?.full_name || 'N/A'}`],
        [`Fecha: ${date.toLocaleDateString('es-NI')}`],
        [`Hora: ${date.toLocaleTimeString('es-NI')}`],
        [`Método de Pago: ${sale.payment_method}`],
      ]

      infoList.forEach((info) => {
        pdf.text(info[0], margin, yPosition)
        yPosition += 6
      })

      yPosition += 5

      // Tabla de productos
      pdf.setFont("helvetica", "bold")
      pdf.setTextColor(...primaryColor)
      pdf.setFontSize(10)

      const tableTop = yPosition
      const colWidth = (pageWidth - 2 * margin) / 5
      const columns = ["SKU", "Producto", "Cantidad", "Precio Unit.", "Subtotal"]

      columns.forEach((col, index) => {
        pdf.text(col, margin + index * colWidth + 2, tableTop)
      })

      // Línea separadora
      pdf.setDrawColor(...primaryColor)
      pdf.line(margin, tableTop + 2, pageWidth - margin, tableTop + 2)

      yPosition = tableTop + 6

      // Filas de productos
      pdf.setFont("helvetica", "normal")
      pdf.setTextColor(...textColor)
      pdf.setFontSize(9)

      items.forEach((item) => {
        if (yPosition > pageHeight - margin - 20) {
          pdf.addPage()
          yPosition = margin
        }

        const rowData = [
          item.products.sku,
          item.products.name.substring(0, 20),
          item.quantity.toString(),
          `C$ ${item.unit_price.toFixed(2)}`,
          `C$ ${item.subtotal.toFixed(2)}`,
        ]

        rowData.forEach((data, index) => {
          const align = index > 1 ? "right" : "left"
          const xPos = index > 1 ? margin + index * colWidth - 2 : margin + index * colWidth + 2
          pdf.text(data, xPos, yPosition, { align })
        })

        yPosition += 5
      })

      // Línea separadora final
      yPosition += 2
      pdf.setDrawColor(...primaryColor)
      pdf.line(margin, yPosition, pageWidth - margin, yPosition)
      yPosition += 5

      // Resumen financiero
      const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0)
      const tax = sale.total - subtotal

      pdf.setFont("helvetica", "bold")
      pdf.setTextColor(...textColor)
      pdf.setFontSize(10)

      const summaryX = pageWidth - margin - 50
      
      pdf.text("Subtotal:", summaryX, yPosition)
      pdf.text(`C$ ${subtotal.toFixed(2)}`, pageWidth - margin - 2, yPosition, { align: "right" })
      
      yPosition += 6
      pdf.text("Impuesto:", summaryX, yPosition)
      pdf.text(`C$ ${tax.toFixed(2)}`, pageWidth - margin - 2, yPosition, { align: "right" })
      
      yPosition += 6
      pdf.setFillColor(...primaryColor)
      pdf.rect(summaryX - 5, yPosition - 4, 60, 8, 'F')
      
      pdf.setTextColor(255, 255, 255)
      pdf.setFontSize(12)
      pdf.text("TOTAL:", summaryX, yPosition + 1)
      pdf.text(`C$ ${sale.total.toFixed(2)}`, pageWidth - margin - 2, yPosition + 1, { align: "right" })

      yPosition += 15

      // Pie de página
      pdf.setFont("helvetica", "normal")
      pdf.setFontSize(9)
      pdf.setTextColor(...grayColor)
      pdf.text("Gracias por su compra", pageWidth / 2, yPosition, { align: "center" })
      yPosition += 4
      pdf.text("SINSA Nicaragua - Ferretería y Materiales de Construcción", pageWidth / 2, yPosition, { align: "center" })

      // Descargar
      pdf.save(`Factura-${sale.invoice_number}.pdf`)
    } catch (error) {
      console.error("[v0] Error al generar PDF:", error)
      alert(`Error al generar la factura PDF: ${error instanceof Error ? error.message : 'Error desconocido'}`)
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <Button
      onClick={handleDownloadPDF}
      disabled={isGenerating}
      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
    >
      {isGenerating ? (
        <>
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          Generando factura...
        </>
      ) : (
        <>
          <Download className="h-4 w-4 mr-2" />
          Descargar Factura PDF
        </>
      )}
    </Button>
  )
}
