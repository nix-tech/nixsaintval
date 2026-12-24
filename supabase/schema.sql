create table if not exists public.profiles (
    id uuid primary key references auth.users (id) on delete cascade,
    display_name text not null check (char_length(trim(display_name)) between 2 and 40),
    role text not null default 'reader' check (role in ('reader', 'admin')),
    created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    requested_name text;
begin
    requested_name := trim(coalesce(new.raw_user_meta_data ->> 'display_name', ''));
    if requested_name = '' then
        requested_name := split_part(coalesce(new.email, 'Lecteur'), '@', 1);
    end if;
    if char_length(requested_name) < 2 then
        requested_name := 'Lecteur';
    end if;

    insert into public.profiles (id, display_name)
    values (new.id, left(requested_name, 40));
    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();

create or replace function public.is_library_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.profiles
        where id = (select auth.uid())
          and role = 'admin'
    );
$$;

create table if not exists public.chat_messages (
    id bigint generated always as identity primary key,
    sender_id uuid not null references public.profiles (id) on delete cascade,
    content text not null check (char_length(trim(content)) between 1 and 1000),
    created_at timestamptz not null default now()
);

create table if not exists public.site_events (
    id bigint generated always as identity primary key,
    event_type text not null check (event_type in ('page_view', 'search')),
    page text not null check (page in ('/', '/rayons', '/apropos', '/connexion', '/chat', '/admin')),
    created_at timestamptz not null default now()
);

create index if not exists profiles_created_at_idx on public.profiles (created_at desc);
create index if not exists chat_messages_created_at_idx on public.chat_messages (created_at desc);
create index if not exists site_events_created_at_idx on public.site_events (created_at desc);
create index if not exists site_events_type_created_at_idx on public.site_events (event_type, created_at desc);

grant usage on schema public to anon, authenticated;

alter table public.profiles enable row level security;
alter table public.chat_messages enable row level security;
alter table public.site_events enable row level security;

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

drop policy if exists "Signed-in readers can view profiles" on public.profiles;
create policy "Signed-in readers can view profiles"
    on public.profiles for select to authenticated
    using (true);

drop policy if exists "Readers can update their own display name" on public.profiles;
create policy "Readers can update their own display name"
    on public.profiles for update to authenticated
    using (id = (select auth.uid()))
    with check (id = (select auth.uid()));

revoke all on public.chat_messages from anon, authenticated;
grant select, delete on public.chat_messages to authenticated;
grant insert (sender_id, content) on public.chat_messages to authenticated;
grant usage on sequence public.chat_messages_id_seq to authenticated;

drop policy if exists "Signed-in readers can view chat" on public.chat_messages;
create policy "Signed-in readers can view chat"
    on public.chat_messages for select to authenticated
    using (true);

drop policy if exists "Readers can send as themselves" on public.chat_messages;
create policy "Readers can send as themselves"
    on public.chat_messages for insert to authenticated
    with check (sender_id = (select auth.uid()));

drop policy if exists "Readers can delete their own messages" on public.chat_messages;
create policy "Readers can delete their own messages"
    on public.chat_messages for delete to authenticated
    using (sender_id = (select auth.uid()) or (select public.is_library_admin()));

revoke all on public.site_events from anon, authenticated;
grant insert (event_type, page) on public.site_events to anon, authenticated;
grant select on public.site_events to authenticated;
grant usage on sequence public.site_events_id_seq to anon, authenticated;

drop policy if exists "Visitors can record anonymous activity" on public.site_events;
create policy "Visitors can record anonymous activity"
    on public.site_events for insert to anon, authenticated
    with check (
        event_type in ('page_view', 'search')
        and page in ('/', '/rayons', '/apropos', '/connexion', '/chat', '/admin')
    );

drop policy if exists "Admins can view site activity" on public.site_events;
create policy "Admins can view site activity"
    on public.site_events for select to authenticated
    using ((select public.is_library_admin()));

revoke all on function public.is_library_admin() from public;
grant execute on function public.is_library_admin() to authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;

do $$
begin
    if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
       and not exists (
           select 1
           from pg_publication_tables
           where pubname = 'supabase_realtime'
             and schemaname = 'public'
             and tablename = 'chat_messages'
       ) then
        execute 'alter publication supabase_realtime add table public.chat_messages';
    end if;
end;
$$;
