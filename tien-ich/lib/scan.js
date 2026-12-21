// Đọc thông tin từ ảnh căn cước (mã QR) và hộ chiếu (dòng mã MRZ).
// Mọi xử lý chạy ngay trong trình duyệt; ảnh không được gửi đi đâu.
(() => {
  const up = s => DS.ascii(s).toUpperCase().replace(/\s+/g, ' ').trim();
  const split = full => { const w = up(full).replace(/[^A-Z' -]/g, ' ').trim().split(/\s+/).filter(Boolean); return { surname: w[0] || '', given: w.slice(1).join(' ') }; };
  const dmy = s => /^\d{8}$/.test(s) ? DS.makeDate(s.slice(4), s.slice(2, 4), s.slice(0, 2)) : '';
  const city = s => {
    const t = up(s).replace(/^(THANH PHO|TP\.?|TINH)\s+/, '').replace(/\./g, ' ').replace(/\s+/g, ' ').trim();
    return /^(HCM|HO CHI MINH)$/.test(t) ? 'HO CHI MINH CITY' : t === 'HA NOI' ? 'HANOI' : t;
  };

  // Mã QR mặt trước CCCD/căn cước: số CCCD|số CMND cũ|Họ tên|ngày sinh ddmmyyyy|giới tính|nơi thường trú|ngày cấp
  DS.parseCccdQR = text => {
    const p = String(text || '').split('|').map(s => s.trim());
    const nid = p.find(x => /^\d{12}$/.test(x)); if (!nid || p.length < 5) return null;
    const sexI = p.findIndex(x => /^(nam|nữ|nu|male|female)$/i.test(x));
    const dates = p.filter(x => /^\d{8}$/.test(x));
    const name = p.find((x, i) => i !== sexI && /\p{L}{2}/u.test(x) && !x.includes(','));
    const addr = p.find(x => x.includes(','));
    const f = { nid, nat: 'VTNM' };
    if (name) Object.assign(f, { native: name.normalize('NFC').toUpperCase() }, split(name));
    if (dates[0]) f.dob = dmy(dates[0]);
    if (sexI >= 0) f.sex = /^(nam|male)$/i.test(p[sexI]) ? 'M' : 'F';
    if (addr) {
      const parts = addr.split(',').map(s => s.trim()).filter(Boolean);
      f.homeCity = city(parts.length > 1 ? parts.pop() : parts[0]);
      if (parts.length) f.homeAddr = parts.join(', ');
      f.homeCountry = 'VTNM';
    }
    const issued = dates.length > 1 ? dmy(dates[dates.length - 1]) : '';
    if (issued) f.nidIssue = issued; // chỉ form nào có ô ngày cấp CCCD mới dùng
    return { kind: 'cccd', f, issued };
  };

  // ---------- MRZ (ICAO 9303) ----------
  const W = [7, 3, 1], val = c => c === '<' ? 0 : /\d/.test(c) ? +c : c.charCodeAt(0) - 55;
  const cd = s => String([...s].reduce((a, c, i) => a + val(c) * W[i % 3], 0) % 10);
  const TO_D = { O: '0', Q: '0', D: '0', U: '0', I: '1', L: '1', T: '1', Z: '2', S: '5', B: '8', G: '6', A: '4' };
  const TO_A = { 0: 'O', 1: 'I', 2: 'Z', 5: 'S', 8: 'B', 6: 'G', 4: 'A' };
  const dig = s => s.replace(/./g, c => TO_D[c] || c);
  const alp = s => s.replace(/./g, c => TO_A[c] || c);
  // Thử chuỗi gốc rồi chuỗi đã đổi O→0, I→1...; trả về bản khớp số kiểm tra
  const fix = (s, check, variants) => { const c = dig(check); for (const v of variants(s)) if (cd(v) === c) return { v, ok: true }; return { v: variants(s)[0], ok: false }; };
  const ISO = { VNM: 'VTNM', USA: 'USA', KHM: 'CBDA', THA: 'THAI', JPN: 'JPN', KOR: 'KOR', CHN: 'CHIN', TWN: 'TWAN', HKG: 'HNK', AUS: 'ASTL', FRA: 'FRAN', DEU: 'GER', D: 'GER', GBR: 'GRBR', ITA: 'ITLY', IND: 'IND', RUS: 'RUS', LAO: 'LAOS', ESP: 'SPN', NLD: 'NETH', CHE: 'SWTZ', TUR: 'TRKY', CAN: 'CAN', SGP: 'SING', MYS: 'MLAS', PHL: 'PHIL', IDN: 'IDSA' };
  const ymd = (s, future) => {
    if (!/^\d{6}$/.test(s)) return '';
    const yy = +s.slice(0, 2), now = new Date().getFullYear() % 100;
    const y = future ? 2000 + yy : (yy > now ? 1900 : 2000) + yy;
    return DS.toDate(DS.makeDate(y, s.slice(2, 4), s.slice(4, 6))) ? DS.makeDate(y, s.slice(2, 4), s.slice(4, 6)) : '';
  };
  const names = s => {
    const n = s.split(/<{3,}/)[0].replace(/<+$/, ''); const i = n.indexOf('<<');
    const clean = x => alp(x).replace(/</g, ' ').replace(/[^A-Z ]/g, '').replace(/\s+/g, ' ').trim();
    return i < 0 ? { surname: clean(n), given: '' } : { surname: clean(n.slice(0, i)), given: clean(n.slice(i + 2)) };
  };
  const country = s => ISO[alp(s).replace(/</g, '')] || '';

  const td3 = (l1, l2) => {
    // Hộ chiếu Việt Nam: 1 chữ cái + 7 chữ số, nên ưu tiên bản đã đổi chữ giống số thành số
    const vn = /^V[NM]M$/.test(alp(l1.slice(2, 5))), vnDoc = s => alp(s[0]) + dig(s.slice(1));
    const docV = s => vn ? [vnDoc(s), s] : [s, s[0] + dig(s.slice(1)), dig(s)];
    const doc = fix(l2.slice(0, 9), l2[9], docV);
    const dob = fix(dig(l2.slice(13, 19)), l2[19], s => [s]);
    const exp = fix(dig(l2.slice(21, 27)), l2[27], s => [s]);
    const per = fix(l2.slice(28, 42), l2[42], s => [s, dig(s)]);
    const sx = { M: 'M', F: 'F' }[l2[20]];
    const f = { ...names(l1.slice(5)), pptNum: doc.v.replace(/</g, ''), dob: ymd(dob.v), pptExp: ymd(exp.v, true) };
    const iss = country(l1.slice(2, 5)), nat = country(l2.slice(10, 13));
    if (iss) f.pptCountry = iss; if (nat) f.nat = nat; if (sx) f.sex = sx;
    if (l1[1] === '<' || l1[1] === 'P') f.pptType = 'R';
    const pn = per.v.replace(/</g, ''); if (per.ok && /^\d{12}$/.test(pn)) f.nid = pn;
    if (iss === 'VTNM') f.pptInCountry = 'VTNM';
    const ok = [doc.ok, dob.ok, exp.ok].filter(Boolean).length;
    return { kind: 'passport', f, ok, checks: { pptNum: doc.ok, dob: dob.ok, pptExp: exp.ok } };
  };
  // Mặt sau CCCD (3 dòng x 30 ký tự)
  const td1 = (l1, l2, l3) => {
    const dob = fix(dig(l2.slice(0, 6)), l2[6], s => [s]);
    const opt = dig(l1.slice(15, 30)).replace(/</g, ''), doc = dig(l1.slice(5, 14)).replace(/</g, '');
    const nid = (opt.match(/\d{12}/) || [])[0] || (/^\d{12}$/.test(doc) ? doc : '');
    const f = { ...names(l3), dob: ymd(dob.v), nat: country(l2.slice(15, 18)) || 'VTNM' };
    const sx = { M: 'M', F: 'F' }[l2[7]]; if (sx) f.sex = sx; if (nid) f.nid = nid;
    return { kind: 'cccd', f, ok: dob.ok ? 2 : nid ? 1 : 0, checks: { dob: dob.ok } };
  };
  const tidy = l => l.toUpperCase().replace(/[«‹(\[{]/g, '<').replace(/\s/g, '').replace(/[^A-Z0-9<]/g, '');
  DS.parseMRZ = text => {
    const ls = String(text || '').split(/\n/).map(tidy).filter(l => l.length >= 26 && ((l.match(/</g) || []).length >= 2 || /^P./.test(l)));
    const pad = (l, n) => (l + '<'.repeat(n)).slice(0, n);
    let best = null;
    for (let i = 0; i < ls.length; i++) {
      const a = ls[i], b = ls[i + 1], c = ls[i + 2];
      if (b && /^P/.test(a) && a.length >= 20 && b.length >= 36) {
        // Máy đọc hay gộp chuỗi <<<< liền nhau: bù lại phần số cá nhân cho đủ 44 ký tự
        const l2 = b.length >= 44 ? b.slice(0, 44) : b.slice(0, 28) + pad(b.slice(28, -2), 14) + b.slice(-2);
        // Máy đọc đôi khi đọc dấu < thành K/L/C/E. Nếu cuối dòng 1 (phần đệm) toàn các chữ đó thì đổi lại thành <
        let l1 = a, guess = false; const tail = a.slice(-6);
        if (a.length >= 30 && !tail.includes('<') && /^[KLCE]+$/.test(tail)) {
          const run = a.match(/[KLCE]+$/)[0], cnt = {}; [...run].forEach(ch => { cnt[ch] = (cnt[ch] || 0) + 1; });
          const set = new Set(Object.keys(cnt).filter(ch => cnt[ch] >= 2)); l1 = a.slice(0, 5) + [...a.slice(5)].map(ch => set.has(ch) ? '<' : ch).join('').replace(/([A-Z])<{3,}(?=[A-Z])/g, '$1<<'); guess = true;
        }
        const r = td3(pad(l1, 44), l2);
        if (guess) Object.assign(r.checks, { surname: false, given: false });
        if (!best || r.ok > best.ok) best = r;
      } else if (b && c && /^[IAC]/.test(a) && a.length <= 34) {
        const r = td1(pad(a, 30), pad(b, 30), pad(c, 30)); if (!best || r.ok > best.ok) best = r;
      }
    }
    return best;
  };

  // ---------- Ảnh ----------
  const vendor = p => new URL('vendor/' + p, location.href).href;
  const loaded = {};
  const script = src => loaded[src] ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete loaded[src]; no(new Error('Không tải được ' + src.split('/').pop())); }; document.head.append(s); });
  DS.loadImage = file => new Promise((ok, no) => { const u = URL.createObjectURL(file), i = new Image(); i.onload = () => { ok(i); setTimeout(() => URL.revokeObjectURL(u), 1000); }; i.onerror = () => no(new Error('Không đọc được ảnh này. Hãy chụp lại hoặc chọn ảnh JPG/PNG.')); i.src = u; });
  // Vẽ một vùng của ảnh (tỉ lệ 0..1), xoay 0/90/180/270, đưa về chiều rộng w
  const draw = (img, { x = 0, y = 0, w: cw = 1, h: ch = 1 } = {}, rot = 0, width = 1600, gray = false) => {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const sx = x * iw, sy = y * ih, sw = cw * iw, sh = ch * ih, side = rot % 180 ? sh : sw, k = Math.min(width / side, 3);
    const c = document.createElement('canvas'), dw = Math.round(sw * k), dh = Math.round(sh * k);
    [c.width, c.height] = rot % 180 ? [dh, dw] : [dw, dh];
    const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high';
    g.translate(c.width / 2, c.height / 2); g.rotate(rot * Math.PI / 180); g.drawImage(img, sx, sy, sw, sh, -dw / 2, -dh / 2, dw, dh);
    if (gray) { // xám + kéo giãn tương phản để chữ MRZ rõ hơn
      const d = g.getImageData(0, 0, c.width, c.height), p = d.data; let lo = 255, hi = 0;
      for (let i = 0; i < p.length; i += 4) { const v = p[i] * .299 + p[i + 1] * .587 + p[i + 2] * .114; p[i] = v; if (v < lo) lo = v; if (v > hi) hi = v; }
      const r = 255 / Math.max(1, hi - lo); for (let i = 0; i < p.length; i += 4) { const v = (p[i] - lo) * r; p[i] = p[i + 1] = p[i + 2] = v; }
      g.putImageData(d, 0, 0);
    }
    return c;
  };

  DS.readQR = async img => {
    if ('BarcodeDetector' in window) {
      try { const r = await new BarcodeDetector({ formats: ['qr_code'] }).detect(img); if (r[0]?.rawValue) return r[0].rawValue; } catch { /* dùng jsQR */ }
    }
    await script(vendor('jsQR.js'));
    const tries = [[{}, 1400], [{}, 900], [{ x: .45, w: .55, h: .6 }, 1000], [{ x: .5, w: .5, h: .5 }, 700], [{}, 600], [{ x: .3, w: .7, h: .8 }, 1400]];
    for (const [box, w] of tries) for (const rot of [0, 90]) {
      const c = draw(img, box, rot, w), d = c.getContext('2d').getImageData(0, 0, c.width, c.height);
      const r = window.jsQR(d.data, c.width, c.height, { inversionAttempts: 'attemptBoth' });
      if (r?.data) return new TextDecoder('utf-8').decode(new Uint8Array(r.binaryData));
      await new Promise(requestAnimationFrame);
    }
    return null;
  };

  let worker;
  const ocr = async (progress) => {
    if (worker) return worker;
    if (location.protocol === 'file:') throw new Error('Đọc hộ chiếu chỉ chạy khi mở form bằng link web, không chạy khi mở file trực tiếp.');
    progress('Đang tải bộ đọc chữ (chỉ lần đầu, khoảng 8 MB)…');
    await script(vendor('tesseract.min.js'));
    worker = await window.Tesseract.createWorker('eng', 1, {
      workerPath: vendor('worker.min.js'), corePath: vendor(''), langPath: vendor('').replace(/\/$/, ''),
      logger: m => { if (m.status === 'loading language traineddata' || m.status === 'loading tesseract core') progress(`Đang tải bộ đọc chữ… ${Math.round((m.progress || 0) * 100)}%`); },
    });
    await worker.setParameters({ tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<', tessedit_pageseg_mode: '6' });
    return worker;
  };
  DS.readMRZ = async (img, progress = () => {}) => {
    const w = await ocr(progress); const portrait = img.naturalHeight > img.naturalWidth * 1.1;
    const plan = [[{ y: .55, h: .45 }, 0], [{ y: .35, h: .65 }, 0], [{}, 0], ...(portrait ? [[{ x: .5, w: .5 }, 90], [{ w: .5 }, 270]] : []), [{ h: .45 }, 180]];
    let best = null, n = 0;
    for (const [box, rot] of plan) {
      progress(`Đang đọc dòng mã ở cuối trang hộ chiếu… (${++n}/${plan.length})`);
      const { data } = await w.recognize(draw(img, box, rot, 1500, true));
      const r = DS.parseMRZ(data.text), guessed = x => x.checks.surname === false;
      if (r && (!best || r.ok > best.ok || (r.ok === best.ok && guessed(best) && !guessed(r)))) best = r;
      if ((best?.ok >= 3 && !guessed(best)) || (best?.kind === 'cccd' && best.ok >= 2)) break;
    }
    return best;
  };

  // ---------- Vé máy bay / đặt phòng: lấy chữ từ PDF hoặc ảnh ----------
  let textWorker;
  const textOcr = async progress => {
    if (textWorker) return textWorker;
    if (location.protocol === 'file:') throw new Error('Đọc ảnh chỉ chạy khi mở form bằng link web, không chạy khi mở file trực tiếp.');
    progress('Đang tải bộ đọc chữ (chỉ lần đầu, khoảng 10 MB)…');
    await script(vendor('tesseract.min.js'));
    textWorker = await window.Tesseract.createWorker(['eng', 'vie'], 1, {
      workerPath: vendor('worker.min.js'), corePath: vendor(''), langPath: vendor('').replace(/\/$/, ''),
      logger: m => { if (/loading/.test(m.status)) progress(`Đang tải bộ đọc chữ… ${Math.round((m.progress || 0) * 100)}%`); },
    });
    return textWorker;
  };
  const pdfText = async (file, progress) => {
    if (location.protocol === 'file:') throw new Error('Đọc PDF chỉ chạy khi mở form bằng link web, không chạy khi mở file trực tiếp.');
    progress('Đang mở file PDF…');
    const pdfjs = await import(vendor('pdf.min.mjs'));
    pdfjs.GlobalWorkerOptions.workerSrc = vendor('pdf.worker.min.mjs');
    let doc;
    try { doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise; }
    catch (x) { throw new Error(x?.name === 'PasswordException' ? 'File PDF này có mật khẩu. Hãy chụp màn hình rồi tải ảnh lên.' : 'Không mở được file PDF này.'); }
    const pages = Math.min(doc.numPages, 6); let out = '';
    for (let i = 1; i <= pages; i++) {
      const pg = await doc.getPage(i), tc = await pg.getTextContent();
      const items = tc.items.filter(it => it.str?.trim()).map(it => ({ x: it.transform[4], y: it.transform[5], w: it.width || 0, h: it.height || 8, s: it.str }));
      // Gom các mẩu chữ cùng hàng thành một dòng
      const lines = list => {
        const rows = [];
        for (const it of list) { let r = rows.find(r => Math.abs(r.y - it.y) < Math.max(2, it.h * .6)); if (!r) rows.push(r = { y: it.y, items: [] }); r.items.push(it); }
        return rows.sort((a, b) => b.y - a.y).map(r => r.items.sort((a, b) => a.x - b.x).map(i => i.s).join('  ')).join('\n') + '\n';
      };
      out += lines(items);
      // Bảng có ô chữ xuống dòng (vé máy bay hay gặp): ghép các mẩu cùng cột nằm sát nhau thành một ô rồi xếp lại theo hàng
      const cells = [];
      for (const it of [...items].sort((a, b) => b.y - a.y)) {
        const c = cells.find(c => c.last.y - it.y > 0 && c.last.y - it.y < it.h * 1.6 && it.x < c.x2 + 2 && it.x + it.w > c.x - 2);
        if (c) { c.parts.push(it.s); c.last = it; c.ys.push(it.y); c.x = Math.min(c.x, it.x); c.x2 = Math.max(c.x2, it.x + it.w); }
        else cells.push({ x: it.x, x2: it.x + it.w, last: it, parts: [it.s], ys: [it.y], h: it.h });
      }
      if (cells.length < items.length) out += '\n' + lines(cells.map(c => ({ x: c.x, y: c.ys.reduce((a, b) => a + b) / c.ys.length, w: c.x2 - c.x, h: c.h, s: c.parts.join(' ') })));
      if (out.replace(/\s/g, '').length < 40 * i) { // PDF dạng ảnh quét: dựng hình rồi đọc chữ
        const vp = pg.getViewport({ scale: 2 }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
        await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
        const w = await textOcr(progress); progress(`Đang đọc chữ trang ${i}/${pages}…`);
        out += (await w.recognize(c)).data.text + '\n';
      }
    }
    return out;
  };
  DS.fileText = async (file, progress = () => {}) => {
    if (/pdf$/i.test(file.type) || /\.pdf$/i.test(file.name)) return pdfText(file, progress);
    const img = await DS.loadImage(file), w = await textOcr(progress);
    progress('Đang đọc chữ trong ảnh…');
    return (await w.recognize(draw(img, {}, 0, 2000))).data.text;
  };
  // Đọc nhiều file vé / đặt phòng cùng lúc
  DS.scanTravel = async (files, progress = () => {}) => {
    const res = [];
    for (const [i, f] of [...files].entries()) {
      const p = t => progress(files.length > 1 ? `File ${i + 1}/${files.length}: ${t}` : t);
      res.push(...DS.parseTravelText(await DS.fileText(f, p)));
    }
    const m = DS.mergeTravel(res);
    if (!Object.keys(m.f).length) throw new Error('Không tìm thấy chặng bay đến Mỹ, ngày nhận phòng hay địa chỉ khách sạn ở Mỹ trong file. Hãy dùng file PDF vé điện tử / xác nhận đặt phòng, hoặc ảnh chụp rõ nét.');
    return { kind: 'travel', ...m };
  };

  // ---------- Visa Mỹ cũ: ngày cấp, số visa (số đỏ), loại visa, nơi cấp ----------
  const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const visaDate = t => {
    const m = /^([0-9OIL]{2})\s?([A-Z0-9]{3})\s?([0-9OIL]{4})$/.exec(t); if (!m) return '';
    const n = x => x.replace(/O/g, '0').replace(/[IL]/g, '1');
    const mon = MON.indexOf(m[2].replace(/0/g, 'O')) + 1; if (!mon) return '';
    return DS.makeDate(n(m[3]), String(mon).padStart(2, '0'), n(m[1]));
  };
  DS.parseVisa = (text, cur = {}) => {
    const T = DS.ascii(String(text || '')).toUpperCase();
    const DRE = /\b[0-9OIL]{2}\s?(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\s?[0-9OIL]{4}\b/g;
    const dates = [...T.matchAll(DRE)].map(m => ({ i: m.index, v: visaDate(m[0]) })).filter(x => x.v);
    const after = re => { const m = re.exec(T); if (!m) return ''; const x = dates.find(d => d.i >= m.index && d.i - m.index < 60); return x?.v || ''; };
    // Dòng mã MRZ của visa (MRV): dòng 1 bắt đầu bằng V, dòng 2 có số hộ chiếu, ngày sinh, ngày hết hạn
    const lines = T.split('\n').map(l => l.replace(/\s+/g, '').replace(/[«‹]/g, '<'));
    let ppt = '', exp = '', dob = '', mrz = false;
    for (const l of lines) {
      const m = /([A-Z0-9<]{9})[0-9]([A-Z<]{3})([0-9]{6})[0-9]([MF<])([0-9]{6})/.exec(l);
      if (m && l.length >= 28) { ppt = m[1].replace(/</g, ''); dob = m[3]; exp = m[5]; mrz = true; break; }
    }
    const yymmdd = (s, fut) => { if (!s) return ''; let y = +s.slice(0, 2); y += fut ? 2000 : (y > (new Date().getFullYear() % 100) ? 1900 : 2000); return DS.makeDate(String(y), s.slice(2, 4), s.slice(4)); };
    const expD = yymmdd(exp, true), dobD = yymmdd(dob, false) || cur.dob || '';
    const f = {}, checks = {};
    // Ngày cấp: ưu tiên chữ "Issue Date"; nếu không có thì lấy ngày nằm giữa ngày sinh và ngày hết hạn
    let issue = after(/ISSUE\s*DATE|DATE\s*OF\s*ISSUE/);
    if (!issue) {
      const exp2 = after(/EXPIRATION\s*DATE|EXPIRY/) || expD;
      const c = [...new Set(dates.map(d => d.v))].filter(v => v !== dobD && v !== exp2 && (!exp2 || v < exp2)).sort();
      if (c.length) { issue = c[c.length - 1]; checks.visaDate = false; }
    }
    if (issue) f.visaDate = issue;
    // Số visa: số màu đỏ, 8 chữ số (mẫu mới có thể là 1 chữ cái + 7 số). Bỏ số hộ chiếu và số kiểm soát 14 số
    const known = [ppt, cur.pptNum].filter(Boolean).map(x => x.toUpperCase());
    const uniq = [...new Set([...T.matchAll(/(?<![A-Z0-9<])([A-Z]?\d{8}|[A-Z]\d{7})(?![A-Z0-9<])/g)].map(m => m[1]))].filter(x => !known.includes(x));
    const pure = uniq.filter(x => /^\d{8}$/.test(x));
    const num = pure.length ? pure[pure.length - 1] : uniq[uniq.length - 1];
    if (num) { f.visaNum = num; if (uniq.length > 1) checks.visaNum = false; }
    const optional = {};
    // Loại visa: nếu là B1/B2 và lần này cũng xin B thì gợi ý "cùng loại"
    const cls = /(?:TYPE\s*\/?\s*CLASS|CLASS)[^A-Z0-9]{0,12}(?:R\s+)?([A-Z]-?\d(?:\s?\/\s?[A-Z]-?\d)?)/.exec(T)?.[1]?.replace(/\s/g, '') || (/B-?1\s?\/\s?B-?2(?![0-9])/.test(T) ? 'B1/B2' : '');
    if (cls && /^B/.test(cls) && /^B/.test(cur.purpose || 'B')) { f.sameType = 'Y'; optional.sameType = true; }
    else if (cls) { f.sameType = 'N'; optional.sameType = true; }
    const post = /HO\s*CHI\s*MINH|HANOI|HA\s*NOI/.exec(T)?.[0];
    if (post) { f.sameCountry = 'Y'; optional.sameCountry = true; }
    if (!f.visaDate && !f.visaNum) return null;
    f.hadVisa = 'Y';
    const notes = [];
    if (cls) notes.push(`Loại visa đọc được: ${cls}${post ? ', cấp tại ' + (/MINH/.test(post) ? 'TP. Hồ Chí Minh' : 'Hà Nội') : ''}. "Cùng loại visa" và "cùng nước" chỉ là gợi ý, tích nếu đúng.`);
    if (expD) notes.push(`Visa hết hạn ngày ${DS.showDate(expD)}.`);
    if (!f.visaNum) notes.push('Không đọc được số visa màu đỏ. Bạn tự nhập nếu nhớ, hoặc để trống.');
    return { kind: 'visa', f, checks, optional, notes, mrz };
  };
  DS.scanVisa = async (file, cur, progress = () => {}) => {
    progress('Đang mở ảnh…');
    const img = await DS.loadImage(file), w = await textOcr(progress);
    const portrait = img.naturalHeight > img.naturalWidth * 1.1;
    const plan = [[0, 2000], [0, 2600], [0, 1500], ...(portrait ? [[90, 2200], [270, 2200]] : [[180, 2200]])];
    const score = x => x ? (x.f.visaDate ? 2 : 0) + (x.f.visaNum ? 1 : 0) - Object.keys(x.checks).length * .5 : -1;
    let best = null;
    for (const [i, [rot, wd]] of plan.entries()) {
      progress(`Đang đọc chữ trên visa… (${i + 1}/${plan.length})`);
      const r = DS.parseVisa((await w.recognize(draw(img, {}, rot, wd))).data.text, cur);
      if (!r) continue;
      if (score(r) > score(best)) { if (best) { for (const k in best.f) if (!(k in r.f)) { r.f[k] = best.f[k]; if (k in best.checks) r.checks[k] = best.checks[k]; if (best.optional[k]) r.optional[k] = true; } } best = r; }
      else for (const k in r.f) if (!(k in best.f)) { best.f[k] = r.f[k]; if (k in r.checks) best.checks[k] = r.checks[k]; if (r.optional[k]) best.optional[k] = true; }
      if (best.f.visaDate && best.f.visaNum && !Object.keys(best.checks).length) break;
      if (i >= 2 && best.f.visaDate && best.f.visaNum) break;
    }
    if (!best) throw new Error('Không đọc được ngày cấp hay số visa. Hãy chụp thẳng trang visa Mỹ trong hộ chiếu, đủ sáng, không lóa, thấy rõ chữ "Issue Date".');
    return best;
  };

  // Đọc một ảnh giấy tờ. kind: 'cccd' | 'passport'
  DS.scanDoc = async (file, kind, progress = () => {}) => {
    progress('Đang mở ảnh…');
    const img = await DS.loadImage(file);
    if (kind === 'cccd') {
      progress('Đang tìm mã QR trên thẻ…');
      const t = await DS.readQR(img); const r = t && DS.parseCccdQR(t);
      if (r) return r;
      if (t) throw new Error('Mã QR này không phải mã trên căn cước gắn chip.');
      // Có thể khách chụp mặt sau: thử đọc dòng mã MRZ
      const m = await DS.readMRZ(img, progress).catch(() => null);
      if (m?.kind === 'cccd' && m.ok) return m;
      throw new Error('Không thấy mã QR. Hãy chụp mặt trước thẻ, rõ nét, đủ sáng, mã QR ở góc trên bên phải không bị lóa.');
    }
    const r = await DS.readMRZ(img, progress);
    if (!r || r.kind !== 'passport' || !r.ok) throw new Error('Không đọc được 2 dòng mã ở cuối trang hộ chiếu. Hãy chụp thẳng trang có ảnh, đủ sáng, không lóa, thấy rõ 2 dòng chữ có dấu <<<.');
    return r;
  };
})();
