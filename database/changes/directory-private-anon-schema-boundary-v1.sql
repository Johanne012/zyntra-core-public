-- Reduce accidental Data API exposure of the internal schema.
-- Authenticated callers retain USAGE for the SECURITY INVOKER public RPC wrappers;
-- anon callers use only the public directory schema and need no access here.
begin;
revoke usage on schema directory_private from anon;
commit;
