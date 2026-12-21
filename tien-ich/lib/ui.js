// Vẽ các phần câu hỏi, dùng chung cho form khách khai và bảng của nhân viên.
(() => {
  const h = DS.h = (tag, props, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v);
    }
    e.append(...kids.flat().filter(x => x != null && x !== false)); return e;
  };
  const TOP = ['VTNM', 'USA'];
  const ALIAS = { VTNM: 'Việt Nam', USA: 'Mỹ', CBDA: 'Campuchia', THAI: 'Thái Lan', JPN: 'Nhật Bản', KOR: 'Hàn Quốc', CHIN: 'Trung Quốc', TWAN: 'Đài Loan', HNK: 'Hồng Kông', ASTL: 'Úc', FRAN: 'Pháp', GER: 'Đức', GRBR: 'Anh', ITLY: 'Ý', IND: 'Ấn Độ', RUS: 'Nga', LAOS: 'Lào', SPN: 'Tây Ban Nha', NETH: 'Hà Lan', SWTZ: 'Thụy Sĩ', TRKY: 'Thổ Nhĩ Kỳ' };
  let countryOpts;
  const options = f => {
    if (f.t === 'country') return countryOpts ||= [...TOP.map(c => [c, { VTNM: 'VIETNAM', USA: 'USA' }[c]]), ...DS.COUNTRIES.filter(c => !TOP.includes(c[0])).map(([c, n]) => [c, ALIAS[c] ? `${n} (${ALIAS[c]})` : n])];
    return f.t === 'state' ? DS.STATES : f.opts;
  };
  // Bấm Enter / "Tiếp" trên bàn phím điện thoại thì sang ô kế tiếp thay vì không làm gì
  const nextOnEnter = e => {
    if (e.key !== 'Enter' || e.isComposing) return;
    const all = [...document.querySelectorAll('main input:not([type=radio]):not([type=checkbox]):not([type=file]),main select,main textarea')].filter(x => x.offsetParent);
    const n = all[all.indexOf(e.target) + 1]; if (n) { e.preventDefault(); n.focus(); }
  };
  // ctx: { d, staff, issues, save(structural) }
  DS.renderSection = (root, sec, ctx) => {
    const focus = document.activeElement?.id, d = ctx.d;
    const bad = {}; (ctx.issues || []).forEach(x => { const p = [x.k, x.sub ? x.i : undefined, x.sub].filter(y => y != null).join('_'); (bad[p] = bad[p] || []).push(x); });
    const again = () => { ctx.save(true); };
    const control = (f, o, id) => {
      const put = v => { if (v === '' || v == null) delete o[f.k]; else o[f.k] = v; };
      const err = bad[id]?.length ? 'true' : null, base = { id, 'aria-invalid': err, 'aria-describedby': err ? id + '_e' : null };
      if (f.t === 'yn') return h('div', { class: 'yn', role: 'radiogroup', 'aria-labelledby': id + '_l' }, [['Y', 'Có'], ['N', 'Không']].map(([v, t]) => h('label', { class: 'pill' }, h('input', { type: 'radio', name: id, id: id + v, checked: o[f.k] === v, onchange: () => { put(v); again(); } }), h('span', {}, t))));
      if (f.t === 'chk') return h('label', { class: 'chk' }, h('input', { type: 'checkbox', id, checked: !!o[f.k], onchange: e => { put(e.target.checked || ''); again(); } }), f.vi);
      if (options(f)) return h('select', { ...base, onchange: e => { put(e.target.value); again(); } }, h('option', { value: '' }, '– Chọn –'), options(f).map(([v, t]) => h('option', { value: v, selected: o[f.k] === v }, t)));
      if (f.t === 'date') {
        const p = DS.dateParts(o[f.k]); const upd = () => { const g = x => document.getElementById(id + x).value.trim(); put(DS.makeDate(g('y').replace(/\D/g, ''), g('m'), g('d'))); ctx.save(false); };
        const nums = (n, t) => [h('option', { value: '' }, t), ...Array.from({ length: n }, (_, i) => { const v = String(i + 1).padStart(2, '0'); return h('option', { value: v }, t === 'Tháng' ? 'Tháng ' + (i + 1) : String(i + 1)); })];
        const ds = h('select', { id: id + 'd', 'aria-label': f.vi + ' – ngày', onchange: upd }, nums(31, 'Ngày')), ms = h('select', { id: id + 'm', 'aria-label': f.vi + ' – tháng', onchange: upd }, nums(12, 'Tháng'));
        ds.value = p.d; ms.value = p.m;
        return h('div', { class: 'date' }, ds, ms, h('input', { id: id + 'y', inputMode: 'numeric', pattern: '[0-9]*', enterKeyHint: 'next', onkeydown: nextOnEnter, maxLength: 4, placeholder: 'Năm', 'aria-label': f.vi + ' – năm', value: p.y, oninput: upd }));
      }
      const on = { value: o[f.k] ?? '', oninput: e => { put(e.target.value); ctx.save(false); } };
      if (f.t === 'area') return h('textarea', { ...base, rows: 3, ...on });
      const type = { phone: 'tel', email: 'email' }[f.t] || 'text';
      // Bàn phím điện thoại: viết hoa sẵn cho họ tên, không tự sửa chữ, nút "Tiếp" để sang ô sau
      const caps = { name: 'characters', native: 'characters', email: 'none', raw: 'characters' }[f.t] || 'sentences';
      return h('input', { ...base, type, inputMode: f.t === 'num' ? 'numeric' : null, pattern: f.t === 'num' ? '[0-9]*' : null, autocomplete: 'off', autocapitalize: caps, autocorrect: 'off', spellcheck: false, enterKeyHint: 'next', onkeydown: nextOnEnter, ...on });
    };
    const field = (f, o, id) => {
      if (!DS.visible(f, d, o)) return null;
      if (f.t === 'list') return list(f, id);
      const direct = !['yn', 'date', 'chk'].includes(f.t), es = bad[id] || [];
      const en = ctx.staff && (f.t === 'area' || f.tr) && o[f.k] && (DS.hasViet(o[f.k]) || o[f.k + '_en']);
      return h('div', { class: 'field t-' + f.t, id: id + '_box' },
        f.t !== 'chk' && h(direct ? 'label' : 'div', { class: 'lab', htmlFor: direct ? id : null, id: id + '_l' }, f.vi, !DS.required(f, d) && !/nếu|bỏ trống/i.test(f.vi + (f.hint || '')) && h('span', { class: 'opt' }, ' (không bắt buộc)')),
        ctx.staff && f.t !== 'chk' && h('div', { class: 'en' }, f.en),
        f.hint && h('div', { class: 'hint' }, f.hint),
        control(f, o, id),
        en && h('div', { class: 'trans' }, h('label', { htmlFor: id + '_en' }, 'Bản tiếng Anh để điền lên CEAC'), h('textarea', { id: id + '_en', rows: 3, value: o[f.k + '_en'] || '', oninput: e => { o[f.k + '_en'] = e.target.value; ctx.save(false); } })),
        es.length ? h('div', { class: 'msgs', id: id + '_e' }, es.map(x => h('div', { class: x.lvl }, ((s, p) => s.startsWith(p) ? s[p.length].toUpperCase() + s.slice(p.length + 1) : s)(x.msg, `${x.sub ? `${DS.FIELD[x.k].vi} #${x.i + 1}: ` : ''}${f.vi.replace(/\?$/, '')}: `)))) : null);
    };
    const list = (f, id) => {
      const rows = d[f.k] = d[f.k] || []; if (!rows.length && DS.required(f, d)) rows.push({});
      return h('fieldset', { class: 'list', id: id + '_box' }, h('legend', {}, f.vi), ctx.staff && h('div', { class: 'en' }, f.en), f.hint && h('div', { class: 'hint' }, f.hint),
        rows.map((r, i) => h('div', { class: 'row' + (f.row.length > 1 ? ' big' : '') }, f.row.map(g => field(g, r, `${id}_${i}_${g.k}`)),
          h('button', { type: 'button', class: 'link del', 'aria-label': `Xóa ${f.vi} số ${i + 1}`, onclick: () => { rows.splice(i, 1); again(); } }, 'Xóa'))),
        h('button', { type: 'button', class: 'ghost', onclick: () => { rows.push({}); again(); const g = f.row[0]; document.getElementById(`${id}_${rows.length - 1}_${g.k}`)?.focus(); } }, '+ Thêm dòng'),
        (bad[id] || []).filter(x => !rows.length || !x.msg.endsWith('chưa có dòng nào')).map(x => h('div', { class: 'msgs' }, h('div', { class: x.lvl }, x.msg))));
    };
    root.replaceChildren(h('h2', { tabIndex: -1 }, sec.vi), sec.note ? h('p', { class: 'note' }, sec.note) : '', ...sec.f.map(f => field(f, d, f.k)).filter(Boolean));
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  };
  DS.fileName = d => `${DS.FORM?.file || 'DS160'}_${[d.surname, d.given].filter(Boolean).map(x => DS.ascii(x).replace(/[^A-Za-z0-9]+/g, '_')).join('_') || 'chua_ten'}.xlsx`;
  DS.download = (blob, name) => { const a = h('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); };
  // Đọc file do form xuất ra hoặc file mẫu cũ
  DS.openFile = async file => { const s = await DS.readXlsx(await file.arrayBuffer()), d = DS.profileFromSheets(s); if (d) return { d, notes: [] }; if (DS.FORM && DS.FORM.id !== 'ds160') throw new Error('File này không phải file thông tin của form này.'); return DS.importOldTemplate(s); };
})();
