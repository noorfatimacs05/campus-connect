alter table public.profiles add column if not exists avatar_url text
  check (avatar_url is null or avatar_url ~* '^https?://');

create or replace view public.post_feed with (security_invoker = true) as
 SELECT p.id, p.club_id, p.author_id, p.title, p.body, p.link_url, p.attachment_path, p.attachment_name,
    p.is_pinned, p.is_locked, p.created_at, p.edited_at,
    pr.full_name AS author_name, pr.admin_title AS author_title, pr.role AS author_role,
    c.name AS club_name, c.slug AS club_slug, c.color AS club_color, c.icon AS club_icon,
    (COALESCE((SELECT sum(v.value) FROM post_votes v WHERE v.post_id = p.id), 0::bigint))::integer AS score,
    ((SELECT count(*) FROM comments cm WHERE cm.post_id = p.id))::integer AS comment_count,
    (EXISTS (SELECT 1 FROM club_members m WHERE m.club_id = p.club_id AND m.user_id = p.author_id AND m.is_moderator)) AS author_is_mod,
    pr.avatar_url AS author_avatar
   FROM posts p
     JOIN profiles pr ON pr.id = p.author_id
     JOIN clubs c ON c.id = p.club_id;