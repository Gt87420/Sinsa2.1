import { headers } from "next/headers"
import { createClient } from "@/lib/supabase/server"

export async function getBranchFromSubdomain() {
  const headersList = await headers()
  const subdomain = headersList.get("x-branch-subdomain")

  if (!subdomain) {
    // No subdomain means we're on the main domain (Casa Matriz)
    return {
      branchCode: null,
      isHeadquarters: true,
      branch: null,
    }
  }

  // Map subdomains to branch codes
  const subdomainMap: Record<string, string> = {
    matriz: "MATRIZ",
    metrocentro: "METRO",
    leon: "LEON",
    matagalpa: "MTGP",
  }

  const branchCode = subdomainMap[subdomain]

  if (!branchCode) {
    // Unknown subdomain, treat as headquarters
    return {
      branchCode: null,
      isHeadquarters: true,
      branch: null,
    }
  }

  // Fetch branch details from database
  const supabase = await createClient()
  const { data: branch } = await supabase.from("branches").select("*").eq("code", branchCode).single()

  return {
    branchCode,
    isHeadquarters: branchCode === "MATRIZ",
    branch,
  }
}
