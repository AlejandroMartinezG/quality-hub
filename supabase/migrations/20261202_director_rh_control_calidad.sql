-- =====================================================
-- DIRECTOR DE RH — acceso de solo lectura a Control de Calidad
-- =====================================================
-- Hasta ahora el rol heredaba de director_operaciones, que tiene vedado este
-- módulo. Al abrírselo deja de ser un alias y pasa a declararse por su cuenta,
-- así que necesita sus propias políticas sobre las tablas del módulo.
--
-- SOLO LECTURA. No se le da escritura en ninguna:
--   · editar y borrar registros ya eran exclusivos de admin;
--   · los NCR los crea sola la Bitácora, a la que no entra;
--   · el chat de lotes se le muestra pero no puede escribir en él.
--
-- La única excepción es `measurement_chat_reads`, donde cada quien marca lo
-- que ya leyó. Es estado de su propia sesión, no dato de calidad, y sin él
-- los contadores de no leídos quedarían siempre encendidos.
--
-- Todas son políticas nuevas y propias en vez de reescribir las existentes:
-- las permisivas se combinan con OR, así que esto solo concede y no puede
-- quitarle acceso a nadie.
--
-- Idempotente: se puede correr varias veces sin efecto adicional.

BEGIN;

-- =====================================================
-- 1. NO CONFORMIDADES
-- =====================================================

DROP POLICY IF EXISTS "ncr_select_director_rh" ON public.quality_ncr;
CREATE POLICY "ncr_select_director_rh"
ON public.quality_ncr
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role = 'director_rh'
  )
);

DROP POLICY IF EXISTS "ncr_comments_select_director_rh" ON public.quality_ncr_comments;
CREATE POLICY "ncr_comments_select_director_rh"
ON public.quality_ncr_comments
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role = 'director_rh'
  )
);

DROP POLICY IF EXISTS "disposition_select_director_rh" ON public.quality_disposition;
CREATE POLICY "disposition_select_director_rh"
ON public.quality_disposition
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role = 'director_rh'
  )
);

-- =====================================================
-- 2. CHAT DE LOTES
-- =====================================================
-- Lectura de la conversación. Sin política de INSERT a propósito: el rol
-- consulta, no participa.

DROP POLICY IF EXISTS "chat_select_director_rh" ON public.measurement_chat_messages;
CREATE POLICY "chat_select_director_rh"
ON public.measurement_chat_messages
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role = 'director_rh'
  )
);

-- Marca de lectura: cada usuario solo toca su propio renglón. `user_id =
-- auth.uid()` lo garantiza, aquí y en el UPDATE.

DROP POLICY IF EXISTS "chat_reads_select_director_rh" ON public.measurement_chat_reads;
CREATE POLICY "chat_reads_select_director_rh"
ON public.measurement_chat_reads
FOR SELECT
USING (
  user_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role = 'director_rh'
  )
);

DROP POLICY IF EXISTS "chat_reads_insert_director_rh" ON public.measurement_chat_reads;
CREATE POLICY "chat_reads_insert_director_rh"
ON public.measurement_chat_reads
FOR INSERT
WITH CHECK (
  user_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role = 'director_rh'
  )
);

DROP POLICY IF EXISTS "chat_reads_update_director_rh" ON public.measurement_chat_reads;
CREATE POLICY "chat_reads_update_director_rh"
ON public.measurement_chat_reads
FOR UPDATE
USING (
  user_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role = 'director_rh'
  )
);

COMMIT;
