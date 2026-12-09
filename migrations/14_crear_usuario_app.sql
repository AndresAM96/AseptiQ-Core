CREATE OR REPLACE FUNCTION crear_usuario_app(
  p_email TEXT,
  p_password TEXT,
  p_nombre TEXT,
  p_rol TEXT
) RETURNS UUID AS $$
DECLARE
  v_user_id UUID;
  v_current_role TEXT;
BEGIN
  -- 1. Verificar que quien llama es admin
  SELECT role INTO v_current_role FROM public.profiles WHERE user_id = auth.uid();
  IF v_current_role IS NULL OR v_current_role != 'admin' THEN
    RAISE EXCEPTION 'Solo los administradores pueden crear usuarios.';
  END IF;

  -- Validar rol
  IF p_rol NOT IN ('admin', 'operador', 'consulta') THEN
    RAISE EXCEPTION 'Rol inválido.';
  END IF;

  -- 2. Crear el usuario en auth.users
  v_user_id := gen_random_uuid();
  
  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, email_change, email_change_token_new, recovery_token
  ) VALUES (
    '00000000-0000-0000-0000-000000000000', v_user_id, 'authenticated', 'authenticated',
    p_email, crypt(p_password, gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}', jsonb_build_object('nombre', p_nombre), now(), now(),
    '', '', '', ''
  );

  -- 3. Crear la identidad
  INSERT INTO auth.identities (
    id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at
  ) VALUES (
    gen_random_uuid(), v_user_id, v_user_id, 
    format('{"sub":"%s","email":"%s"}', v_user_id::text, p_email)::jsonb, 
    'email', now(), now(), now()
  );

  -- 4. Crear el perfil en public.profiles
  INSERT INTO public.profiles (user_id, email, nombre, role, activo)
  VALUES (v_user_id, p_email, p_nombre, p_rol, true)
  ON CONFLICT (user_id) DO UPDATE SET 
    email = EXCLUDED.email, 
    nombre = EXCLUDED.nombre, 
    role = EXCLUDED.role, 
    activo = EXCLUDED.activo;

  RETURN v_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;