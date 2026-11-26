ALTER TABLE public.ordenes_compra_items ADD COLUMN precio_unitario numeric NOT NULL DEFAULT 0;
ALTER TABLE public.ordenes_compra_items 
ADD COLUMN impuesto_porcentaje numeric NOT NULL DEFAULT 0;
ALTER TABLE public.ordenes_compra ADD COLUMN impuestos jsonb NOT NULL DEFAULT '[]'::jsonb;