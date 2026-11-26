-- ===== Events: optional end time + category =====
alter table public.events
  add column ends_at timestamptz,
  add column category text not null default 'general'
    check (category in ('general','academic','technical','social','career')),
  add constraint events_end_after_start check (ends_at is null or ends_at > starts_at);

-- ===== Announcements: category =====
alter table public.announcements
  add column category text not null default 'general'
    check (category in ('general','academic','exam','urgent','event'));

-- ===== Club requests carry the look of the club =====
alter table public.club_requests
  add column icon text not null default 'star',
  add column color text not null default 'lavender';

create policy "withdraw own pending request" on public.club_requests for delete to authenticated
  using (requested_by = (select auth.uid()) and status = 'pending');

-- ===== Edited markers =====
alter table public.posts add column edited_at timestamptz;
alter table public.comments add column edited_at timestamptz;

create function private.mark_edited() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_table_name = 'posts' then
    if (new.title, new.body, new.link_url) is distinct from (old.title, old.body, old.link_url) then
      new.edited_at := now();
    end if;
  elsif new.body is distinct from old.body then
    new.edited_at := now();
  end if;
  return new;
end;
$$;
create trigger mark_post_edited before update on public.posts for each row execute function private.mark_edited();
create trigger mark_comment_edited before update on public.comments for each row execute function private.mark_edited();

-- authors can edit their own comments (body only)
grant update (body) on public.comments to authenticated;
create policy "author edits comment" on public.comments for update to authenticated
  using (author_id = (select auth.uid())) with check (author_id = (select auth.uid()));

-- ===== Feed view (recreated to pick up new columns) =====
drop view public.post_feed;
create view public.post_feed with (security_invoker = true) as
select p.*, pr.full_name as author_name, pr.admin_title as author_title, pr.role as author_role,
  c.name as club_name, c.slug as club_slug, c.color as club_color, c.icon as club_icon,
  coalesce((select sum(v.value) from public.post_votes v where v.post_id = p.id), 0)::int as score,
  (select count(*) from public.comments cm where cm.post_id = p.id)::int as comment_count,
  exists (select 1 from public.club_members m where m.club_id = p.club_id and m.user_id = p.author_id and m.is_moderator) as author_is_mod
from public.posts p
join public.profiles pr on pr.id = p.author_id
join public.clubs c on c.id = p.club_id;
revoke all on public.post_feed from anon;

-- ===== Club directory with live counts =====
create view public.club_directory with (security_invoker = true) as
select c.*,
  (select count(*) from public.club_members m where m.club_id = c.id)::int as member_count,
  (select count(*) from public.posts p where p.club_id = c.id)::int as post_count,
  (select max(p.created_at) from public.posts p where p.club_id = c.id) as last_post_at
from public.clubs c;
revoke all on public.club_directory from anon;

-- ===== Notifications =====
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('comment','reply','request','moderator','announcement','event')),
  title text not null,
  body text not null default '',
  link text not null default '/',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.notifications (user_id, created_at desc);
alter table public.notifications enable row level security;
revoke all on public.notifications from anon;
revoke insert, update on public.notifications from authenticated;
grant update (is_read) on public.notifications to authenticated;
create policy "read own notifications" on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy "mark own notifications" on public.notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "clear own notifications" on public.notifications for delete to authenticated using (user_id = (select auth.uid()));

create function private.notify_comment() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  post_row public.posts;
  target uuid;
  actor text;
begin
  select * into post_row from public.posts where id = new.post_id;
  select full_name into actor from public.profiles where id = new.author_id;
  if new.parent_id is null then
    target := post_row.author_id;
    if target <> new.author_id then
      insert into public.notifications (user_id, kind, title, body, link)
      values (target, 'comment', actor || ' commented on your post', left(new.body, 140), '/posts/' || new.post_id || '#c-' || new.id);
    end if;
  else
    select author_id into target from public.comments where id = new.parent_id;
    if target is not null and target <> new.author_id then
      insert into public.notifications (user_id, kind, title, body, link)
      values (target, 'reply', actor || ' replied to your comment', left(new.body, 140), '/posts/' || new.post_id || '#c-' || new.id);
    end if;
  end if;
  return new;
end;
$$;
create trigger notify_comment after insert on public.comments for each row execute function private.notify_comment();

create function private.notify_request_review() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status <> old.status and new.status in ('approved','rejected') then
    insert into public.notifications (user_id, kind, title, body, link)
    values (new.requested_by, 'request',
      case when new.status = 'approved' then 'Your club "' || new.name || '" was approved 🎉'
           else 'Your club request "' || new.name || '" was declined' end,
      case when new.status = 'approved' then 'It is now live and you are its first member.'
           else 'An admin reviewed your request. You can submit a revised one anytime.' end,
      case when new.status = 'approved' then '/clubs' else '/clubs/requests' end);
  end if;
  return new;
