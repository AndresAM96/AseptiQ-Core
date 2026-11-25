-- 1. Otorgar permisos a usuarios autenticados
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ordenes_compra TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ordenes_compra_items TO authenticated;

-- 2. Habilitar RLS
ALTER TABLE public.ordenes_compra ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ordenes_compra_items ENABLE ROW LEVEL SECURITY;

-- 3. Crear políticas de lectura (todos los roles válidos)
DROP POLICY IF EXISTS "rol_select" ON public.ordenes_compra;
CREATE POLICY "rol_select" ON public.ordenes_compra FOR SELECT TO authenticated 
USING (public.current_user_role() IN ('admin','operador','consulta'));

DROP POLICY IF EXISTS "rol_select" ON public.ordenes_compra_items;
CREATE POLICY "rol_select" ON public.ordenes_compra_items FOR SELECT TO authenticated 
USING (public.current_user_role() IN ('admin','operador','consulta'));

-- 4. Crear políticas de escritura (solo admin y operador)
DROP POLICY IF EXISTS "rol_write" ON public.ordenes_compra;
CREATE POLICY "rol_write" ON public.ordenes_compra FOR ALL TO authenticated 
USING (public.current_user_role() IN ('admin','operador')) 
WITH CHECK (public.current_user_role() IN ('admin','operador'));

DROP POLICY IF EXISTS "rol_write" ON public.ordenes_compra_items;
CREATE POLICY "rol_write" ON public.ordenes_compra_items FOR ALL TO authenticated 
USING (public.current_user_role() IN ('admin','operador')) 
WITH CHECK (public.current_user_role() IN ('admin','operador'));