// Utility functions for subdomain handling with Vercel deployment support

export function getSubdomainFromHost(host: string): string | null {
  // Remove port if present
  const hostname = host.split(":")[0]

  // Check for Vercel deployment URL pattern: v0-sinsasystem{branch}-liart.vercel.app
  // or preview URLs like: v0-sinsasystemmetrocentro-liart.vercel.app
  const vercelMatch = hostname.match(/^v0-sinsasystem([a-z]+)?-/)
  if (vercelMatch) {
    const branchIdentifier = vercelMatch[1]
    // If there's a branch identifier after "sinsasystem", return it
    if (branchIdentifier && branchIdentifier !== "liart") {
      return branchIdentifier
    }
    // No branch identifier means it's the main deployment (Casa Matriz)
    return null
  }

  // Traditional subdomain detection for custom domains
  const parts = hostname.split(".")

  // If we have at least 3 parts (subdomain.domain.tld), extract subdomain
  if (parts.length >= 3) {
    const subdomain = parts[0]
    // Ignore 'www' as a subdomain
    if (subdomain !== "www") {
      return subdomain
    }
  }

  return null
}

export function isHeadquartersDomain(host: string): boolean {
  const subdomain = getSubdomainFromHost(host)
  // Main domain (no subdomain) is headquarters
  return subdomain === null
}

export const BRANCH_IDENTIFIERS = {
  MATRIZ: "matriz",
  METROCENTRO: "metrocentro",
  LEON: "leon",
  GRANADA: "granada",
  MASAYA: "masaya",
} as const

export type BranchIdentifier = (typeof BRANCH_IDENTIFIERS)[keyof typeof BRANCH_IDENTIFIERS]
