// Run locally once with Node 24 and an authenticated GitHub CLI.
import { createHash, randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { exchange, storeToken } from './tiktok.mjs';

const env = process.env;
env.GITHUB_REPOSITORY = 'mirinen/feascraft';
if (!env.TIKTOK_CLIENT_KEY || !env.TIKTOK_CLIENT_SECRET) throw new Error('Missing local TikTok credentials');
const redirect_uri = 'http://127.0.0.1:49173/callback';
const state = randomBytes(32).toString('hex');
const code_verifier = randomBytes(48).toString('hex');
const query = new URLSearchParams({
  client_key: env.TIKTOK_CLIENT_KEY, redirect_uri, state, scope: 'video.list',
  response_type: 'code', code_challenge_method: 'S256',
  code_challenge: createHash('sha256').update(code_verifier).digest('hex')
});

let used = false;
const server = createServer(async (req, res) => {
  const url = new URL(req.url, redirect_uri);
  const code = url.searchParams.get('code');
  if (used || url.pathname !== '/callback' || url.searchParams.get('state') !== state || !code) {
    res.writeHead(400).end('Authorisation cancelled or invalid.');
    return;
  }
  used = true;
  try {
    const tokens = await exchange({grant_type:'authorization_code', redirect_uri, code, code_verifier});
    for (const key of ['TIKTOK_CLIENT_KEY', 'TIKTOK_CLIENT_SECRET']) {
      execFileSync('gh', ['secret','set',key,'--repo',env.GITHUB_REPOSITORY], {input:env[key],stdio:['pipe','ignore','ignore']});
    }
    storeToken(tokens.refresh_token);
    res.end('Connected. You can close this tab and enable the sync on GitHub.');
  } catch {
    process.exitCode = 1;
    res.writeHead(500).end('Check your TikTok app settings and GitHub CLI permissions, then try again.');
  } finally { server.close(); }
});
server.listen(49173, '127.0.0.1', () => console.log('Open this link as @feastcraftwithmiri:\nhttps://www.tiktok.com/v2/auth/authorize/?' + query));
setTimeout(() => server.close(), 300000).unref();
