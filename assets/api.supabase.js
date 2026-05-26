/**
 * api.supabase.js —— Supabase 真实数据源实现
 *
 * 用法:在 HTML 里把 `from './assets/api.js'` 改成 `from './assets/api.supabase.js'`,
 *      并在下方填入 SUPABASE_URL 和 SUPABASE_ANON_KEY。
 *      或者更优雅地:把 api.js 重命名,把这个文件改名为 api.js。
 *
 * 配合 supabase/schema.sql 在 Supabase 控制台执行后即可使用。
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = window.__SUPABASE_URL__ || '<在此填入 Supabase Project URL>';
const SUPABASE_ANON_KEY = window.__SUPABASE_ANON_KEY__ || '<在此填入 anon public key>';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export async function listNovels() {
  const { data, error } = await supabase.from('novels').select('*').order('created_at');
  if (error) throw error;
  return data;
}

export async function getNovel(id) {
  const { data, error } = await supabase.from('novels').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

export async function listScenes(novelId) {
  const { data, error } = await supabase
    .from('scenes')
    .select('id:scene_no, title, text')
    .eq('novel_id', novelId)
    .order('scene_no');
  if (error) throw error;
  return data;
}
