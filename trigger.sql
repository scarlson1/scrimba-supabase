-- trigger function
CREATE function public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY definer
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.user_profiles (id, name, account_type) --columns
  VALUES (
    new.id,
    new.raw_user_meta_data ->> 'name',
    new.raw_user_meta_data ->> 'account_type'
  );
  RETURN new; -- row that caused trigger to fire
END;
$$;

-- trigger object
create trigger on_auth_user_created
  after INSERT on auth.users
  for each row
  execute procedure public.handle_new_user();