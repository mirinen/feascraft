import { execFileSync } from 'node:child_process';
import { appendFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const api = 'https://open.tiktokapis.com/v2/';
const env = process.env;

async function request(url, options = {}) {
  const response = await fetch(url, { ...options, redirect: 'error', signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error('Request failed');
  return response;
}

export async function exchange(fields) {
  const body = new URLSearchParams({
    client_key: env.TIKTOK_CLIENT_KEY, client_secret: env.TIKTOK_CLIENT_SECRET, ...fields
  });
  const result = await (await request(api + 'oauth/token/', { method: 'POST', body })).json();
  if (!result.access_token || !result.refresh_token) throw new Error('Authorisation failed');
  return result;
}

export function storeToken(token) {
  execFileSync('gh', ['secret', 'set', 'TIKTOK_REFRESH_TOKEN', '--repo', env.GITHUB_REPOSITORY], {
    input: token, stdio: ['pipe', 'ignore', 'ignore'], timeout: 30000
  });
}

export async function newest(token) {
  const response = await request(api + 'video/list/?fields=id,title,video_description,cover_image_url', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ max_count: 1 })
  });
  const result = await response.json();
  if (result.error?.code !== 'ok' || !Array.isArray(result.data?.videos)) throw new Error('Video list unavailable');
  const video = result.data.videos[0];
  if (!video) return {};
  if (typeof video.id !== 'string' || !/^\d+$/.test(video.id)) throw new Error('Invalid video');
  const caption = (video.title || video.video_description || '').split(/[\n#]/)[0].trim();
  const chars = Array.from(caption);
  const title = chars.length > 65 ? chars.slice(0, 62).join('').trimEnd() + '…' : caption;
  return { id: video.id, title, cover: video.cover_image_url };
}

async function coverImage(id, cover) {
  const url = new URL(cover);
  if (url.protocol !== 'https:' || !/\.(tiktokcdn(-us|-eu)?|tiktok|tiktokv|byteoversea)\.com$/i.test(url.hostname)) return;
  const response = await request(url);
  const bytes = Buffer.from(await response.arrayBuffer());
  const ext = bytes[0] === 255 && bytes[1] === 216 ? 'jpg'
    : bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP' ? 'webp'
    : bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a' ? 'png' : null;
  if (!ext || bytes.length > 5000000) return;
  const image = '/images/recipes/tiktok-' + id + '.' + ext;
  writeFileSync('public' + image, bytes);
  return image;
}

export async function sync(save = storeToken) {
  if (!env.TIKTOK_CLIENT_KEY || !env.TIKTOK_CLIENT_SECRET || !env.TIKTOK_REFRESH_TOKEN || !env.GH_TOKEN)
    throw new Error('Missing secrets');
  const tokens = await exchange({ grant_type: 'refresh_token', refresh_token: env.TIKTOK_REFRESH_TOKEN });
  if (tokens.refresh_token !== env.TIKTOK_REFRESH_TOKEN) save(tokens.refresh_token);
  const { id, title, cover } = await newest(tokens.access_token);
  const image = cover && await coverImage(id, cover).catch(() => undefined);
  const snapshot = JSON.stringify({ id, title, image });
  if (env.GITHUB_EVENT_NAME === 'schedule') {
    const live = await request('https://feastcraftwithmiri.com/tiktok.json').then(r => r.text()).catch(() => '');
    if (live === snapshot) return;
  }
  writeFileSync('src/data/tiktok.json', snapshot);
  writeFileSync('public/tiktok.json', snapshot);
  appendFileSync(env.GITHUB_OUTPUT, 'publish=true\n');
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { await sync(); }
  catch {
    // Never print API responses, credentials or signed image URLs.
    console.warn('::warning::TikTok sync failed. Check authorisation and the secret writer.');
    if (env.GITHUB_EVENT_NAME === 'schedule') process.exitCode = 1;
  }
}
