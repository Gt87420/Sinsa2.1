"use client"

import { useBranch } from "@/contexts/branch-context"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Building2, MapPin, Phone } from 'lucide-react'
import Image from "next/image"

export function BranchInfoCard() {
  const { selectedBranch, isHeadquarters } = useBranch()

  if (!selectedBranch) return null

  return (
    <Card className="border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
      <CardContent className="p-6">
        <div className="flex items-center justify-between gap-4">
          {/* Logo y nombre */}
          <div className="flex items-center gap-4">
            <div className="relative h-16 w-32 flex-shrink-0">
              <Image src="/sinsa-logo.jpg" alt="SINSA Ingeniería" fill className="object-contain" priority />
            </div>
            <div className="border-l-2 border-primary pl-4">
              <div className="flex items-center gap-2 mb-1">
                <Building2 className="h-5 w-5 text-primary" />
                <h2 className="text-2xl font-bold text-foreground">{selectedBranch.name}</h2>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="font-mono">
                  {selectedBranch.code}
                </Badge>
                {isHeadquarters && (
                  <Badge variant="default" className="bg-amber-500 hover:bg-amber-600">
                    Casa Matriz
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Información de contacto */}
          <div className="hidden md:flex flex-col gap-2 text-sm text-muted-foreground">
            {selectedBranch.address && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 flex-shrink-0" />
                <span>{selectedBranch.address}</span>
              </div>
            )}
            {selectedBranch.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 flex-shrink-0" />
                <span>{selectedBranch.phone}</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