end;
$$;
create trigger notify_request_review after update on public.club_requests for each row execute function private.notify_request_review();

create function private.notify_moderator() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  club_row public.clubs;
begin
  if new.is_moderator and (tg_op = 'INSERT' or not old.is_moderator) then
    select * into club_row from public.clubs where id = new.club_id;
    insert into public.notifications (user_id, kind, title, body, link)
    values (new.user_id, 'moderator', 'You are now a moderator of ' || club_row.name,
      'You can pin, lock and remove posts and comments in this club.', '/c/' || club_row.slug);
  end if;
  return new;
end;
$$;
create trigger notify_moderator after insert or update of is_moderator on public.club_members
  for each row execute function private.notify_moderator();

create function private.notify_announcement() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.notifications (user_id, kind, title, body, link)
  select p.id, 'announcement', 'New announcement: ' || new.title, left(new.body, 140), '/announcements#a-' || new.id
  from public.profiles p where p.id is distinct from new.author_id;
  return new;
end;
$$;
create trigger notify_announcement after insert on public.announcements for each row execute function private.notify_announcement();

create function private.notify_event() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.notifications (user_id, kind, title, body, link)
    select p.id, 'event', 'New event: ' || new.title, new.venue || ' · ' || to_char(new.starts_at at time zone 'Asia/Karachi', 'Dy DD Mon, HH12:MI AM'), '/events?e=' || new.id
    from public.profiles p where p.id is distinct from new.created_by;
  elsif new.status = 'cancelled' and old.status <> 'cancelled' then
    insert into public.notifications (user_id, kind, title, body, link)
    select p.id, 'event', 'Cancelled: ' || new.title, 'This event will no longer take place.', '/events?e=' || new.id
    from public.profiles p where p.id is distinct from (select auth.uid());
  end if;
  return new;
end;
$$;
create trigger notify_event after insert or update of status on public.events for each row execute function private.notify_event();

alter publication supabase_realtime add table public.notifications;

-- ===== Admin RPCs =====
create function public.set_moderator(target_club uuid, target_user uuid, make_mod boolean)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if not private.is_admin() then
    raise exception 'Only admins can assign moderators';
  end if;
  insert into public.club_members (club_id, user_id, is_moderator)
  values (target_club, target_user, make_mod)
  on conflict (club_id, user_id) do update set is_moderator = excluded.is_moderator;
end;
$$;
revoke execute on function public.set_moderator(uuid, uuid, boolean) from public, anon;
grant execute on function public.set_moderator(uuid, uuid, boolean) to authenticated;

create function public.set_user_role(target_user uuid, new_role public.user_role, new_title text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then
    raise exception 'Only admins can change roles';
  end if;
  if target_user = (select auth.uid()) and new_role <> 'admin' then
    raise exception 'You cannot remove your own admin access';
  end if;
  if new_role = 'admin' and new_title not in ('HOD','Head CR','Head GR') then
    raise exception 'Admins must be HOD, Head CR or Head GR';
  end if;
  update public.profiles
  set role = new_role, admin_title = case when new_role = 'admin' then new_title else null end
  where id = target_user;
end;
$$;
revoke execute on function public.set_user_role(uuid, public.user_role, text) from public, anon;
grant execute on function public.set_user_role(uuid, public.user_role, text) to authenticated;

-- approval now carries icon + color
create or replace function public.review_club_request(request_id uuid, approve boolean)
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
    if exists (select 1 from public.clubs where lower(name) = lower(request.name)) then
      raise exception 'A club with this name already exists';
    end if;
    insert into public.clubs (slug, name, description, icon, color)
    values (
      trim(both '-' from regexp_replace(lower(request.name), '[^a-z0-9]+', '-', 'g')) || '-' || substr(request.id::text, 1, 4),
      request.name, request.description, request.icon, request.color
    ) returning id into new_club;
    insert into public.club_members (club_id, user_id) values (new_club, request.requested_by);
  end if;
  update public.club_requests
  set status = case when approve then 'approved' else 'rejected' end::public.request_status,
      reviewed_by = (select auth.uid()), reviewed_at = now()
  where id = request_id;
end;
$$;

-- seed event categories
update public.events set category = 'technical' where title ilike '%programming%' or title ilike '%exhibition%';
update public.events set category = 'academic' where title ilike '%study%';
update public.events set category = 'social' where title ilike '%welcome%';
