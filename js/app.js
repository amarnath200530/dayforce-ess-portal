// Guard: must be logged in
if (!sessionStorage.getItem('ess_role')) {
  location.replace('index.html');
}

const $ = function(s){ return document.querySelector(s); };

const TABS = [
  ['home', 'Home'],
  ['transactions', 'My Transactions'],
  ['reports', 'My Reports'],
  ['yearend', 'Year End']
];

$('#hello').textContent = 'Hello, ' + SITE.userName + '.';
$('#lastLogin').textContent = 'Last login at ' + SITE.lastLogin;

function logout() {
  sessionStorage.clear();
  location.replace('index.html');
}
$('#logout').onclick = logout;

// Session timer
setInterval(function() {
  const left = Math.max(0, Math.floor((Number(sessionStorage.getItem('ess_expiry')) - Date.now()) / 1000));
  const mm = $('#mm'), ss = $('#ss');
  if (mm) mm.textContent = String(Math.floor(left / 60)).padStart(2, '0');
  if (ss) ss.textContent = String(left % 60).padStart(2, '0');
  if (left === 0) logout();
}, 1000);

// Drawer menu
const MENU = [
  { label: 'Home', icon: '🏠', route: 'home' },
  { label: 'My Details', icon: '🪪', sub: ['Update PAN Aadhaar Link Status', 'Update Bank Info', 'Gratuity Declaration'] },
  { label: 'Retirals', icon: '🚶', sub: ['PF Statement'], routes: ['item/pf-statement'] },
  { label: 'My Transactions', icon: '💳', tab: 'transactions' },
  { label: 'My Reports', icon: '📄', tab: 'reports' },
  { label: 'Reports Download', icon: '⬇️', sub: [] },
  { label: 'Year End', icon: '📅', tab: 'yearend' },
  { label: 'Image Upload', icon: '⬆️', sub: [] }
];

function buildDrawer() {
  let h = '<div class="drawer-head"><button id="closeMenu">✕</button>' +
          '<div class="brand"><span class="b1">dayforce</span> <span class="b2">ESS</span></div></div>';
  MENU.forEach(function(m, i) {
    if (m.route) {
      h += '<a class="m-item home" href="#/' + m.route + '">' + m.icon + ' <span>' + m.label + '</span></a>';
      return;
    }
    let subs = '';
    if (m.tab) {
      Object.keys(SITE.items).forEach(function(k) {
        const v = SITE.items[k];
        if (v.tab === m.tab && !v.hidden) {
          subs += '<a href="#/item/' + k + '">' + v.title + '</a>';
        }
      });
    } else {
      (m.sub || []).forEach(function(s, j) {
        subs += '<a href="' + (m.routes ? '#/' + m.routes[j] : '#') + '">' + s + '</a>';
      });
    }
    h += '<div class="m-group"><div class="m-item" data-i="' + i + '">' + m.icon +
         ' <span>' + m.label + '</span><i>⌄</i></div>' +
         '<div class="m-sub" id="sub' + i + '">' + subs + '</div></div>';
  });
  const drawer = $('#drawer');
  drawer.innerHTML = h;
  drawer.querySelector('#closeMenu').onclick = function(){ toggleMenu(false); };
  drawer.querySelectorAll('.m-item[data-i]').forEach(function(el) {
    el.onclick = function() {
      const sub = document.getElementById('sub' + el.dataset.i);
      if (sub) sub.classList.toggle('open');
    };
  });
}

function toggleMenu(force) {
  const open = typeof force === 'boolean' ? force : !$('#drawer').classList.contains('open');
  $('#drawer').classList.toggle('open', open);
  $('#overlay').classList.toggle('open', open);
}
$('#openMenu').onclick = function(){ toggleMenu(); };
$('#overlay').onclick = function(){ toggleMenu(false); };
buildDrawer();

// Views
function quickLinks() {
  let s = '<aside class="card quick"><h2>Quick Links</h2>';
  SITE.quickLinks.forEach(function(k) {
    s += '<a href="#/item/' + k + '">🔗 ' + SITE.items[k].title + '</a>';
  });
  return s + '</aside>';
}

function cardGrid(tab) {
  let tiles = '';
  Object.keys(SITE.items).forEach(function(k) {
    const v = SITE.items[k];
    if (v.tab === tab && !v.hidden) {
      tiles += '<a class="tile" href="#/item/' + k + '">' +
        '<div class="tile-img">' + v.icon + '</div>' +
        '<div class="tile-title">' + v.title + '</div>' +
        '<div class="tile-view">View</div></a>';
    }
  });
  return '<div class="card panel"><div class="tiles">' + tiles + '</div></div>';
}

