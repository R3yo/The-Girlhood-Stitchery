-- =========================================================
--  少女织物社 · 情绪收集罐 — Supabase 设置
--  用法：Supabase 后台 → SQL Editor → New query → 粘贴全部 → Run
--  ⚠ 先把下面两处 YOUR_EMAIL@example.com 换成你自己的登录邮箱！
-- =========================================================

create extension if not exists pgcrypto;

create table if not exists public.notes (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  code        text not null unique,
  nickname    text check (char_length(nickname) <= 20),
  moods       text[] not null default '{}' check (cardinality(moods) <= 6),
  wish        text not null default 'any' check (wish in ('any','pink','blue','yellow')),
  content     text not null check (char_length(content) between 1 and 1000),
  reply       text check (char_length(reply) <= 2000),
  replier     text check (replier in ('pink','blue','yellow')),
  replied_at  timestamptz,
  is_public   boolean not null default false
);

-- 打开行级安全：默认谁都不能直接读写这张表
alter table public.notes enable row level security;

-- 只有你（社长）登录后能看全部、回信、删除
drop policy if exists "owner can do everything" on public.notes;
create policy "owner can do everything" on public.notes
  for all to authenticated
  using      ((auth.jwt() ->> 'email') = 'YOUR_EMAIL@example.com')
  with check ((auth.jwt() ->> 'email') = 'YOUR_EMAIL@example.com');

-- ---------- 给访客用的几个小窗口（只能做这几件事） ----------

-- 1) 投递便签，返回取件码
create or replace function public.submit_note(
  p_nickname text, p_content text, p_moods text[], p_wish text
) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_code  text;
  v_alpha text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  i int;
begin
  if p_content is null or char_length(btrim(p_content)) = 0 then
    raise exception 'empty note';
  end if;
  -- 防刷：整个罐子每分钟最多收 20 张
  if (select count(*) from notes where created_at > now() - interval '1 minute') >= 20 then
    raise exception 'too busy';
  end if;
  if p_moods is not null and not (p_moods <@ array['难过','焦虑','烦躁','迷茫','孤单','开心']) then
    p_moods := '{}';
  end if;
  loop
    v_code := '';
    for i in 1..10 loop
      v_code := v_code || substr(v_alpha, 1 + (get_byte(gen_random_bytes(1), 0) % 31), 1);
    end loop;
    exit when not exists (select 1 from notes where code = v_code);
  end loop;

  insert into notes (code, nickname, content, moods, wish)
  values (
    v_code,
    nullif(left(btrim(coalesce(p_nickname, '')), 20), ''),
    left(btrim(p_content), 1000),
    coalesce(p_moods, '{}'),
    case when p_wish in ('pink','blue','yellow') then p_wish else 'any' end
  );
  return v_code;
end $$;

-- 2) 用取件码查自己的回信（看不到别人的）
create or replace function public.get_reply(p_code text)
returns table (nickname text, content text, moods text[], created_at timestamptz,
               reply text, replier text, replied_at timestamptz)
language sql security definer set search_path = public as $$
  select n.nickname, n.content, n.moods, n.created_at, n.reply, n.replier, n.replied_at
  from notes n
  where n.code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'))
  limit 1;
$$;

-- 3) 回信墙：只有你勾了「公开」的
create or replace function public.public_wall()
returns table (nickname text, content text, moods text[], created_at timestamptz,
               reply text, replier text, replied_at timestamptz)
language sql security definer set search_path = public as $$
  select n.nickname, n.content, n.moods, n.created_at, n.reply, n.replier, n.replied_at
  from notes n
  where n.is_public and n.reply is not null
  order by n.replied_at desc
  limit 100;
$$;

-- 4) 罐子里有多少团毛线
create or replace function public.jar_count()
returns integer
language sql security definer set search_path = public as $$
  select count(*)::int from notes;
$$;

grant execute on function public.submit_note(text, text, text[], text) to anon, authenticated;
grant execute on function public.get_reply(text)  to anon, authenticated;
grant execute on function public.public_wall()    to anon, authenticated;
grant execute on function public.jar_count()      to anon, authenticated;
