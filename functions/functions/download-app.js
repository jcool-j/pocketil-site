const FALLBACK = 'https://github.com/jcool-j/PocketIL/releases';

function go(url) {
  const res = new Response(null, { status: 302, headers: { Location: url } });
  res.headers.set('Cache-Control', 'public, max-age=300');
  return res;
}

export async function onRequestGet() {
  try {
    const r = await fetch('https://api.github.com/repos/jcool-j/PocketIL/releases/tags/app-latest', {
      headers: { 'User-Agent': 'pocketil-site', 'Accept': 'application/vnd.github+json' }
    });
    if (!r.ok) return go(FALLBACK);
    const rel = await r.json();
    const apk = (rel.assets || []).find(a => a.name === 'app-universal-release.apk');
    return go(apk ? apk.browser_download_url : FALLBACK);
  } catch (e) {
    return go(FALLBACK);
  }
}
