"use client"

import { Bell, LogOut, User, ChevronDown } from 'lucide-react'
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { useRouter } from 'next/navigation'
import { createBrowserClient } from "@/lib/supabase/client"
import { useUserRole } from "@/hooks/use-user-role"
import { useBranch } from "@/contexts/branch-context"
import { BranchSelector } from "./branch-selector"
import Image from "next/image"

export function Header() {
  const router = useRouter()
  const supabase = createBrowserClient()
  const { role, profile } = useUserRole()
  const { selectedBranch } = useBranch()

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push("/login")
    router.refresh()
  }

  return (
    <header className="fixed top-0 z-50 w-full border-b-2 border-primary/20 bg-white shadow-sm">
      <div className="flex h-16 items-center justify-between px-4 lg:px-6">
        <div className="flex items-center gap-4">
          <div className="lg:hidden">
            <Image src="/sinsa-logo.jpg" alt="SINSA" width={100} height={32} className="h-10 w-auto" />
          </div>
          <div className="hidden lg:block">
            <Image src="/sinsa-logo.jpg" alt="SINSA" width={120} height={40} className="h-10 w-auto" />
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Branch Selector */}
          <BranchSelector />

          {/* Notifications */}
          <Button
            variant="outline"
            size="icon"
            className="relative border-2 border-primary/20 hover:bg-primary/5 hover:border-primary bg-transparent"
          >
            <Bell className="h-5 w-5 text-primary" />
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs bg-accent"
            >
              3
            </Badge>
          </Button>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="flex items-center gap-2 border-2 border-primary/20 hover:bg-primary/5 hover:border-primary bg-transparent"
              >
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                    <User className="h-4 w-4 text-white" />
                  </div>
                  <div className="hidden md:block text-left">
                    <p className="text-sm font-semibold text-foreground">{profile?.full_name || "Usuario"}</p>
                    <p className="text-xs text-muted-foreground">{role}</p>
                  </div>
                </div>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 border-2 border-primary/20">
              <DropdownMenuLabel className="font-bold text-primary">Mi Cuenta</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-primary/20" />
              <DropdownMenuItem className="hover:bg-primary/5">
                <User className="mr-2 h-4 w-4 text-primary" />
                <span>Perfil</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-primary/20" />
              <DropdownMenuItem onClick={handleSignOut} className="text-destructive hover:bg-destructive/5">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Cerrar Sesión</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
