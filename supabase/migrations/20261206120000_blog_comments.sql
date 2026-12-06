-- Blog comments, one level of replies, and likes.
-- The browser talks to Supabase directly with the publishable key, so every rule that matters
-- lives here: row-level security decides who may read, post, edit, delete and like.

-- Profiles: public name + avatar, filled from the sign-in provider. No email is stored here.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 60),
  avatar_url text check (avatar_url is null or avatar_url ~ '^https://'),
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  avatar text := coalesce(meta ->> 'avatar_url', meta ->> 'picture');
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    left(
      coalesce(
        nullif(btrim(meta ->> 'full_name'), ''),
        nullif(btrim(meta ->> 'name'), ''),
        nullif(btrim(meta ->> 'user_name'), ''),
        nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
        'Reader'
      ),
      60
    ),
    case when avatar ~ '^https://' then avatar end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select p.is_admin from public.profiles p where p.id = auth.uid()), false);
$$;

-- Comments: keyed by the article `key`, so ES, EN and DE share one discussion.
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_key text not null check (post_key ~ '^[a-z0-9-]{1,80}$'),
  parent_id uuid references public.comments (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  locale text check (locale in ('en', 'de', 'es')),
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  deleted_at timestamptz,
  hidden boolean not null default false,
  constraint comments_body_length check (
    deleted_at is not null or char_length(btrim(body)) between 1 and 2000
  )
);

create index comments_post_idx on public.comments (post_key, created_at);
create index comments_user_idx on public.comments (user_id, created_at desc);
create index comments_parent_idx on public.comments (parent_id);

-- Server-owned fields, reply depth and a per-user rate limit, enforced on insert.
create or replace function public.comments_before_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  parent public.comments%rowtype;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;
  new.user_id := auth.uid();
  new.created_at := now();
  new.updated_at := null;
  new.deleted_at := null;
  new.hidden := false;
  new.body := btrim(new.body);

  if new.parent_id is not null then
    select * into parent from public.comments where id = new.parent_id;
    if not found or parent.post_key <> new.post_key or parent.deleted_at is not null or parent.hidden then
      raise exception 'invalid_parent' using errcode = '22023';
    end if;
    -- Replies are one level deep: a reply to a reply hangs off the top-level comment.
    if parent.parent_id is not null then
      new.parent_id := parent.parent_id;
    end if;
  end if;

  if (
    select count(*) from public.comments c
    where c.user_id = new.user_id and c.created_at > now() - interval '10 minutes'
  ) >= 5 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger comments_before_insert
  before insert on public.comments
  for each row execute function public.comments_before_insert();

create or replace function public.comments_before_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.body := btrim(new.body);
  if new.body is distinct from old.body then
    new.updated_at := now();
  end if;
  return new;
end;
$$;

create trigger comments_before_update
  before update on public.comments
  for each row execute function public.comments_before_update();

-- Likes: one per user per comment.
create table public.comment_likes (
  comment_id uuid not null references public.comments (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);

create index comment_likes_user_idx on public.comment_likes (user_id);

-- Row-level security.
alter table public.profiles enable row level security;
alter table public.comments enable row level security;
alter table public.comment_likes enable row level security;

create policy "profiles are public" on public.profiles
  for select to anon, authenticated using (true);

create policy "visible comments are public" on public.comments
  for select to anon, authenticated
  using (not hidden or user_id = auth.uid() or public.is_admin());

create policy "signed-in users post as themselves" on public.comments
  for insert to authenticated
  with check (user_id = auth.uid());

create policy "authors edit their own live comments" on public.comments
  for update to authenticated
  using (user_id = auth.uid() and deleted_at is null and not hidden)
  with check (user_id = auth.uid());

create policy "likes are public" on public.comment_likes
  for select to anon, authenticated using (true);

create policy "signed-in users like as themselves" on public.comment_likes
  for insert to authenticated
  with check (user_id = auth.uid());

create policy "users remove their own likes" on public.comment_likes
  for delete to authenticated
  using (user_id = auth.uid());

-- Column privileges: clients may only ever change a comment's body. Deleting and hiding go
-- through the functions below, which keep replies from other people intact.
revoke all on public.profiles, public.comments, public.comment_likes from anon, authenticated;
grant select on public.profiles, public.comments, public.comment_likes to anon, authenticated;
grant insert (post_key, parent_id, locale, body) on public.comments to authenticated;
grant update (body) on public.comments to authenticated;
grant insert (comment_id) on public.comment_likes to authenticated;
grant delete on public.comment_likes to authenticated;

-- Author or admin deletes a comment. With replies it becomes a "deleted" placeholder,
-- otherwise the row goes.
create or replace function public.delete_comment(comment_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.comments%rowtype;
begin
  select * into target from public.comments where id = comment_id;
  if not found then
    return;
  end if;
  if auth.uid() is null or (target.user_id <> auth.uid() and not public.is_admin()) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if exists (select 1 from public.comments r where r.parent_id = target.id) then
    update public.comments set body = '', deleted_at = now() where id = target.id;
    delete from public.comment_likes l where l.comment_id = target.id;
  else
    delete from public.comments where id = target.id;
  end if;
end;
$$;

-- Admin hides or restores a comment (moderation).
create or replace function public.set_comment_hidden(comment_id uuid, hide boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  update public.comments set hidden = hide where id = comment_id;
end;
$$;

-- One round trip for a thread: author, like count and whether the caller liked it.
-- Runs as the caller, so the RLS rules above still decide what is returned.
create or replace function public.get_comments(p_post_key text)
returns table (
  id uuid,
  parent_id uuid,
  user_id uuid,
  locale text,
  body text,
  created_at timestamptz,
  updated_at timestamptz,
  deleted boolean,
  hidden boolean,
  author_name text,
  author_avatar text,
  like_count bigint,
  liked boolean
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    c.id,
    c.parent_id,
    c.user_id,
    c.locale,
    case when c.deleted_at is null then c.body else '' end,
    c.created_at,
    c.updated_at,
    c.deleted_at is not null,
    c.hidden,
    case when c.deleted_at is null then p.display_name end,
    case when c.deleted_at is null then p.avatar_url end,
    (select count(*) from public.comment_likes l where l.comment_id = c.id),
    exists (select 1 from public.comment_likes l where l.comment_id = c.id and l.user_id = auth.uid())
  from public.comments c
  join public.profiles p on p.id = c.user_id
  where c.post_key = p_post_key
  order by c.created_at;
$$;

revoke all on function public.delete_comment(uuid), public.set_comment_hidden(uuid, boolean) from public, anon;
grant execute on function public.delete_comment(uuid), public.set_comment_hidden(uuid, boolean) to authenticated;
grant execute on function public.get_comments(text) to anon, authenticated;
revoke all on function public.handle_new_user(), public.comments_before_insert() from public, anon, authenticated;
