create type public.user_role as enum ('student', 'admin');
create type public.request_status as enum ('pending', 'approved', 'rejected');
create type public.event_status as enum ('scheduled', 'cancelled');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 60),
  roll_number text not null unique check (roll_number ~ '^(?=.*CS)[A-Z0-9-]{5,20}$'),
  role public.user_role not null default 'student',
  admin_title text check (admin_title in ('HOD', 'Head CR', 'Head GR')),
  bio text not null default '' check (char_length(bio) <= 200),
  created_at timestamptz not null default now()
);
create table public.clubs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null unique check (char_length(name) between 3 and 50),
  description text not null check (char_length(description) between 10 and 300),
  icon text not null default 'star',
  color text not null default 'lavender',
  created_at timestamptz not null default now()
);
create table public.club_members (
  club_id uuid not null references public.clubs (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  is_moderator boolean not null default false,
  joined_at timestamptz not null default now(),
  primary key (club_id, user_id)
);
create table public.club_requests (
  id uuid primary key default gen_random_uuid(),
  requested_by uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 3 and 50),
  description text not null check (char_length(description) between 10 and 300),
  reason text not null check (char_length(reason) between 10 and 500),
  status public.request_status not null default 'pending',
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 3 and 140),
  body text not null default '' check (char_length(body) <= 5000),
  link_url text check (link_url ~* '^https?://'),
  attachment_path text,
  attachment_name text,
  is_pinned boolean not null default false,
  is_locked boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  parent_id uuid,
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(),
  unique (id, post_id),
  foreign key (parent_id, post_id) references public.comments (id, post_id) on delete cascade
);
create table public.post_votes (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  value smallint not null check (value in (-1, 1)),
  primary key (post_id, user_id)
);
create table public.bookmarks (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles (id) on delete set null,
  title text not null check (char_length(title) between 3 and 140),
  body text not null check (char_length(body) between 1 and 5000),
  link_url text check (link_url ~* '^https?://'),
  attachment_path text,
  attachment_name text,
  published_at timestamptz not null default now()
);
create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 140),
  description text not null check (char_length(description) between 1 and 2000),
  venue text not null check (char_length(venue) between 2 and 100),
  starts_at timestamptz not null,
  status public.event_status not null default 'scheduled',
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index on public.club_members (user_id);
create index on public.club_requests (requested_by);
create index on public.club_requests (reviewed_by);
create index on public.posts (club_id, created_at desc);
create index on public.posts (author_id);
create index on public.comments (post_id);
create index on public.comments (parent_id, post_id);
create index on public.comments (author_id);
create index on public.post_votes (user_id);
create index on public.bookmarks (user_id);
create index on public.announcements (author_id);
create index on public.events (starts_at);
create index on public.events (created_by);

create schema private;
grant usage on schema private to authenticated;

create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin');
$$;
create function private.is_member(target_club uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.club_members where club_id = target_club and user_id = (select auth.uid()));
$$;
create function private.can_moderate(target_club uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.is_admin() or exists (
    select 1 from public.club_members
    where club_id = target_club and user_id = (select auth.uid()) and is_moderator
  );
$$;

create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, roll_number)
  values (new.id, trim(new.raw_user_meta_data ->> 'full_name'), upper(trim(new.raw_user_meta_data ->> 'roll_number')));
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

create function private.guard_post_moderation() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (new.is_pinned, new.is_locked) is distinct from (old.is_pinned, old.is_locked)
     and not private.can_moderate(old.club_id) then
    raise exception 'Only a club moderator can pin or lock posts';
  end if;
  return new;
end;
$$;
create trigger guard_post_moderation before update on public.posts
  for each row execute function private.guard_post_moderation();

alter table public.profiles enable row level security;
alter table public.clubs enable row level security;
alter table public.club_members enable row level security;
alter table public.club_requests enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.post_votes enable row level security;
alter table public.bookmarks enable row level security;
alter table public.announcements enable row level security;
alter table public.events enable row level security;

revoke all on all tables in schema public from anon;
revoke update on public.profiles from authenticated;
grant update (full_name, bio) on public.profiles to authenticated;
revoke update on public.posts from authenticated;
grant update (title, body, link_url, is_pinned, is_locked) on public.posts to authenticated;

create policy "read profiles" on public.profiles for select to authenticated using (true);
create policy "update own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "read clubs" on public.clubs for select to authenticated using (true);
create policy "admin creates clubs" on public.clubs for insert to authenticated with check (private.is_admin());
create policy "admin updates clubs" on public.clubs for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy "admin deletes clubs" on public.clubs for delete to authenticated using (private.is_admin());
create policy "read memberships" on public.club_members for select to authenticated using (true);
create policy "join as member" on public.club_members for insert to authenticated
  with check (private.is_admin() or (user_id = (select auth.uid()) and not is_moderator));
create policy "admin assigns moderators" on public.club_members for update to authenticated
  using (private.is_admin()) with check (private.is_admin());
