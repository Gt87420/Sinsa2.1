/**
 * Configuración de Sucursal
 *
 * Este archivo te permite configurar la sucursal por defecto para cada instalación.
 *
 * INSTRUCCIONES PARA DUPLICAR EL PROYECTO:
 * 1. Duplica este proyecto en Vercel
 * 2. Cambia el valor de DEFAULT_BRANCH_CODE al código de la sucursal deseada
 * 3. Despliega el proyecto
 *
 * Códigos de sucursal disponibles:
 * - MAN: Managua
 * - EST: Estelí
 * - LEO: León
 * - GRA: Granada
 * - CHI: Chinandega
 * - MAS: Masaya
 * - JIN: Jinotega
 * - MAT: Matagalpa
 * - RIV: Rivas
 * - SJN: San Juan del Sur
 */

export const BRANCH_CONFIG = {
  // Cambia este código para cada instalación
  DEFAULT_BRANCH_CODE: "MAN", // Por defecto: Managua

  // Si quieres forzar una sucursal específica (no permitir cambio), pon true
  LOCK_BRANCH_SELECTION: false,

  // Mostrar el selector de sucursal en el header
  SHOW_BRANCH_SELECTOR: true,
} as const

export type BranchConfig = typeof BRANCH_CONFIG
