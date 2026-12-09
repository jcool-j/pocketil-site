const REPO = 'jcool-j/PocketIL';
const FALLBACK = `https://github.com/${REPO}/releases`;
const ZIP_NAME = /data_pack.*\.zip$/;

function go(url) {
  const res = new Response(null, { status: 302, headers: { Location: url } });
  res.headers.set('Cache-Control', 'public, max-age=300');
  return res;
}

async function viaApi() {
  const r = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=20`, {
    headers: { 'User-Agent': 'pocketil-site', 'Accept': 'application/vnd.github+json' }
  });
  if (!r.ok) return null;
  const rels = await r.json();
  const data = Array.isArray(rels) ? rels.find(x => /^data-/.test(x.tag_name)) : null;
  const zip = data && (data.assets || []).find(a => ZIP_NAME.test(a.name));
  return zip ? zip.browser_download_url : null;
}

async function viaAtom() {
  const r = await fetch(`https://github.com/${REPO}/releases.atom`, { headers: { 'User-Agent': 'pocketil-site' } });
  if (!r.ok) return null;
  const xml = await r.text();
  const m = xml.match(/\/releases\/tag\/(data-[^<"]+)/);
  return m ? `https://github.com/${REPO}/releases/download/${m[1]}/israel_data_pack.zip` : null;
}

export async function onRequestGet() {
  try { const u = await viaApi(); if (u) return go(u); } catch (e) {}
  try { const u = await viaAtom(); if (u) return go(u); } catch (e) {}
  return go(FALLBACK);
}