create policy "leave club" on public.club_members for delete to authenticated
  using (user_id = (select auth.uid()) or private.is_admin());
create policy "read own or all as admin" on public.club_requests for select to authenticated
  using (requested_by = (select auth.uid()) or private.is_admin());
create policy "request a club" on public.club_requests for insert to authenticated
  with check (requested_by = (select auth.uid()) and status = 'pending' and reviewed_by is null);
create policy "admin reviews requests" on public.club_requests for update to authenticated
  using (private.is_admin()) with check (private.is_admin());
create policy "read posts" on public.posts for select to authenticated using (true);
create policy "members create posts" on public.posts for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and (private.is_member(club_id) or private.can_moderate(club_id))
    and ((not is_pinned and not is_locked) or private.can_moderate(club_id))
  );
create policy "author or moderator updates posts" on public.posts for update to authenticated
  using (author_id = (select auth.uid()) or private.can_moderate(club_id))
  with check (author_id = (select auth.uid()) or private.can_moderate(club_id));
create policy "author or moderator deletes posts" on public.posts for delete to authenticated
  using (author_id = (select auth.uid()) or private.can_moderate(club_id));
create policy "read comments" on public.comments for select to authenticated using (true);
create policy "members comment" on public.comments for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and exists (
      select 1 from public.posts p where p.id = post_id
        and (private.can_moderate(p.club_id) or (private.is_member(p.club_id) and not p.is_locked))
    )
  );
create policy "author or moderator deletes comments" on public.comments for delete to authenticated
  using (
    author_id = (select auth.uid())
    or exists (select 1 from public.posts p where p.id = post_id and private.can_moderate(p.club_id))
  );
create policy "read votes" on public.post_votes for select to authenticated using (true);
create policy "cast own vote" on public.post_votes for insert to authenticated with check (user_id = (select auth.uid()));
create policy "change own vote" on public.post_votes for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "remove own vote" on public.post_votes for delete to authenticated using (user_id = (select auth.uid()));
create policy "read own bookmarks" on public.bookmarks for select to authenticated using (user_id = (select auth.uid()));
create policy "add own bookmark" on public.bookmarks for insert to authenticated with check (user_id = (select auth.uid()));
create policy "remove own bookmark" on public.bookmarks for delete to authenticated using (user_id = (select auth.uid()));
create policy "read announcements" on public.announcements for select to authenticated using (true);
create policy "admin publishes announcements" on public.announcements for insert to authenticated
  with check (private.is_admin() and author_id = (select auth.uid()));
create policy "admin updates announcements" on public.announcements for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy "admin deletes announcements" on public.announcements for delete to authenticated using (private.is_admin());
create policy "read events" on public.events for select to authenticated using (true);
create policy "admin creates events" on public.events for insert to authenticated with check (private.is_admin());
create policy "admin updates events" on public.events for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy "admin deletes events" on public.events for delete to authenticated using (private.is_admin());

create view public.post_feed with (security_invoker = true) as
select p.*, pr.full_name as author_name, pr.admin_title as author_title,
  c.name as club_name, c.slug as club_slug,
  coalesce((select sum(v.value) from public.post_votes v where v.post_id = p.id), 0)::int as score,
  (select count(*) from public.comments cm where cm.post_id = p.id)::int as comment_count
from public.posts p
join public.profiles pr on pr.id = p.author_id
join public.clubs c on c.id = p.club_id;
revoke all on public.post_feed from anon;

create function public.review_club_request(request_id uuid, approve boolean)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  request public.club_requests;
  new_club uuid;
begin
  if not private.is_admin() then
    raise exception 'Only admins can review club requests';
  end if;
  select * into request from public.club_requests
  where id = request_id and status = 'pending' for update;
  if not found then
    raise exception 'This request has already been reviewed';
  end if;
  if approve then
    insert into public.clubs (slug, name, description)
    values (
      trim(both '-' from regexp_replace(lower(request.name), '[^a-z0-9]+', '-', 'g')) || '-' || substr(request.id::text, 1, 4),
      request.name, request.description
    ) returning id into new_club;
    insert into public.club_members (club_id, user_id) values (new_club, request.requested_by);
  end if;
  update public.club_requests
  set status = case when approve then 'approved' else 'rejected' end::public.request_status,
      reviewed_by = (select auth.uid()), reviewed_at = now()
  where id = request_id;
end;
$$;
revoke execute on function public.review_club_request(uuid, boolean) from public, anon;
grant execute on function public.review_club_request(uuid, boolean) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('attachments', 'attachments', false, 4194304, array[
  'image/png', 'image/jpeg', 'image/gif', 'image/webp', 'application/pdf', 'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation'
]);
create policy "read attachments" on storage.objects for select to authenticated using (bucket_id = 'attachments');
create policy "upload to own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'attachments' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "delete own attachments" on storage.objects for delete to authenticated
  using (bucket_id = 'attachments' and ((storage.foldername(name))[1] = (select auth.uid())::text or private.is_admin()));
