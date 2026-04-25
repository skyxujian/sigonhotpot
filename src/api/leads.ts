import { type CustomerLead, type District } from '@/lib/index';
import { toast } from 'sonner';

const DEFAULT_TAGS = [
  'saigonfood',
  'foodyhcm',
  'diadiemanuong',
  'hcmcfood',
  'reviewanngon',
  'hcmfood',
  'saigonhotpot',
  'lau',
  'hotpot',
  'foodsaigon',
];

export type FetchState =
  | 'ok'
  | 'token_missing'
  | 'auth_error'
  | 'rate_limited'
  | 'service_error'
  | 'no_data'
  | 'unexpected_error';

export interface FetchResult {
  leads: CustomerLead[] | null;
  state: FetchState;
  message?: string;
}

function normalizeTag(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '')
    .replace(/^#/, '')
    .toLowerCase();
}

function extractQueryTokens(query: string): string[] {
  if (!query.trim()) return [];
  const raw = query
    .split(/[,\s/|]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const normalized = raw.map(normalizeTag).filter(Boolean);
  return [...new Set(normalized)];
}

function buildHashtags(query: string): string[] {
  const tokens = extractQueryTokens(query);
  const tags = [...tokens, ...DEFAULT_TAGS];
  return [...new Set(tags)];
}

function buildTagBatches(tags: string[], batchSize = 5): string[][] {
  const out: string[][] = [];
  for (let i = 0; i < tags.length; i += batchSize) {
    out.push(tags.slice(i, i + batchSize));
  }
  return out.filter((b) => b.length > 0);
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function describeHttpError(status: number): string {
  if (status === 401 || status === 403) return 'Apify 鉴权失败：请检查 Token 是否有效并重启 dev 服务';
  if (status === 429) return 'Apify 请求过于频繁（429），请稍后重试';
  if (status >= 500) return `Apify 服务异常（${status}）`;
  return `请求失败（HTTP ${status}）`;
}

async function runActor(hashtags: string[], token: string): Promise<any[]> {
  const runResponse = await fetch(
    `/apify-api/v2/acts/apify~instagram-hashtag-scraper/runs?token=${encodeURIComponent(token)}&waitForFinish=120`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        hashtags,
        resultsLimit: 40,
        searchMode: 'recent',
      }),
    }
  );

  if (!runResponse.ok) {
    throw new Error(describeHttpError(runResponse.status));
  }

  const runData = await runResponse.json();
  if (!runData?.data?.defaultDatasetId) {
    console.error('Apify run error:', runData);
    throw new Error(runData?.error?.message || '任务启动失败或未返回数据集');
  }

  const datasetId = runData.data.defaultDatasetId;
  return fetchDatasetItems(datasetId, token);
}

function parseDatasetItems(items: any[]): { posts: any[]; datasetError?: string } {
  if (!Array.isArray(items) || items.length === 0) {
    return { posts: [] };
  }

  const errorRows = items.filter(
    (row) => row && typeof row === 'object' && typeof row.error === 'string'
  );
  const posts = items.filter(
    (row) => row && typeof row === 'object' && !('error' in row)
  );

  const datasetError =
    errorRows.length > 0
      ? `${errorRows[0].error}${errorRows[0].errorDescription ? `: ${errorRows[0].errorDescription}` : ''}`
      : undefined;

  return { posts, datasetError };
}

/** 同步等跑完后再拉取；数据集偶尔滞后，短轮询几次 */
async function fetchDatasetItems(datasetId: string, token: string): Promise<any[]> {
  for (let attempt = 0; attempt < 6; attempt++) {
    const itemsResponse = await fetch(`/apify-api/v2/datasets/${datasetId}/items?token=${token}`);
    if (!itemsResponse.ok) {
      throw new Error(describeHttpError(itemsResponse.status));
    }
    const raw = await itemsResponse.json();
    const items = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : [];
    if (items.length > 0) return items;
    await sleep(1500);
  }
  return [];
}

/**
 * @returns null 表示未发起请求（如未配置 Token）；[] 表示已请求但无结果
 */
