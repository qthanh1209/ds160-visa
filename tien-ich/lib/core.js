// Chuẩn hóa giá trị và kiểm tra lỗi.
(() => {
  const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  DS.ascii = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[–—]/g, '-');
  DS.fold = s => DS.ascii(s).toLowerCase().replace(/\s+/g, ' ').trim();
  DS.hasViet = s => /[^\x00-\x7f]/.test(String(s ?? '').replace(/[“”‘’–—•]/g, ''));
  const up = s => DS.ascii(s).toUpperCase().replace(/\s+/g, ' ').trim();

  // Ngày lưu dạng 'YYYY-MM-DD'; phần chưa biết để trống, ví dụ '1951--'.
  DS.dateParts = v => { const [y = '', m = '', d = ''] = String(v || '').split('-'); return { y, m, d }; };
  DS.makeDate = (y, m, d) => (y || m || d) ? [y || '', m ? String(m).padStart(2, '0') : '', d ? String(d).padStart(2, '0') : ''].join('-') : '';
  DS.toDate = v => {
    const { y, m, d } = DS.dateParts(v); if (!/^\d{4}$/.test(y) || !m || !d) return null;
    const t = new Date(+y, +m - 1, +d); return t.getMonth() === +m - 1 && t.getDate() === +d ? t : null;
  };
  DS.ceacDate = v => { const { y, m, d } = DS.dateParts(v); return { y, m: m ? MON[+m - 1] : '', d }; };
  DS.showDate = v => { const { y, m, d } = DS.dateParts(v); return v ? [d || '??', m || '??', y || '????'].join('/') : ''; };

  DS.handle = s => {
    let t = String(s ?? '').trim();
    const m = t.match(/(?:https?:\/\/)?(?:[\w-]+\.)*(?:facebook|fb|instagram|youtube|twitter|x|linkedin|tiktok|threads|pinterest|reddit)\.(?:com|net)\/(.+)$/i);
    if (m) {
      const id = m[1].match(/profile\.php\?(?:.*&)?id=(\d+)/i);
      t = id ? id[1] : m[1].replace(/[?#].*$/, '').replace(/\/+$/, '').replace(/^(in|channel|c|user)\//i, '');
    }
    return t.replace(/^@/, '');
  };
  const LANG = { 'tieng viet': 'VIETNAMESE', 'viet': 'VIETNAMESE', 'viet nam': 'VIETNAMESE', 'tieng anh': 'ENGLISH', 'anh': 'ENGLISH', 'tieng trung': 'CHINESE', 'tieng hoa': 'CHINESE', 'trung': 'CHINESE', 'tieng pho thong': 'MANDARIN', 'tieng quan thoai': 'MANDARIN', 'pho thong': 'MANDARIN', 'tieng quang dong': 'CANTONESE', 'quang dong': 'CANTONESE', 'tieng phap': 'FRENCH', 'phap': 'FRENCH', 'tieng nhat': 'JAPANESE', 'nhat': 'JAPANESE', 'tieng han': 'KOREAN', 'han': 'KOREAN', 'tieng duc': 'GERMAN', 'tieng nga': 'RUSSIAN', 'tieng thai': 'THAI', 'tieng khmer': 'KHMER', 'tieng trieu chau': 'TEOCHEW', 'tieng tieu': 'TEOCHEW', 'tieng tay ban nha': 'SPANISH' };
  DS.lang = s => LANG[DS.fold(s)] || up(s);

  // Giá trị sẽ ghi vào CEAC. Trả '' nếu chưa có hoặc chưa dùng được (ví dụ chưa dịch).
  DS.val = (o, f) => {
    const v = o[f.k]; if (v == null || v === '') return '';
    switch (f.t) {
      case 'name': return up(v).replace(/[^A-Z\-' ]/g, ' ').replace(/\s+/g, ' ').trim();
      case 'text': case 'addr': case 'area': {
        if (f.t === 'area' || f.tr) {
          const en = String(o[f.k + '_en'] || '').trim();
          if (!en && DS.hasViet(v)) return '';
          return DS.ascii(en || v).trim()[f.t === 'area' ? 'toString' : 'toUpperCase']();
        }
        return up(v);
      }
      case 'native': return String(v).normalize('NFC').toUpperCase().trim();
      case 'phone': return String(v).replace(/\D/g, '');
      case 'num': return String(v).replace(/\D/g, '');
      case 'email': return String(v).trim();
      case 'raw': return up(v);
      case 'handle': return DS.handle(v);
      case 'lang': return DS.lang(v);
      default: return v;
    }
  };
  // Tách địa chỉ thành 2 dòng, mỗi dòng tối đa 40 ký tự, ưu tiên ngắt ở dấu phẩy.
  DS.splitAddr = s => {
    if (s.length <= 40) return [s, ''];
    const head = s.slice(0, 41); let i = head.lastIndexOf(', ');
    const rest = n => s.slice(n).replace(/^[, ]+/, '');
    if (i < 0 || rest(i).length > 40) i = head.lastIndexOf(' ');
    if (i <= 0) i = 40;
    return [s.slice(0, i).replace(/[, ]+$/, ''), rest(i)];
  };
  DS.visible = (f, d, row) => !f.show || !!f.show(d, row);
  DS.required = (f, d) => typeof f.req === 'function' ? f.req(d) : !!f.req;
  DS.optText = (f, v) => (f.opts || (f.t === 'country' ? DS.COUNTRIES : f.t === 'state' ? DS.STATES : [])).find(x => x[0] === v)?.[1] || '';

  const addMonths = (t, n) => new Date(t.getFullYear(), t.getMonth() + n, t.getDate());
  // Trả danh sách { lvl: 'err' | 'warn', k, i, sub, sec, msg }
  DS.check = (d, staff) => {
    const out = []; const now = new Date(); now.setHours(0, 0, 0, 0);
    const add = (lvl, f, msg, i, sub) => out.push({ lvl, k: f.k, sec: f.sec, msg, i, sub });
    const one = (f, o, top, i) => {
      if (!DS.visible(f, d, o)) return;
      const name = top === f ? f.vi : `${top.vi} #${i + 1}: ${f.vi}`;
      const at = (lvl, msg) => add(lvl, top, `${name.replace(/\?$/, "")}: ${msg}`, i, top === f ? undefined : f.k);
      const raw = o[f.k];
      if (f.t === 'list') {
        const rows = raw || [];
        if (DS.required(f, d) && !rows.length) at('err', 'chưa có dòng nào');
        rows.forEach((r, n) => f.row.forEach(g => one(g, r, f, n)));
        return;
      }
      if (raw == null || raw === '' || raw === false) { if (DS.required(f, d)) at('err', 'chưa trả lời'); return; }
      if (f.t === 'date') {
        const p = DS.dateParts(raw);
        if (!p.y || !p.m || !p.d) return at(/Dob$/.test(f.k) ? 'warn' : 'err', `ngày chưa đủ (${DS.showDate(raw)})`);
        if (!DS.toDate(raw)) at('err', `ngày không tồn tại (${DS.showDate(raw)})`);
        return;
      }
      const v = DS.val(o, f);
      if (!v) { if (f.t === 'area' || f.tr) { if (staff) at('err', 'cần bản tiếng Anh'); } else at('err', 'giá trị không hợp lệ'); return; }
      const max = f.max || { phone: 15, email: 50, area: 4000 }[f.t];
      if (max && v.length > max) at('err', `dài ${v.length} ký tự, ${DS.FORM?.name || 'DS-160'} chỉ nhận ${max}`);
      if (f.t === 'addr' && DS.splitAddr(v)[1].length > 40) at('err', 'không tách vừa 2 dòng 40 ký tự, hãy viết gọn lại');
      if (f.t === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) at('err', 'email không đúng dạng');
      if (f.t === 'phone' && v.length < 7) at('err', 'số điện thoại quá ngắn');
    };
    DS.SECTIONS.forEach(s => s.f.forEach(f => one(f, d, f)));

    const F = DS.FIELD, D = k => DS.toDate(d[k]);
    const dob = D('dob'), iss = D('pptIssue'), exp = D('pptExp');
    if (dob && dob > now) add('err', F.dob, 'Ngày sinh nằm ở tương lai');
    if (/^\d{12}$/.test(d.nid || '') && dob && d.sex) {
      const c = +d.nid[3], yy = d.nid.slice(4, 6), y = dob.getFullYear();
      const wantY = 1900 + Math.floor(c / 2) * 100 + +yy, wantSex = c % 2 ? 'F' : 'M';
      if (wantY !== y) add('warn', F.nid, `CCCD cho biết năm sinh ${wantY} nhưng ngày sinh đang khai ${y}`);
      if (wantSex !== d.sex) add('warn', F.sex, `CCCD cho biết giới tính ${wantSex === 'F' ? 'Nữ' : 'Nam'}, khác với câu trả lời`);
    } else if (d.nid && d.nat === 'VTNM' && !/^(\d{9}|\d{12})$/.test(d.nid)) add('warn', F.nid, 'CCCD phải có 12 số, CMND cũ có 9 số');
    if (iss && exp && exp <= iss) add('err', F.pptExp, 'Ngày hết hạn hộ chiếu phải sau ngày cấp');
    if (iss && iss > now) add('err', F.pptIssue, 'Ngày cấp hộ chiếu nằm ở tương lai');
    const us = !DS.FORM || DS.FORM.id === 'ds160';
    const trip = !us ? D('arrDate') : D('arrDate') && d.plans === 'Y' ? D('arrDate') : d.plans === 'N' ? D('intDate') : null;
    if (exp && exp < now) add('err', F.pptExp, 'Hộ chiếu đã hết hạn');
    else if (exp && exp < addMonths(trip || now, 6)) add('warn', F.pptExp, 'Hộ chiếu còn dưới 6 tháng tính từ ngày đi');
    if (d.pptCountry === 'VTNM' && d.pptNum && !/^[A-Z]\d{7,8}$/i.test(String(d.pptNum).trim())) add('warn', F.pptNum, 'Số hộ chiếu Việt Nam thường là 1 chữ cái và 7–8 chữ số');
    if (!us) DS.FORM.check?.(d, add, D, now);
    else {
    if (trip && trip < now) add('err', d.plans === 'Y' ? F.arrDate : F.intDate, 'Ngày đến Mỹ đã qua');
    if (d.plans === 'Y' && D('arrDate') && D('depDate') && D('depDate') < D('arrDate')) add('err', F.depDate, 'Ngày rời Mỹ phải sau ngày đến');
    if (d.plans === 'Y' && D('arrDate') && D('depDate') && D('depDate') > addMonths(D('arrDate'), 6)) add('warn', F.depDate, 'Thời gian ở Mỹ dài hơn 6 tháng');
    if (d.telecode === 'Y') add('warn', F.telecode, 'Đang chọn Có mã telecode. Người Việt hiếm khi có, hãy hỏi lại khách; nếu đúng thì nhập mã bằng tay trên CEAC');
    ['f', 'm'].forEach(p => { const t = D(p + 'Dob'); if (t && dob && dob.getFullYear() - t.getFullYear() < 13) add('warn', F[p + 'Dob'], `Tuổi ${p === 'f' ? 'cha' : 'mẹ'} không hợp lý so với ngày sinh của khách`); });
    if (D('empStart') && D('empStart') > now) add('err', F.empStart, 'Ngày bắt đầu làm việc nằm ở tương lai');
    if (d.pocRel === 'R' && d.immRel === 'N' && d.othRel === 'N') add('warn', F.othRel, 'Người liên hệ ở Mỹ là họ hàng nhưng lại khai không có họ hàng ở Mỹ');
    [['prevEmps', 'Nơi làm cũ'], ['educs', 'Trường'], ['mils', 'Quân đội'], ['exes', 'Hôn nhân']].forEach(([k, n]) => { if (DS.visible(F[k], d)) (d[k] || []).forEach((r, i) => { const a = DS.toDate(r.from), b = DS.toDate(r.to); if (a && b && b < a) add('err', F[k], `${n} #${i + 1}: ngày kết thúc trước ngày bắt đầu`, i, 'to'); }); });
    }
    return out;
  };
})();
