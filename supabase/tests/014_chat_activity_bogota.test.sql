-- El chat y log_daily_activity deben sumar al mismo día, a cualquier hora.
-- Se corre con el reloj de la sesión en una zona donde ya es otro día que en
-- Bogotá, para que falle aunque la prueba se ejecute por la mañana.
begin;

insert into auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data)
values (
  '00000000-0000-4000-8000-000000001401', 'authenticated', 'authenticated',
  'chat-activity-test@example.test', '', now(), '{}'::jsonb, '{}'::jsonb
);

insert into public.conversations (id, user_id, title)
values (
  '00000000-0000-4000-8000-000000001402',
  '00000000-0000-4000-8000-000000001401', 'Test'
);

do $$
declare
  test_user constant uuid := '00000000-0000-4000-8000-000000001401';
  bogota_today constant date := (now() at time zone 'America/Bogota')::date;
  other_zone text;
begin
  -- UTC+14 va 19 horas por delante de Bogotá y UTC-12 va 7 por detrás:
  -- a cualquier hora, al menos una de las dos está en otro día.
  foreach other_zone in array array['Pacific/Kiritimati', 'Etc/GMT+12'] loop
    perform set_config('TimeZone', other_zone, true);
    perform public.save_chat_exchange(
      test_user, '00000000-0000-4000-8000-000000001402',
      'Hello', 'Hi!', '[]'::jsonb, 1, false
    );
  end loop;

  if (select count(*) from public.daily_activity where user_id = test_user) <> 1
    or (select minutes from public.daily_activity
        where user_id = test_user and date = bogota_today) is distinct from 2
  then
    raise exception 'chat minutes must be added to the current day in Bogota';
  end if;

  if has_function_privilege(
    'authenticated',
    'public.save_chat_exchange(uuid,uuid,text,text,jsonb,integer,boolean)',
    'execute'
  ) then
    raise exception 'authenticated must not execute save_chat_exchange';
  end if;
end;
$$;

rollback;
