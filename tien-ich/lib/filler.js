// Điền một trang CEAC. Ba hàm inPage* chạy bên trong trang nên phải tự chứa, không dùng biến bên ngoài.
// CEAC tải lại trang (postback) sau nhiều lựa chọn, vì vậy mỗi lượt chỉ làm tới lần postback kế tiếp
// rồi chạy lại từ đầu; ô nào đã đúng thì bỏ qua.
(() => {
  DS.inPageDetect = probes => {
    const P = 'ctl00_SiteContentPlaceHolder_';
    const hit = probes.find(([, p]) => document.getElementById(P + (p[0] === '!' ? p.slice(1) : 'FormView1_' + p)));
    return { page: hit ? hit[0] : '', title: document.title };
  };
  DS.inPageReady = () => {
    let m = null; try { m = window.Sys?.WebForms?.PageRequestManager?.getInstance?.(); } catch { /* trang không dùng UpdatePanel */ }
    return { old: !!window.__ds160, done: document.readyState === 'complete', ajax: !!m, busy: !!m && m.get_isInAsyncPostBack() };
  };
  DS.inPageFill = steps => {
    const P = 'ctl00_SiteContentPlaceHolder_', $ = id => document.getElementById(P + (id[0] === '!' ? id.slice(1) : 'FormView1_' + id));
    const R = { set: [], miss: [], err: [], na: [], post: null, ok: 0 };
    const posts = (el, a) => (el.getAttribute(a) || '').includes('__doPostBack');
    const fire = (el, t) => el.dispatchEvent(new Event(t, { bubbles: true }));
    const same = (a, b) => a.replace(/\r\n/g, '\n').trim() === b.replace(/\r\n/g, '\n').trim();
    for (const s of steps) {
      if (s.op === 'blank') continue;
      if (s.op === 'extra') { if ($(s.id)) R.err.push(`${s.l}: trang có nhiều hơn ${s.n} dòng, hãy tự xóa dòng thừa`); continue; }
      if (s.op === 'add') {
        if ($(s.probe)) continue;
        const b = $(s.id); if (!b) { R.miss.push(s.l + ' (nút Add Another)'); continue; }
        window.__ds160 = 1; R.post = s.id; b.click(); return R;
      }
      const el = $(s.op === 'radio' ? `${s.id}_${s.v === 'Y' ? 0 : 1}` : s.id);
      if (!el) { if (!s.quiet && !(s.opt && !s.v)) R.miss.push(s.l); continue; }
      if (s.op === 'radio' || s.op === 'chk') {
        if (s.op === 'chk' && s.v) R.na.push(s.l);
        const want = s.op === 'radio' ? true : s.v;
        if (el.checked === want) { R.ok++; continue; }
        if (el.disabled) { R.err.push(`${s.l}: ô đang bị khóa`); continue; }
        const p = posts(el, 'onclick'); if (p) window.__ds160 = 1;
        el.click(); if (!s.quiet) R.set.push(s.l);
        if (p) { R.post = s.id; return R; }
        continue;
      }
      if (s.op === 'sel') {
        const U = x => x.trim().toUpperCase(), want = U(s.v), alt = U(s.alt || '');
        const all = [...el.options], o = all.find(x => U(x.value) === want) || all.find(x => U(x.text) === want) || (alt && all.find(x => U(x.text) === alt));
        if (!o) { R.err.push(`${s.l}: danh sách trên trang không có “${s.alt || s.v}”`); continue; }
        if (el.selectedIndex === o.index) { R.ok++; continue; }
        if (el.disabled) { R.err.push(`${s.l}: ô đang bị khóa`); continue; }
        const p = posts(el, 'onchange'); if (p) window.__ds160 = 1;
        el.selectedIndex = o.index; fire(el, 'change'); R.set.push(s.l);
        if (p) { R.post = s.id; return R; }
        continue;
      }
      if (same(el.value, s.v)) { R.ok++; continue; }
      if (el.disabled || el.readOnly) { R.err.push(`${s.l}: ô đang bị khóa`); continue; }
      if (el.maxLength > 0 && s.v.length > el.maxLength) { R.err.push(`${s.l}: dài ${s.v.length}, ô chỉ nhận ${el.maxLength} ký tự`); continue; }
      const p = posts(el, 'onchange'); if (p) window.__ds160 = 1;
      el.value = s.v; fire(el, 'input'); fire(el, 'change'); fire(el, 'blur'); if (s.v || !s.opt) R.set.push(s.l);
      if (p) { R.post = s.id; return R; }
    }
    return R;
  };

  // run(fn, args) chạy hàm trong trang; trả kết quả hoặc ném lỗi nếu trang đang chuyển.
  DS.detect = run => run(DS.inPageDetect, [DS.PAGES.map(p => [p.id, p.probe])]);
  const nap = ms => new Promise(r => setTimeout(r, ms));
  async function settle(run) {
    const t0 = Date.now();
    while (Date.now() - t0 < 45000) {
      await nap(250);
      let s; try { s = await run(DS.inPageReady, []); } catch { continue; }
      if (!s?.done) continue;
      if (!s.old || (s.ajax && !s.busy && Date.now() - t0 > 1200)) return;
    }
    throw new Error('Trang CEAC không phản hồi sau 45 giây. Kiểm tra mạng hoặc phiên làm việc đã hết hạn');
  }
  DS.fillPage = async (run, pageId, d, onPass) => {
    const steps = DS.steps(pageId, d), set = new Set(), tries = {};
    const blank = steps.filter(s => s.op === 'blank' && !s.opt).map(s => s.l);
    for (let i = 1; i <= 120; i++) {
      const now = await DS.detect(run);
      if (now.page !== pageId) throw new Error('Trang đã đổi trong lúc điền. Có thể phiên CEAC đã hết hạn');
      const r = await run(DS.inPageFill, [steps]);
      r.set.forEach(x => set.add(x)); onPass?.(i, set.size);
      if (!r.post) return { set: [...set], miss: [...new Set(r.miss)], err: r.err, na: r.na, blank };
      tries[r.post] = (tries[r.post] || 0) + 1;
      if (tries[r.post] > 3) throw new Error(`CEAC không giữ giá trị vừa chọn (${r.post}). Hãy điền ô này bằng tay`);
      await settle(run);
    }
    throw new Error('Trang tải lại quá nhiều lần, đã dừng');
  };
})();
