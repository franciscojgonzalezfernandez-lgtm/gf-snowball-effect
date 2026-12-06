-- RLS checks for blog comments. Runs inside one transaction and rolls back, so it is safe
-- against the live database:  npm run db -- test
begin;

insert into auth.users (id, email, raw_user_meta_data, aud, role)
values
  ('00000000-0000-4000-8000-00000000000a', 'ana@example.com', '{"full_name":"Ana Test"}', 'authenticated', 'authenticated'),
  ('00000000-0000-4000-8000-00000000000b', 'ben@example.com', '{"name":"Ben Test","picture":"https://example.com/b.png"}', 'authenticated', 'authenticated');

do $$ begin
  assert (select display_name from public.profiles where id = '00000000-0000-4000-8000-00000000000a') = 'Ana Test', 'profile from full_name';
  assert (select avatar_url from public.profiles where id = '00000000-0000-4000-8000-00000000000b') = 'https://example.com/b.png', 'avatar from picture';
end $$;

-- Anonymous readers cannot post.
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
do $$ begin
  begin
    insert into public.comments (post_key, body) values ('rls-test', 'anon');
    raise exception 'anon insert should fail';
  exception when insufficient_privilege then null;
  end;
end $$;

-- Ana posts; user_id is forced to her even if she claims to be Ben.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-00000000000a","role":"authenticated"}', true);
insert into public.comments (post_key, body, locale) values ('rls-test', '  First!  ', 'es');
do $$ begin
  assert (select user_id from public.comments where post_key = 'rls-test') = '00000000-0000-4000-8000-00000000000a', 'owner forced';
  assert (select body from public.comments where post_key = 'rls-test') = 'First!', 'body trimmed';
end $$;

-- Ben replies and likes; cannot edit or delete Ana's comment.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-00000000000b","role":"authenticated"}', true);
insert into public.comments (post_key, body, parent_id)
  select 'rls-test', 'Reply', id from public.comments where post_key = 'rls-test' and parent_id is null;
insert into public.comment_likes (comment_id)
  select id from public.comments where post_key = 'rls-test' and parent_id is null;
do $$ begin
  begin
    perform public.delete_comment((select id from public.comments where post_key = 'rls-test' and parent_id is null));
    raise exception 'delete of others should fail';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.comments set hidden = true where user_id = auth.uid();
    raise exception 'comments should not be updatable';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.comment_likes (comment_id, user_id)
      select id, '00000000-0000-4000-8000-00000000000a' from public.comments where post_key = 'rls-test' and parent_id is null;
    raise exception 'liking as someone else should fail';
  exception when insufficient_privilege then null;
  end;
end $$;

-- A reply to a reply is flattened to the top-level comment.
insert into public.comments (post_key, body, parent_id)
  select 'rls-test', 'Nested', id from public.comments where body = 'Reply';
do $$ begin
  assert (select count(*) from public.comments where post_key = 'rls-test' and parent_id is not null) = 2, 'two replies';
  assert (select count(distinct parent_id) from public.comments where post_key = 'rls-test' and parent_id is not null) = 1, 'flattened';
end $$;

-- Rate limit: Ben has 2 comments; 3 more pass, the 6th in 10 minutes fails.
insert into public.comments (post_key, body) values ('rls-test', '3'), ('rls-test', '4'), ('rls-test', '5');
do $$ begin
  begin
    insert into public.comments (post_key, body) values ('rls-test', '6');
    raise exception 'rate limit should trigger';
  exception when raise_exception then
    if sqlerrm <> 'rate_limited' then raise; end if;
  end;
end $$;

-- Nobody can edit, not even their own comment.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-00000000000a","role":"authenticated"}', true);
do $$ begin
  begin
    update public.comments set body = 'Edited' where user_id = auth.uid();
    raise exception 'editing own comment should fail';
  exception when insufficient_privilege then null;
  end;
end $$;

-- Ana deletes her comment: it has replies, so it becomes a placeholder.
select public.delete_comment((select id from public.comments where body = 'First!'));
do $$ begin
  assert (select count(*) from public.comments where post_key = 'rls-test') = 6, 'replies kept';
  assert (select deleted from public.get_comments('rls-test') where parent_id is null and author_name is null limit 1), 'placeholder';
  assert (select count(*) from public.comment_likes) = 0 or not exists (
    select 1 from public.comment_likes l join public.comments c on c.id = l.comment_id where c.deleted_at is not null
  ), 'likes of deleted comment removed';
end $$;

-- An admin (Ana, promoted) deletes Ben's comment without replies: it is removed.
reset role;
update public.profiles set is_admin = true where id = '00000000-0000-4000-8000-00000000000a';
set local role authenticated;
select public.delete_comment((select id from public.comments where body = '5'));
do $$ begin
  assert not exists (select 1 from public.comments where body = '5'), 'admin deletes others';
end $$;
reset role;
update public.profiles set is_admin = false where id = '00000000-0000-4000-8000-00000000000a';
set local role authenticated;

-- Thread read as anon: like counts and author names.
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
do $$ begin
  assert (select count(*) from public.get_comments('rls-test')) = 5, 'anon reads thread';
  assert not exists (select 1 from public.get_comments('rls-test') where liked), 'anon liked nothing';
end $$;

reset role;
select 'comments RLS tests passed' as result;
rollback;
