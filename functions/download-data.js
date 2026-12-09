const FALLBACK = 'https://github.com/jcool-j/PocketIL/releases';

function go(url) {
  const res = new Response(null, { status: 302, headers: { Location: url } });
  res.headers.set('Cache-Control', 'public, max-age=300');
  return res;
}

export async function onRequestGet() {
  try {
    const r = await fetch('https://api.github.com/repos/jcool-j/PocketIL/releases?per_page=20', {
      headers: { 'User-Agent': 'pocketil-site', 'Accept': 'application/vnd.github+json' }
    });
    if (!r.ok) return go(FALLBACK);
    const rels = await r.json();
    const data = rels.find(x => /^data-/.test(x.tag_name));
    if (!data) return go(FALLBACK);
    const zip = (data.assets || []).find(a => /data_pack.*\.zip$/.test(a.name));
    return go(zip ? zip.browser_download_url : FALLBACK);
  } catch (e) {
    return go(FALLBACK);
  }
}