function renderTabs(active) {
  $('#tabs').innerHTML = TABS.map(function(t) {
    return '<a href="#/' + t[0] + '" class="' + (t[0] === active ? 'active' : '') + '">' + t[1] + '</a>';
  }).join('');
}

function homeView() {
  return '<div class="grid"><div class="card panel"><div class="announce"><h2>Announcement!</h2>' +
    SITE.announcement +
    '<a class="more" href="#">Read more...</a></div></div>' + quickLinks() + '</div>';
}

function prettyPeriod(name) {
  const m = name.match(/(\d{4})-(\d{2})/);
  if (m) {
    const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    return months[Number(m[2]) - 1] + ' ' + m[1];
  }
  return name.replace(/\.[^.]+$/, '');
}

async function payslipView() {
  return '<div class="card full"><div class="crumb"><a href="#/reports">My Reports</a> › <span>Payslip</span></div>' +
    '<div class="payperiod"><label>Pay Period</label><div class="row">' +
    '<div class="dropdown" id="dd"><div class="dd-sel"><span id="ddLabel">Loading...</span><i>▾</i></div><ul id="ddList"></ul></div>' +
    '<button class="btn-pill" id="gen">Generate Payslip</button></div></div>' +
    '<div id="payslipOut"></div>' +
    '<div class="note"><b>Note :</b><p>Payslips are available on the web only for the last 18 months or from the month of joining in the respective financial year. Therefore, please ensure to have your payslips either printed or saved at periodical intervals.</p>' +
    '<p>If your payroll has been processed by Dayforce in the current year or lesser than 18 months period, your payslips will be available from the first month of processing or your date of joining.</p></div></div>';
}

async function payslipEvents() {
  const files = await ghList('payslip');
  const dd = document.getElementById('dd');
  const list = document.getElementById('ddList');
  const label = document.getElementById('ddLabel');
  if (!dd || !list || !label) return;
  if (!files.length) { label.textContent = 'No payslips uploaded yet'; return; }
  list.innerHTML = files.map(function(f, i) { return '<li data-i="' + i + '">' + prettyPeriod(f.name) + '</li>'; }).join('');
  let idx = 0;
  label.textContent = prettyPeriod(files[0].name);
  dd.querySelector('.dd-sel').onclick = function(){ dd.classList.toggle('open'); };
  list.querySelectorAll('li').forEach(function(li) {
    li.onclick = function() {
      idx = Number(li.dataset.i);
      label.textContent = prettyPeriod(files[idx].name);
      dd.classList.remove('open');
    };
  });
  document.getElementById('gen').onclick = function() {
    const f = files[idx];
    document.getElementById('payslipOut').innerHTML =
      '<iframe src="' + f.download_url + '"></iframe>' +
      '<p><a class="link" href="' + f.download_url + '" target="_blank">Open ' + prettyPeriod(f.name) + ' payslip in a new tab</a></p>';
  };
}

async function itemView(key) {
  const it = SITE.items[key];
  if (!it) return '<div class="card full"><p>Page not found.</p></div>';
  const tabLabel = TABS.find(function(t){ return t[0] === it.tab; })[1];
  if (it.special === 'payslip') return payslipView();
  return '<div class="card full"><div class="crumb"><a href="#/' + it.tab + '">' + tabLabel + '</a> › <span>' + it.title + '</span></div>' +
    '<h2 class="ititle">' + it.title + '</h2><div id="fileList"><p class="muted">Loading files from GitHub...</p></div></div>';
}

async function itemEvents(key) {
  const it = SITE.items[key];
  if (!it || it.special === 'payslip') return;
  const el = document.getElementById('fileList');
  if (!el) return;
  let files = [];
  try { files = await ghList(key); } catch(e) { console.error(e); }
  el.innerHTML = files.length
    ? '<ul class="files">' + files.map(function(f) {
        return '<li>📎 <a href="' + f.download_url + '" target="_blank">' + f.name + '</a></li>';
      }).join('') + '</ul>'
    : '<p class="muted">No files yet in <code>' + key + '/</code>. Ask admin to upload from Admin Panel.</p>';
}

async function route() {
  const parts = location.hash.split('/');
  const page = parts[1] || 'home';
  const arg = parts[2];
  if (page === 'item') {
    const it = SITE.items[arg];
    renderTabs(it ? it.tab : 'home');
    document.getElementById('view').innerHTML = await itemView(arg);
    if (it && it.special === 'payslip') payslipEvents();
    else itemEvents(arg);
  } else {
    const p = TABS.some(function(t){ return t[0] === page; }) ? page : 'home';
    renderTabs(p);
    document.getElementById('view').innerHTML =
      p === 'home' ? homeView() : '<div class="grid">' + cardGrid(p) + quickLinks() + '</div>';
  }
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
