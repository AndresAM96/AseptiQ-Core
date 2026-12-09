CREATE OR REPLACE FUNCTION public.editar_usuario_app(
  p_user_id UUID,
  p_nombre TEXT,
  p_email TEXT,
  p_password TEXT DEFAULT NULL
) RETURNS VOID
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
AS $$
DECLARE
  v_current_role TEXT;
BEGIN
  -- Verificar que quien llama es admin
  SELECT role INTO v_current_role FROM public.profiles WHERE user_id = auth.uid();
  IF v_current_role IS NULL OR v_current_role != 'admin' THEN
    RAISE EXCEPTION 'Solo los administradores pueden editar usuarios.';
  END IF;

  -- Actualizar correo en auth.users
  UPDATE auth.users
  SET email = p_email, updated_at = now()
  WHERE id = p_user_id;

  -- Actualizar contraseña SOLO si se envió una nueva
  IF p_password IS NOT NULL AND p_password != '' THEN
    UPDATE auth.users
    SET encrypted_password = crypt(p_password, gen_salt('bf')), updated_at = now()
    WHERE id = p_user_id;
  END IF;

  -- Actualizar auth.identities
  UPDATE auth.identities
  SET identity_data = format('{"sub":"%s","email":"%s"}', p_user_id::text, p_email)::jsonb,
      updated_at = now()
  WHERE user_id = p_user_id AND provider = 'email';

  -- Actualizar public.profiles
  UPDATE public.profiles
  SET nombre = p_nombre, email = p_email
  WHERE user_id = p_user_id;

END;
$$;

GRANT EXECUTE ON FUNCTION public.editar_usuario_app(UUID, TEXT, TEXT, TEXT) TO authenticated;
NOTIFY pgrst, 'reload schema';