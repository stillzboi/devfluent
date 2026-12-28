-- Los proyectos nuevos de Supabase ya no dan acceso automático a la Data API.
-- El servidor usa service_role, así que necesita permisos explícitos.
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
