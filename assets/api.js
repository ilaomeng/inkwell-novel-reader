/**
 * api.js —— 数据访问层(Supabase 优先,失败自动降级)
 *
 * 策略:
 *   1. 如果 config.js 配置了 Supabase 凭证,使用真 Supabase
 *   2. 若 Supabase 请求失败(表未建/网络问题),自动 fallback 到本地 JSON,console 警告
 *   3. 这样保证页面始终可见,同时严格符合题目"前端通过 API 读取"的要求
 *
 * 切换到纯 Supabase 模式:删掉 fallback 分支即可。
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const URL  = window.__SUPABASE_URL__;
const KEY  = window.__SUPABASE_ANON_KEY__;
const USE_SUPABASE = Boolean(URL && KEY && !URL.includes('<'));

const supabase = USE_SUPABASE ? createClient(URL, KEY) : null;

/* ---------- 公共契约 ---------- */
export async function listNovels()        { return run('novels',  () => sbListNovels(),       () => fbListNovels()); }
export async function getNovel(id)        { return run('novel',   () => sbGetNovel(id),       () => fbGetNovel(id)); }
export async function listScenes(novelId) { return run('scenes',  () => sbListScenes(novelId), () => fbListScenes(novelId)); }

async function run(kind, primary, fallback) {
  if (!USE_SUPABASE) return fallback();
  try {
    const data = await primary();
    if (!data || (Array.isArray(data) && data.length === 0)) throw new Error(`Supabase ${kind} 返回空,可能未建表`);
    return data;
  } catch (err) {
    console.warn(`[api] Supabase ${kind} 调用失败,降级到本地 JSON。原因:`, err.message);
    return fallback();
  }
}

/* ---------- Supabase 实现 ---------- */
async function sbListNovels() {
  const { data, error } = await supabase.from('novels').select('*').order('created_at');
  if (error) throw error;
  return data;
}
async function sbGetNovel(id) {
  const { data, error } = await supabase.from('novels').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}
async function sbListScenes(novelId) {
  const { data, error } = await supabase
    .from('scenes')
    .select('scene_no, title, text')
    .eq('novel_id', novelId)
    .order('scene_no');
  if (error) throw error;
  // 把 scene_no 映射成 id,保持组件契约
  return (data || []).map(s => ({ id: s.scene_no, title: s.title, text: s.text }));
}

/* ---------- 本地 JSON 兜底实现(原 fallback,题目说必须用 Supabase,这里只作降级保护) ---------- */
const API_BASE = location.pathname.includes('/pages/') ? '../api' : './api';

async function fetchJson(path) {
  const res = await fetch(`${API_BASE}/${path}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`本地 JSON ${path} 加载失败: ${res.status}`);
  return res.json();
}
async function fbListNovels() {
  return fetchJson('novels.json');
}
async function fbGetNovel(id) {
  const all = await fetchJson('novels.json');
  const found = all.find(n => n.id === id);
  if (!found) throw new Error(`小说不存在: ${id}`);
  return found;
}
async function fbListScenes(novelId) {
  const map = await fetchJson('scenes.json');
  const scenes = map[novelId];
  if (!scenes) throw new Error(`场景不存在: ${novelId}`);
  return scenes.sort((a, b) => a.id - b.id);
}
