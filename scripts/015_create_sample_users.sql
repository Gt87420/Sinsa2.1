-- Script para crear usuarios de ejemplo para cada sucursal
-- Ejecuta este script después de configurar Supabase Auth

-- IMPORTANTE: Estos usuarios deben crearse desde el panel de Supabase Auth
-- Este script solo documenta los usuarios que debes crear

/*
===========================================
USUARIOS DE EJEMPLO POR SUCURSAL
===========================================

1. CASA MATRIZ (Managua) - Puede ver todas las sucursales
   Email: admin@sinsa.com.ni
   Password: Admin123!
   Metadata:
   {
     "full_name": "Administrador General",
     "role": "Administrador",
     "branch_id": "[ID de Casa Matriz]"
   }

2. SUCURSAL ESTELÍ
   Email: esteli@sinsa.com.ni
   Password: Esteli123!
   Metadata:
   {
     "full_name": "Supervisor Estelí",
     "role": "Supervisor",
     "branch_id": "[ID de Estelí]"
   }

3. SUCURSAL LEÓN
   Email: leon@sinsa.com.ni
   Password: Leon123!
   Metadata:
   {
     "full_name": "Supervisor León",
     "role": "Supervisor",
     "branch_id": "[ID de León]"
   }

4. SUCURSAL MATAGALPA
   Email: matagalpa@sinsa.com.ni
   Password: Matagalpa123!
   Metadata:
   {
     "full_name": "Supervisor Matagalpa",
     "role": "Supervisor",
     "branch_id": "[ID de Matagalpa]"
   }

===========================================
PASOS PARA CREAR USUARIOS:
===========================================

1. Ve a tu proyecto de Supabase
2. Navega a Authentication > Users
3. Click en "Add user" > "Create new user"
4. Ingresa el email y password
5. En "User Metadata" agrega el JSON con full_name, role y branch_id
6. El trigger automáticamente creará el perfil en la tabla profiles

===========================================
OBTENER IDs DE SUCURSALES:
===========================================
*/

-- Ejecuta esta query para obtener los IDs de las sucursales:
SELECT id, name, code FROM branches ORDER BY name;

/*
Copia los IDs y úsalos en el metadata de cada usuario
*/
