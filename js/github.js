```js
const ghHeaders = (json=false) => {
  const h = {};
  const t = localStorage.getItem('gh_token');
  if(t) h.Authorization = 'token ' + t;
  if(json) h['Content-Type'] = 'application/json';
  return h;
};
async function sha256(txt){
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
async function ghList(folder){
  const r = await fetch(`https://api.github.com/repos/${SITE.owner}/${SITE.repo}/contents/${folder}?ref=${SITE.branch}`, {headers: ghHeaders()});
  if(!r.ok) return [];
  const j = await r.json();
  return Array.isArray(j) ? j.filter(x=>x.type==='file' && x.name!=='.gitkeep').sort((a,b)=>b.name.localeCompare(a.name)) : [];
}
async function ghPut(path, base64, message){
  if(!localStorage.getItem('gh_token')) throw new Error('Save GitHub Token first in Admin Panel');
  const url = `https://api.github.com/repos/${SITE.owner}/${SITE.repo}/contents/${path}`;
  let sha = null;
  const g = await fetch(url + `?ref=${SITE.branch}`, {headers: ghHeaders()});
  if(g.ok) sha = (await g.json()).sha;
  const r = await fetch(url, {method:'PUT', headers: ghHeaders(true),
    body: JSON.stringify({message, content: base64, sha, branch: SITE.branch})});
  if(!r.ok) throw new Error((await r.json()).message || 'Upload failed. Keep file under 1MB or upload manually on GitHub.');
  return r.json();
}
async function ghDelete(path, message){
  const url = `https://api.github.com/repos/${SITE.owner}/${SITE.repo}/contents/${path}`;
  const g = await fetch(url + `?ref=${SITE.branch}`, {headers: ghHeaders()});
  if(!g.ok) return;
  const sha = (await g.json()).sha;
  const r = await fetch(url, {method:'DELETE', headers: ghHeaders(true),
    body: JSON.stringify({message, sha, branch: SITE.branch})});
  if(!r.ok) throw new Error('Delete failed');
}
async function getUsers(){
  try{
    const r = await fetch(`https://raw.githubusercontent.com/${SITE.owner}/${SITE.repo}/${SITE.branch}/users.json?t=${Date.now()}`);
    return r.ok ? await r.json() : [];
  }catch{ return []; }
}
async function saveUsers(users){
  const content = btoa(unescape(encodeURIComponent(JSON.stringify(users,null,2))));
  await ghPut('users.json', content, 'Update users');
}
```
