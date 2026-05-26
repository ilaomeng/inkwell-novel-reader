/**
 * api.js —— 数据访问层
 *
 * 设计意图：把数据源完全封装在这一层，未来切到真 Supabase 只需替换实现。
 * 当前 fallback 模式：读取仓库内静态 JSON 文件，模拟 REST 风格接口。
 *
 * 切换到真 Supabase 时，只要把下面 fetchJson 换成 supabase.from(...).select() 即可，
 * 上层 listNovels / getNovel / listScenes 的契约不变。
 */

const API_BASE = './api';

async function fetchJson(path) {
  const res = await fetch(`${API_BASE}/${path}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`API ${path} 加载失败: ${res.status}`);
  return res.json();
}

export async function listNovels() {
  return fetchJson('novels.json');
}

export async function getNovel(id) {
  const all = await listNovels();
  const found = all.find(n => n.id === id);
  if (!found) throw new Error(`小说不存在: ${id}`);
  return found;
}

export async function listScenes(novelId) {
  const map = await fetchJson('scenes.json');
  const scenes = map[novelId];
  if (!scenes) throw new Error(`场景不存在: ${novelId}`);
  return scenes.sort((a, b) => a.id - b.id);
}
