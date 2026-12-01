-- =====================================================
-- ROL "DIRECTOR DE RECURSOS HUMANOS"
-- Mismos accesos que el Director de Operaciones
-- =====================================================
-- Es un rol de observación: lectura global de la operación, sin capturar en la
-- Bitácora ni entrar a Control Calidad, y sin ninguna política de escritura.
-- Por eso solo aparece en las políticas de SELECT.
--
-- Del lado del navegador lo resuelve ALIAS_DE_ROL en AuthProvider. Esta
-- migración es la otra mitad: las políticas RLS leen el rol real de
-- `profiles.role` y no ven ese alias.
--
-- Las políticas de lectura se reescriben completas, conservando lo que ya
-- tenían de 20261105 (finanzas) y 20261106 (gerente de sucursal).
--
-- Idempotente: se puede correr varias veces sin efecto adicional.

BEGIN;

-- =====================================================
-- 1. CATÁLOGO DE ROLES
-- =====================================================
-- Sin este registro el rol no aparece en el selector de Configuración /
-- Usuarios, que lee `user_roles_v2` de la base y no la lista del código.

INSERT INTO public.user_roles_v2 (role_key, role_name, description) VALUES
    ('director_rh', 'Director de Recursos Humanos', 'Mismos accesos que el Director de Operaciones')
ON CONFLICT (role_key) DO UPDATE
    SET role_name   = EXCLUDED.role_name,
        description = EXCLUDED.description;

-- Copia los niveles de acceso por módulo que tiene hoy director_operaciones.
-- Se hace con SELECT y no con valores literales para que refleje el estado
-- actual de la tabla, incluyendo ajustes manuales posteriores.
INSERT INTO public.module_access_levels (
    role_key, module_key, access_level,
    can_view, can_download, can_create, can_edit, can_delete, can_export,
    available_filters, visible_tabs
)
SELECT
    'director_rh', module_key, access_level,
    can_view, can_download, can_create, can_edit, can_delete, can_export,
    available_filters, visible_tabs
FROM public.module_access_levels
WHERE role_key = 'director_operaciones'
ON CONFLICT (role_key, module_key) DO UPDATE
    SET access_level      = EXCLUDED.access_level,
        can_view          = EXCLUDED.can_view,
        can_download      = EXCLUDED.can_download,
        can_create        = EXCLUDED.can_create,
        can_edit          = EXCLUDED.can_edit,
        can_delete        = EXCLUDED.can_delete,
        can_export        = EXCLUDED.can_export,
        available_filters = EXCLUDED.available_filters,
        visible_tabs      = EXCLUDED.visible_tabs;

-- =====================================================
-- 2. BITÁCORA DE PRODUCCIÓN — lectura
-- =====================================================
-- Es la tabla de la que se alimentan Análisis de Operación, FTQ/FY y Rezago.
-- Se agrega una política propia en vez de tocar las existentes: las políticas
-- permisivas se combinan con OR, así que esto solo concede y no puede quitarle
-- acceso a nadie.

DROP POLICY IF EXISTS "bitacora_select_director_rh" ON public.bitacora_produccion_calidad;
CREATE POLICY "bitacora_select_director_rh"
ON public.bitacora_produccion_calidad
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid()
    AND p.role = 'director_rh'
  )
);

-- =====================================================
-- 3. AUDITORÍAS PRESENCIALES — lectura
-- =====================================================

DROP POLICY IF EXISTS "auditorias_select" ON public.auditorias_presenciales;
CREATE POLICY "auditorias_select"
ON public.auditorias_presenciales
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid()
    AND (
      p.is_admin = true
      OR p.role IN ('admin', 'gerente_calidad', 'finanzas', 'coordinador',
                    'director_operaciones', 'director_compras', 'director_rh',
                    'gerente_sucursal', 'gerente')
    )
  )
);

DROP POLICY IF EXISTS "auditoria_lotes_select" ON public.auditoria_lotes;
CREATE POLICY "auditoria_lotes_select"
ON public.auditoria_lotes
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid()
    AND (
      p.is_admin = true
      OR p.role IN ('admin', 'gerente_calidad', 'finanzas', 'coordinador',
                    'director_operaciones', 'director_compras', 'director_rh',
                    'gerente_sucursal', 'gerente')
    )
  )
);

-- =====================================================
-- 4. EVIDENCIA FOTOGRÁFICA — lectura
-- =====================================================

DROP POLICY IF EXISTS "evidencias_select" ON public.auditoria_evidencias;
CREATE POLICY "evidencias_select"
ON public.auditoria_evidencias
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid()
    AND (
      p.is_admin = true
      OR p.role IN ('admin', 'gerente_calidad', 'finanzas', 'coordinador',
                    'director_operaciones', 'director_compras', 'director_rh',
                    'gerente_sucursal', 'gerente')
    )
  )
);

-- La comparación se hace en texto (`a.id::text = split_part(...)`) y no
-- casteando la ruta a uuid: Postgres puede reordenar el AND y evaluar esta
-- expresión sobre objetos de otros buckets, donde el cast reventaría.
DROP POLICY IF EXISTS "evidencia_auditorias_select" ON storage.objects;
CREATE POLICY "evidencia_auditorias_select"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'evidencia-auditorias'
  AND EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid()
    AND (
      p.is_admin = true
      OR p.role IN ('admin', 'gerente_calidad', 'finanzas', 'coordinador',
                    'director_operaciones', 'director_compras', 'director_rh',
                    'gerente_sucursal', 'gerente')
    )
  )
);

COMMIT;
