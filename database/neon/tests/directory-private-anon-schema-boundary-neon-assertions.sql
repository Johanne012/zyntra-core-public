-- Read-only verification assertions for the internal-schema anonymous boundary.
do $$
declare
  schema_oid oid := (select oid from pg_namespace where nspname='directory_private');
  obj record;
begin
  if schema_oid is null then raise exception 'directory_private schema missing'; end if;
  if has_schema_privilege('anonymous',schema_oid,'USAGE') then
    raise exception 'anonymous unexpectedly has USAGE on directory_private';
  end if;
  if not has_schema_privilege('authenticated',schema_oid,'USAGE') then
    raise exception 'authenticated must retain USAGE for guarded public RPC wrappers';
  end if;
  for obj in
    select c.oid,c.relname
    from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='directory_private' and c.relkind in ('r','v','m')
  loop
    if has_table_privilege('anonymous',obj.oid,'SELECT')
       or has_table_privilege('anonymous',obj.oid,'INSERT')
       or has_table_privilege('anonymous',obj.oid,'UPDATE')
       or has_table_privilege('anonymous',obj.oid,'DELETE') then
      raise exception 'anonymous has direct table privilege on directory_private.%',obj.relname;
    end if;
  end loop;
  if exists (
    select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='directory_private' and p.prosecdef
      and has_function_privilege('anonymous',p.oid,'EXECUTE')
  ) then raise exception 'anonymous can execute a SECURITY DEFINER function in directory_private'; end if;
  if not has_function_privilege('authenticated','public.moderation_queue(integer)','EXECUTE')
     or not has_function_privilege('authenticated','public.moderate_directory_entity(text,uuid,text,text)','EXECUTE')
     or not has_function_privilege('authenticated','public.resolve_listing_report(uuid,text,text)','EXECUTE')
     or not has_function_privilege('authenticated','public.moderation_audit_queue(integer)','EXECUTE') then
    raise exception 'expected authenticated public moderation RPC grants are missing';
  end if;
end $$;
select 'directory_private anonymous boundary assertions passed' as result;
