-- Update the handle_new_user function to use role from metadata
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  user_count int;
  username_value text;
  user_role user_role;
BEGIN
  SELECT COUNT(*) INTO user_count FROM profiles;
  
  -- Extract username from email (remove @miaoda.com)
  username_value := REPLACE(NEW.email, '@miaoda.com', '');
  
  -- Determine role: first user is admin, otherwise use preferred_role from metadata
  IF user_count = 0 THEN
    user_role := 'admin'::public.user_role;
  ELSE
    -- Get preferred_role from user metadata, default to 'user'
    user_role := COALESCE(
      (NEW.raw_user_meta_data->>'preferred_role')::public.user_role,
      'user'::public.user_role
    );
  END IF;
  
  -- Insert profile with determined role
  INSERT INTO public.profiles (id, username, email, phone, role)
  VALUES (
    NEW.id,
    username_value,
    NEW.email,
    NEW.phone,
    user_role
  );
  RETURN NEW;
END;
$$;