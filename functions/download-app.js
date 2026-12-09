const REPO = 'jcool-j/PocketIL';
const FALLBACK = `https://github.com/${REPO}/releases`;
const FILES = { arm64: 'app-arm64-v8a-release.apk', arm32: 'app-armeabi-v7a-release.apk', universal: 'app-universal-release.apk' };

function go(url) {
  const res = new Response(null, { status: 302, headers: { Location: url } });
  res.headers.set('Cache-Control', 'public, max-age=300');
  return res;
}

export async function onRequestGet({ request }) {
  const abi = new URL(request.url).searchParams.get('abi');
  const want = FILES[abi] || FILES.universal;
  const direct = `https://github.com/${REPO}/releases/download/app-latest/${want}`;
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}/releases/tags/app-latest`, {
      headers: { 'User-Agent': 'pocketil-site', 'Accept': 'application/vnd.github+json' }
    });
    if (r.ok) {
      const rel = await r.json();
      const apk = (rel.assets || []).find(a => a.name === want);
      if (apk) return go(apk.browser_download_url);
    }
  } catch (e) {}
  return go(direct);
}
