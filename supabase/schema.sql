-- =============================================================
-- Inkwell · Supabase Schema
-- 在 Supabase 控制台 SQL Editor 中执行此文件,即可建表 + 灌入数据
-- 之后把 assets/api.js 切换到 Supabase 模式(见 README.md)
-- =============================================================

create table if not exists novels (
  id text primary key,
  title text not null,
  author text not null,
  intro text not null,
  tagline text,
  tags text[] default '{}',
  cover_gradient text,
  cover_accent text,
  scene_count int default 0,
  minutes int default 0,
  created_at timestamptz default now()
);

create table if not exists scenes (
  id bigserial primary key,
  novel_id text references novels(id) on delete cascade,
  scene_no int not null,
  title text not null,
  text text not null,
  created_at timestamptz default now(),
  unique (novel_id, scene_no)
);

-- 公开读策略(只读 API)
alter table novels enable row level security;
alter table scenes enable row level security;

drop policy if exists "public_read_novels" on novels;
create policy "public_read_novels" on novels for select using (true);

drop policy if exists "public_read_scenes" on scenes;
create policy "public_read_scenes" on scenes for select using (true);

-- 示例数据
insert into novels (id, title, author, intro, tagline, tags, cover_gradient, cover_accent, scene_count, minutes)
values (
  'midnight-library',
  '午夜图书馆',
  '匿名',
  '在一座只在午夜出现的图书馆里,你只能翻开一本书。你选择了那本最不起眼的旧笔记本——里面写满了你遗忘的记忆,而最后一页,是空白的。',
  '只在午夜出现,只读一次的书。',
  array['悬疑','治愈','互动叙事'],
  'linear-gradient(135deg, #1a1033 0%, #2d1b4e 40%, #4a2c6d 100%)',
  '#e9c46a',
  5,
  6
) on conflict (id) do nothing;

insert into scenes (novel_id, scene_no, title, text) values
('midnight-library', 1, '午夜',   '你推开那扇不应该存在的门。' || E'\n\n' || '图书馆的穹顶高得看不到尽头,书架像森林一样向四面八方延伸。空气中飘着旧纸和檀香的味道。' || E'\n\n' || '一位白发老人坐在前台,抬头看了你一眼:' || E'\n\n' || '  你来了。每个人一生只能来一次。'),
('midnight-library', 2, '三本书', '老人指向三个方向。' || E'\n\n' || '左边,一本发着微光的金色封面的书。右边,一本封面全黑、没有书名的书。中间,一本看起来很普通的旧笔记本。' || E'\n\n' || '你可以打开三本书中的一本——但只能读一本。' || E'\n\n' || '你走向了中间那本旧笔记本。'),
('midnight-library', 3, '记忆',   '你翻开旧笔记本,第一页写着你的名字。' || E'\n\n' || '后面的每一页都是一段你遗忘的记忆——七岁时丢失的那个下午,十五岁没说出口的那句话,去年在雨中错过的那个人。' || E'\n\n' || '最后一页是空白的,旁边放着一支笔。'),
('midnight-library', 4, '落笔',   '你拿起笔,在最后一页写下了一行字。' || E'\n\n' || '你写的不是愿望,而是一个约定——和那个雨中错过的人,在同一个路口,再见一面。' || E'\n\n' || '合上笔记本的瞬间,图书馆开始消融。书架变成了街道,穹顶变成了天空。'),
('midnight-library', 5, '重逢',   '你站在一个路口。天开始下雨了。' || E'\n\n' || '远处,有一个撑伞的人正在向你走来。' || E'\n\n' || '你知道,这一次你不会错过。')
on conflict (novel_id, scene_no) do nothing;
