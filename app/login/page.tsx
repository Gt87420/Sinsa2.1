import { CardContent } from "@/components/ui/card"
import { Card } from "@/components/ui/card"
import { LoginForm } from "@/components/auth/login-form"
import Image from "next/image"

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Image src="/sinsa-logo.jpg" alt="SINSA" width={80} height={80} className="mx-auto h-20 w-auto mb-4" />
          <h1 className="text-3xl font-bold mb-2">Iniciar Sesión</h1>
          <p className="text-muted-foreground">Ingresa tus credenciales para continuar</p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <LoginForm />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