export const fetchRealLeads = async (
  query: string,
  district: string
): Promise<FetchResult> => {
  const token = import.meta.env.VITE_APIFY_TOKEN?.trim();

  if (!token || token.includes('您的')) {
    const message = '请在 .env 中设置 VITE_APIFY_TOKEN 并重启 npm run dev';
    toast.error('Token 未配置', { description: message });
    return { leads: null, state: 'token_missing', message };
  }

  try {
    const hashtags = buildHashtags(query || 'saigonfood');
    const batches = buildTagBatches(hashtags, 5);

    let activeTags = batches[0] ?? DEFAULT_TAGS.slice(0, 5);
    let items: any[] = [];

    for (let i = 0; i < batches.length; i++) {
      activeTags = batches[i];
      if (i > 0) {
        toast.info('放宽关键词约束，尝试扩展标签批次', {
          description: activeTags.join(', '),
        });
      }
      items = await runActor(activeTags, token);
      const { posts } = parseDatasetItems(items);
      if (posts.length > 0) break;
    }

    const { posts, datasetError } = parseDatasetItems(items);

    if (posts.length === 0) {
      toast.warning('本次未抓到帖子', {
        description: datasetError
          ? `${datasetError}。已用标签：${activeTags.join(', ')}`
          : `已用标签：${activeTags.join(', ')}。可换热门词如 saigonfood、hotpot、hcmfood 再试`,
      });
      return {
        leads: [],
        state: 'no_data',
        message: datasetError
          ? `${datasetError}（标签：${activeTags.join(', ')}）`
          : `已尝试标签：${activeTags.join(', ')}`,
      };
    }

    const mapped: CustomerLead[] = posts
      .map((item: any) => {
        const username =
          item.ownerUsername ||
          item.username ||
          item.owner?.username ||
          item.ownerFullName ||
          item.shortCode;
        if (!username) return null;
        const caption = item.caption || item.text || '';
        const phoneMatch = caption.match(/(0|\+84)(3|5|7|8|9)[0-9]{8}/);
        const ts = item.timestamp ?? item.taken_at_timestamp ?? Date.now();
        const postTime = typeof ts === 'number' ? new Date(ts * (ts < 1e12 ? 1000 : 1)).toISOString() : String(ts);
        const profileSlug =
          item.ownerUsername ||
          item.username ||
          item.owner?.username ||
          '';

        return {
          id: String(item.id || item.shortCode || `${username}-${Math.random()}`),
          name: username,
          platform: 'Instagram' as const,
          platformHandle: profileSlug ? `@${profileSlug}` : `@${String(username).replace(/\s+/g, '').toLowerCase()}`,
          district: (district === 'all' ? '胡志明市' : district) as District,
          intentLevel: 'hot' as const,
          intentScore: 90,
          keywords: activeTags.slice(0, 3),
          postContent: caption || '（无配文）',
          postTime,
          phone: phoneMatch ? phoneMatch[0].replace(/^\+84/, '0') : null,
          profileUrl: profileSlug
            ? `https://www.instagram.com/${profileSlug}/`
            : item.url || 'https://www.instagram.com/',
          avatar: item.displayUrl || item.thumbnailUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}`,
          isBookmarked: false,
          isContacted: false,
        };
      })
      .filter(Boolean) as CustomerLead[];

    if (mapped.length === 0) {
      return {
        leads: [],
        state: 'no_data',
        message: `返回数据缺少用户名字段（标签：${activeTags.join(', ')}）`,
      };
    }

    return { leads: mapped, state: 'ok' };
  } catch (error) {
    console.error('抓取失败:', error);
    const rawMessage =
      error instanceof Error ? error.message : '请打开 F12 → Network 查看 /apify-api 响应';
    const normalized = rawMessage.toLowerCase();
    let state: FetchState = 'unexpected_error';
    if (normalized.includes('鉴权') || normalized.includes('401') || normalized.includes('403')) {
      state = 'auth_error';
    } else if (normalized.includes('429')) {
      state = 'rate_limited';
    } else if (normalized.includes('服务异常') || normalized.includes('http 5')) {
      state = 'service_error';
    }
    toast.error('抓取异常', { description: rawMessage });
    return { leads: [], state, message: rawMessage };
  }
};
