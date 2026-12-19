(async () => {
  const h = DS.h, $ = id => document.getElementById(id), api = globalThis.DS_TEST_API || chrome;
  const load = await api.storage.local.get(['profiles', 'cur']);
  let all = load.profiles || {}, cur = all[load.cur] ? load.cur : Object.keys(all)[0] || '', tab = 'fill', sec = 'personal', page = null, busy = false, result = null;
  const P = () => all[cur];
  const name = p => DS.ascii([p.d.surname, p.d.given].filter(Boolean).join(' ')).toUpperCase() || 'CHƯA CÓ TÊN';
  const save = () => api.storage.local.set({ profiles: all, cur }).catch(e => say('Không lưu được hồ sơ: ' + e.message, 1));
  const say = (t, bad) => { $('msg').textContent = t || ''; $('msg').className = bad ? 'err' : ''; };
  const openIssues = () => [...(P().notes || []).map((n, i) => ({ ...n, note: i })), ...DS.check(P().d, true)];

  // --- Kết nối với tab CEAC ---
  const ceacTab = async () => { const [t] = await api.tabs.query({ active: true, currentWindow: true }); return t?.url?.startsWith('https://ceac.state.gov/') ? t.id : null; };
  const runner = tabId => async (func, args) => { const [r] = await api.scripting.executeScript({ target: { tabId }, world: 'MAIN', func, args: JSON.parse(JSON.stringify(args)) }); return r.result; };
  async function look() {
    if (busy) return; const id = await ceacTab(); let next = null;
    if (id) { try { next = { id, ...(await DS.detect(runner(id))) }; } catch { next = { id, page: '' }; } }
    if (busy) return;
    if (next?.page !== page?.page || next?.id !== page?.id) result = null;
    page = next; if (tab === 'fill') draw();
  }
  async function fill() {
    const pid = page.page, p = P(); busy = true; result = null; say('Đang điền...'); draw();
    try { result = await DS.fillPage(runner(page.id), pid, p.d, (n, c) => say(`Đang điền, đã ghi ${c} ô...`)); say(''); } catch (e) { say(e.message, 1); }
    busy = false; draw();
  }

  // --- Các tab ---
  const group = (title, cls, items) => items.length ? h('div', { class: 'res ' + cls }, h('b', {}, title), h('ul', {}, items.map(x => h('li', {}, x)))) : null;
  function viewFill(m) {
    if (!page) return m.append(h('p', {}, 'Mở ceac.state.gov/genniv ở tab đang xem. Bạn tự chọn nơi nộp, nhập CAPTCHA và lưu lại Application ID; sau đó bảng này nhận ra từng trang.'));
    const pg = DS.PAGES.find(x => x.id === page.page);
    if (!pg) return m.append(h('p', {}, 'Trang CEAC này không có phần tự điền (ảnh, xem lại, ký nộp, câu hỏi bảo mật...). Hãy làm bằng tay.'));
    const steps = DS.steps(pg.id, P().d), bad = openIssues().filter(x => x.lvl === 'err' || x.note != null).length;
    const rows = new Map(); steps.filter(s => !['extra', 'add'].includes(s.op) && !s.opt && !s.quiet).forEach(s => { const v = s.op === 'blank' ? null : s.op === 'chk' ? 'Tích ô này' : s.op === 'radio' ? (s.v === 'Y' ? 'Yes' : 'No') : s.alt || s.vi || s.v; (rows.get(s.l) || rows.set(s.l, []).get(s.l)).push(v); });
    m.append(h('h2', {}, pg.name));
    if (bad) m.append(h('div', { class: 'res warn' }, `Hồ sơ còn ${bad} điểm chưa xử lý. `, h('button', { class: 'link', type: 'button', onclick: () => go('check') }, 'Xem')));
    if (pg.id.startsWith('sec')) m.append(h('p', {}, 'Đây là lời khai có giá trị pháp lý. Chỉ điền khi khách đã tự trả lời từng câu.'));
    m.append(h('button', { class: 'go', type: 'button', disabled: busy, onclick: fill }, busy ? 'Đang điền...' : `Điền trang này cho ${name(P())}`));
    if (result) m.append(...[h('div', { class: 'res ok' }, `Đã ghi ${result.set.length} ô. Đối chiếu lại với hộ chiếu rồi tự bấm Next trên CEAC.`), group('Không điền được, cần làm bằng tay', 'err', result.err), group('Hồ sơ chưa có câu trả lời', 'warn', result.blank), group('Không tìm thấy ô trên trang', 'warn', result.miss), group('Đã tích “Does Not Apply / Do Not Know”', 'warn', result.na)].filter(Boolean));
    m.append(h('h3', {}, 'Sẽ điền'), h('dl', {}, [...rows].map(([l, v]) => h('div', {}, h('dt', {}, l), v.every(x => x == null) ? h('dd', { class: 'no' }, 'chưa có') : h('dd', {}, v.filter(Boolean).join(' '))))));
  }
  function viewCheck(m) {
    const a = openIssues(), item = x => h('li', {}, h('span', {}, x.msg), h('span', { class: 'acts' }, h('button', { class: 'link', type: 'button', onclick: () => edit(x) }, 'Sửa'), x.note != null && h('button', { class: 'link', type: 'button', onclick: () => { P().notes.splice(x.note, 1); save(); draw(); } }, 'Đã xác nhận')));
    const part = (t, L) => { if (L.length) m.append(h('h3', {}, `${t} (${L.length})`), h('ul', { class: 'iss' }, L.map(item))); };
    m.append(h('h2', {}, name(P())));
    part('Cần xác nhận khi nhập từ Excel', a.filter(x => x.note != null)); part('Thiếu hoặc sai', a.filter(x => x.note == null && x.lvl === 'err')); part('Nên xem lại', a.filter(x => x.note == null && x.lvl === 'warn'));
    if (!a.length) m.append(h('div', { class: 'res ok' }, 'Không còn điểm nào cần xử lý.'));
  }
  function edit(x) {
    sec = x.sec || 'personal'; go('data');
    const b = $([x.k, x.sub ? x.i : null, x.sub].filter(y => y != null).join('_') + '_box'); b?.scrollIntoView({ block: 'center' }); b?.querySelector('input,select,textarea')?.focus({ preventScroll: true });
  }
  function viewData(m) {
    const body = h('div'), p = P();
    m.append(h('select', { id: 'sec', 'aria-label': 'Phần', onchange: e => { sec = e.target.value; draw(); } }, DS.SECTIONS.map(s => h('option', { value: s.id, selected: s.id === sec }, s.vi))), body);
    const ctx = { d: p.d, staff: true, save: st => { p.updated = Date.now(); save(); if (st) paint(); who(); } };
    const paint = () => { ctx.issues = DS.check(p.d, true); DS.renderSection(body, DS.SECTIONS.find(s => s.id === sec), ctx); }; paint();
    m.append(h('div', { class: 'more' }, h('button', { class: 'ghost', type: 'button', onclick: () => DS.download(DS.profileToXlsx(p.d), DS.fileName(p.d)) }, 'Xuất Excel'),
      h('button', { class: 'link danger', type: 'button', onclick: () => { if (!confirm(`Xóa hồ sơ ${name(p)} khỏi máy này? Không thể khôi phục.`)) return; delete all[cur]; cur = Object.keys(all)[0] || ''; save(); who(); draw(); } }, 'Xóa hồ sơ')));
  }
  function who() { const L = Object.values(all).sort((a, b) => b.updated - a.updated); $('who').replaceChildren(...(L.length ? L.map(p => h('option', { value: p.id, selected: p.id === cur }, name(p))) : [h('option', { value: '' }, 'Chưa có hồ sơ')])); $('who').disabled = busy || !L.length; }
  function draw() {
    who(); ['fill', 'check', 'data'].forEach(t => { $('t-' + t).setAttribute('aria-selected', t === tab); $('t-' + t).disabled = busy; }); $('add').disabled = busy;
    const m = $('main'); m.replaceChildren();
    if (!P()) return m.append(h('p', {}, 'Bấm “Nhập file” để mở file khách gửi về (từ form khai) hoặc file Excel mẫu cũ. Dữ liệu chỉ lưu trong trình duyệt này.'));
    ({ fill: viewFill, check: viewCheck, data: viewData })[tab](m);
  }
  function go(t) { tab = t; say(''); draw(); scrollTo(0, 0); if (t === 'fill') look(); }

  ['fill', 'check', 'data'].forEach(t => { $('t-' + t).onclick = () => go(t); });
  $('who').onchange = e => { cur = e.target.value; result = null; say(''); save(); draw(); };
  $('add').onclick = () => $('file').click();
  $('file').onchange = async e => {
    const files = [...e.target.files]; e.target.value = ''; const bad = [];
    for (const f of files) { try { const { d, notes } = await DS.openFile(f); const id = crypto.randomUUID(); all[id] = { id, d, notes, updated: Date.now() }; cur = id; } catch (x) { bad.push(`${f.name}: ${x.message}`); } }
    result = null; save(); go('check'); if (bad.length) say(bad.join('\n'), 1);
  };
  api.tabs.onActivated.addListener(look); api.tabs.onUpdated.addListener((id, c) => { if (c.status === 'complete') look(); });
  draw(); look();
})();
