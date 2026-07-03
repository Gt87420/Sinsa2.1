// Role-based access control (RBAC) system
export type UserRole = "Administrador" | "Supervisor" | "Cajero" | "Inventario"

export interface Permission {
  canView: boolean
  canCreate: boolean
  canEdit: boolean
  canDelete: boolean
}

// Define permissions for each role and module
export const rolePermissions: Record<
  UserRole,
  {
    users: Permission
    inventory: Permission
    sales: Permission
    returns: Permission
    reports: Permission
    branches: Permission
    governance: Permission
    settings: Permission
    audit: Permission
    requests: Permission
    finances: Permission
    expenses: Permission // Nuevo módulo de gastos
  }
> = {
  Administrador: {
    users: { canView: true, canCreate: true, canEdit: true, canDelete: true },
    inventory: { canView: true, canCreate: true, canEdit: true, canDelete: true },
    sales: { canView: true, canCreate: true, canEdit: true, canDelete: true },
    returns: { canView: true, canCreate: true, canEdit: true, canDelete: true },
    reports: { canView: true, canCreate: true, canEdit: true, canDelete: true },
    branches: { canView: true, canCreate: true, canEdit: true, canDelete: true },
    governance: { canView: true, canCreate: true, canEdit: true, canDelete: true },
    settings: { canView: true, canCreate: true, canEdit: true, canDelete: true },
    audit: { canView: true, canCreate: false, canEdit: false, canDelete: false },
    requests: { canView: true, canCreate: true, canEdit: true, canDelete: true },
    finances: { canView: true, canCreate: true, canEdit: true, canDelete: true },
    expenses: { canView: true, canCreate: true, canEdit: true, canDelete: true }, // Admin tiene acceso completo
  },
  Supervisor: {
    users: { canView: true, canCreate: true, canEdit: true, canDelete: false },
    inventory: { canView: true, canCreate: true, canEdit: true, canDelete: false },
    sales: { canView: true, canCreate: true, canEdit: true, canDelete: false },
    returns: { canView: true, canCreate: true, canEdit: true, canDelete: false },
    reports: { canView: true, canCreate: true, canEdit: false, canDelete: false },
    branches: { canView: false, canCreate: false, canEdit: false, canDelete: false },
    governance: { canView: true, canCreate: false, canEdit: false, canDelete: false },
    settings: { canView: true, canCreate: false, canEdit: true, canDelete: false },
    audit: { canView: true, canCreate: false, canEdit: false, canDelete: false }, // Habilitando que supervisores vean los logs de auditoría de su sucursal
    requests: { canView: true, canCreate: true, canEdit: true, canDelete: false },
    finances: { canView: true, canCreate: false, canEdit: false, canDelete: false },
    expenses: { canView: true, canCreate: true, canEdit: true, canDelete: false }, // Supervisor puede crear y editar
  },
  Cajero: {
    users: { canView: false, canCreate: false, canEdit: false, canDelete: false },
    inventory: { canView: true, canCreate: true, canEdit: false, canDelete: false },
    sales: { canView: true, canCreate: true, canEdit: false, canDelete: false },
    returns: { canView: true, canCreate: true, canEdit: false, canDelete: false },
    reports: { canView: true, canCreate: false, canEdit: false, canDelete: false },
    branches: { canView: false, canCreate: false, canEdit: false, canDelete: false },
    governance: { canView: true, canCreate: false, canEdit: false, canDelete: false },
    settings: { canView: false, canCreate: false, canEdit: false, canDelete: false },
    audit: { canView: false, canCreate: false, canEdit: false, canDelete: false },
    requests: { canView: false, canCreate: false, canEdit: false, canDelete: false },
    finances: { canView: false, canCreate: false, canEdit: false, canDelete: false },
    expenses: { canView: false, canCreate: false, canEdit: false, canDelete: false }, // Cajero no tiene acceso
  },
  Inventario: {
    users: { canView: false, canCreate: false, canEdit: false, canDelete: false },
    inventory: { canView: true, canCreate: true, canEdit: true, canDelete: false },
    sales: { canView: true, canCreate: false, canEdit: false, canDelete: false },
    returns: { canView: true, canCreate: false, canEdit: false, canDelete: false },
    reports: { canView: true, canCreate: false, canEdit: false, canDelete: false },
    branches: { canView: false, canCreate: false, canEdit: false, canDelete: false },
    governance: { canView: true, canCreate: false, canEdit: false, canDelete: false },
    settings: { canView: false, canCreate: false, canEdit: false, canDelete: false },
    audit: { canView: false, canCreate: false, canEdit: false, canDelete: false },
    requests: { canView: true, canCreate: true, canEdit: false, canDelete: false },
    finances: { canView: false, canCreate: false, canEdit: false, canDelete: false },
    expenses: { canView: false, canCreate: false, canEdit: false, canDelete: false }, // Inventario no tiene acceso
  },
}

export function hasPermission(
  role: UserRole | undefined,
  module: keyof (typeof rolePermissions)[UserRole],
  action: keyof Permission,
): boolean {
  if (!role) return false
  return rolePermissions[role]?.[module]?.[action] ?? false
}

export function canAccessModule(role: UserRole | undefined, module: keyof (typeof rolePermissions)[UserRole]): boolean {
  if (!role) return false
  return rolePermissions[role]?.[module]?.canView ?? false
}
