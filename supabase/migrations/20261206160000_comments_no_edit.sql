-- Comments can no longer be edited: authors may only delete their own, admins may delete any.
drop policy if exists "authors edit their own live comments" on public.comments;
revoke update on public.comments from authenticated, anon;
drop trigger if exists comments_before_update on public.comments;
drop function if exists public.comments_before_update();
