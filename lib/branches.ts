export interface Branch {
  id: string
  name: string
  code: string
  address: string
  phone: string
  manager: string
  isHeadquarters: boolean
}

export const branches: Branch[] = [
  {
    id: "1",
    name: "Casa Matriz",
    code: "HQ",
    address: "Managua, Nicaragua",
    phone: "+505 2222-3333",
    manager: "Carlos Martínez",
    isHeadquarters: true,
  },
  {
    id: "2",
    name: "Metrocentro Managua",
    code: "MGA-MC",
    address: "Metrocentro, Managua",
    phone: "+505 2222-4444",
    manager: "Roberto Sánchez",
    isHeadquarters: false,
  },
  {
    id: "3",
    name: "León",
    code: "LEO",
    address: "León, Nicaragua",
    phone: "+505 2311-5555",
    manager: "María González",
    isHeadquarters: false,
  },
  {
    id: "4",
    name: "Matagalpa",
    code: "MTG",
    address: "Matagalpa, Nicaragua",
    phone: "+505 2772-6666",
    manager: "Pedro Ramírez",
    isHeadquarters: false,
  },
  {
    id: "5",
    name: "Estelí",
    code: "EST",
    address: "Estelí, Nicaragua",
    phone: "+505 2713-7777",
    manager: "Laura Hernández",
    isHeadquarters: false,
  },
]

export function getBranchById(id: string): Branch | undefined {
  return branches.find((b) => b.id === id)
}

export function getBranchByCode(code: string): Branch | undefined {
  return branches.find((b) => b.code === code)
}
