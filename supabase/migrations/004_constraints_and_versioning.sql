do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'project_versions_project_version_unique'
  ) then
    alter table public.project_versions
      add constraint project_versions_project_version_unique
      unique (project_id, version_number);
  end if;
end;
$$;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'projects_status_check'
  ) then
    alter table public.projects
      add constraint projects_status_check
      check (status in ('draft', 'generating', 'completed', 'failed'));
  end if;
end;
$$;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'generation_history_status_check'
  ) then
    alter table public.generation_history
      add constraint generation_history_status_check
      check (status in ('completed', 'failed', 'pending'));
  end if;
end;
$$;

create or replace function public.allocate_project_version(p_project_id uuid, p_user_id uuid)
returns table(id uuid, version_number integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  next_version integer;
  reserved_id uuid;
begin
  if not exists (
    select 1
    from public.projects
    where id = p_project_id
      and user_id = p_user_id
  ) then
    raise exception 'Project does not exist';
  end if;

  perform 1
  from public.projects
  where id = p_project_id
  for update;

  select coalesce(max(version_number), 0) + 1
  into next_version
  from public.project_versions
  where project_id = p_project_id;

  reserved_id := gen_random_uuid();

  insert into public.project_versions (
    id,
    project_id,
    version_number,
    content
  )
  values (
    reserved_id,
    p_project_id,
    next_version,
    '{}'::jsonb
  );

  return query select reserved_id, next_version;
end;
$$;

revoke all on function public.allocate_project_version(uuid, uuid) from public;
grant execute on function public.allocate_project_version(uuid, uuid) to service_role;

drop policy if exists "Users can update versions of their projects" on public.project_versions;
create policy "Users can update versions of their projects"
  on public.project_versions for update
  using (
    exists (
      select 1
      from public.projects
      where projects.id = project_versions.project_id
      and projects.user_id = auth.uid()
    )
  );

drop policy if exists "Users can delete versions of their projects" on public.project_versions;
create policy "Users can delete versions of their projects"
  on public.project_versions for delete
  using (
    exists (
      select 1
      from public.projects
      where projects.id = project_versions.project_id
      and projects.user_id = auth.uid()
    )
  );
