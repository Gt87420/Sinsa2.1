"use client"

/**
 * Detecta la sucursal actual basándose en el subdominio
 *
 * ⚠️ IMPORTANTE: TODAS LAS SUCURSALES USAN LA MISMA BASE DE DATOS
 *
 * El filtrado se hace automáticamente por branch_id en las consultas.
 * Cada URL mapea a un branch_id diferente, pero todos consultan
 * la misma base de datos de Supabase.
 */

// Mapeo de subdominios a branch_id
// ACTUALIZA ESTAS URLs CON TUS URLs REALES DE VERCEL
const BRANCH_MAP: Record<string, number> = {
  // Casa Matriz (ve todos los datos)
  "v0-sinsasystem-liart.vercel.app": 1,
  "sinsa.com.ni": 1,
  "matriz.sinsa.com.ni": 1,
  "www.sinsa.com.ni": 1,

  // Sucursales (cada una ve solo sus datos)
  "v0-sinsasystem-git-metrocentro-liart.vercel.app": 2,
  "metrocentro.sinsa.com.ni": 2,

  "v0-sinsasystem-git-leon-liart.vercel.app": 3,
  "leon.sinsa.com.ni": 3,

  "v0-sinsasystem-git-granada-liart.vercel.app": 4,
  "granada.sinsa.com.ni": 4,

  "v0-sinsasystem-git-masaya-liart.vercel.app": 5,
  "masaya.sinsa.com.ni": 5,

  // Localhost para desarrollo (por defecto Casa Matriz)
  localhost: 1,
  "localhost:3000": 1,
}

export function getCurrentBranchId(): number {
  if (typeof window === "undefined") {
    return 1 // Default en servidor
  }

  const hostname = window.location.hostname
  const hostnameWithPort = window.location.host

  // Buscar primero con puerto (para localhost:3000)
  const branchId = BRANCH_MAP[hostnameWithPort] || BRANCH_MAP[hostname]

  if (!branchId) {
    console.warn(`[v0] Subdominio no reconocido: ${hostname}. Usando Casa Matriz por defecto.`)
    return 1 // Default a Casa Matriz
  }

  console.log(`[v0] Sucursal detectada: ${getCurrentBranchName()} (ID: ${branchId})`)
  return branchId
}

export function getCurrentBranchName(): string {
  const branchId = getCurrentBranchId()

  const branchNames: Record<number, string> = {
    1: "Casa Matriz",
    2: "Metrocentro",
    3: "León",
    4: "Granada",
    5: "Masaya",
  }

  return branchNames[branchId] || "Desconocida"
}

// Hook para usar en componentes
export function useBranch() {
  const branchId = getCurrentBranchId()
  const branchName = getCurrentBranchName()

  return { branchId, branchName }
}
