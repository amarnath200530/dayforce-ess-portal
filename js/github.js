// GitHub API Helper
function getGhHeaders(isJson = false) {
  const headers = {
    'Accept': 'application/vnd.github.v3+json'
  };
  const token = localStorage.getItem('gh_token');
  if (token) {
    // Both 'token' and 'Bearer' work; Bearer is standard
    headers['Authorization'] = `Bearer ${token.trim()}`;
  }
  if (isJson) {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
}

// SHA-256 Hash for passwords
async function sha256(text) {
  const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buffer)).map(b => b.toString(16).padStart(2, '0')).join('');
}

// List files in a repository folder
async function ghList(folder) {
  try {
    const url = `https://api.github.com/repos/${SITE.owner}/${SITE.repo}/contents/${folder}?ref=${SITE.branch}&t=${Date.now()}`;
    const res = await fetch(url, { headers: getGhHeaders() });
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    return data
      .filter(f => f.type === 'file' && f.name !== '.gitkeep')
      .sort((a, b) => b.name.localeCompare(a.name));
  } catch (err) {
    console.error("ghList error:", err);
    return [];
  }
}

// Upload or Update a file on GitHub
async function ghPut(filePath, base64Content, commitMessage) {
  const token = localStorage.getItem('gh_token');
  if (!token) {
    throw new Error('GitHub Token is missing. Please save it in Step 1 first.');
  }

  const url = `https://api.github.com/repos/${SITE.owner}/${SITE.repo}/contents/${filePath}`;

  // 1. Check if the file already exists to obtain its SHA
  let fileSha = null;
  try {
    const checkRes = await fetch(url + `?ref=${SITE.branch}&t=${Date.now()}`, {
      headers: getGhHeaders()
    });
    if (checkRes.ok) {
      const existing = await checkRes.json();
      fileSha = existing.sha;
    }
  } catch (e) {
    console.warn("File check exception:", e);
  }

  // 2. Build upload payload
  const payload = {
    message: commitMessage,
    content: base64Content,
    branch: SITE.branch
  };
  if (fileSha) {
    payload.sha = fileSha;
  }

  // 3. Send PUT request
  const res = await fetch(url, {
    method: 'PUT',
    headers: getGhHeaders(true),
    body: JSON.stringify(payload)
  });

  const responseData = await res.json();
  if (!res.ok) {
    throw new Error(responseData.message || `GitHub error (${res.status})`);
  }
  return responseData;
}

// Delete a file from GitHub
async function ghDelete(filePath, commitMessage) {
  const url = `https://api.github.com/repos/${SITE.owner}/${SITE.repo}/contents/${filePath}`;
  const checkRes = await fetch(url + `?ref=${SITE.branch}&t=${Date.now()}`, {
    headers: getGhHeaders()
  });
  if (!checkRes.ok) return;

  const existing = await checkRes.json();
  const res = await fetch(url, {
    method: 'DELETE',
    headers: getGhHeaders(true),
    body: JSON.stringify({
      message: commitMessage,
      sha: existing.sha,
      branch: SITE.branch
    })
  });

  if (!res.ok) {
    const errData = await res.json();
    throw new Error(errData.message || 'Delete failed');
  }
}

// Get user accounts directly via GitHub API (no cache delays)
async function getUsers() {
  try {
    const url = `https://api.github.com/repos/${SITE.owner}/${SITE.repo}/contents/users.json?ref=${SITE.branch}&t=${Date.now()}`;
    const res = await fetch(url, { headers: getGhHeaders() });
    if (!res.ok) return [];

    const fileData = await res.json();
    if (fileData.content) {
      // Decode base64 UTF-8
      const rawString = atob(fileData.content.replace(/\s/g, ''));
      return JSON.parse(decodeURIComponent(escape(rawString)));
    }
    return [];
  } catch (e) {
    console.warn("Could not parse users.json:", e);
    return [];
  }
}

// Save users array to users.json on GitHub
async function saveUsers(usersArray) {
  const jsonString = JSON.stringify(usersArray, null, 2);
  const base64Data = btoa(unescape(encodeURIComponent(jsonString)));
  await ghPut('users.json', base64Data, 'Update users.json via Admin Panel');
}
