// Đọc vé máy bay và xác nhận đặt phòng khách sạn (chữ đã trích từ PDF hoặc ảnh)
// để gợi ý ngày đến/rời Mỹ, chuyến bay, nơi ở và người liên hệ tại Mỹ.
(() => {
  // Sân bay Mỹ hay gặp -> thành phố ghi trên DS-160
  const US = {
    JFK: 'NEW YORK', LGA: 'NEW YORK', EWR: 'NEWARK', LAX: 'LOS ANGELES', SFO: 'SAN FRANCISCO', SJC: 'SAN JOSE', OAK: 'OAKLAND',
    SEA: 'SEATTLE', ORD: 'CHICAGO', MDW: 'CHICAGO', IAD: 'WASHINGTON', DCA: 'WASHINGTON', BWI: 'BALTIMORE', BOS: 'BOSTON',
    ATL: 'ATLANTA', DFW: 'DALLAS', DAL: 'DALLAS', IAH: 'HOUSTON', HOU: 'HOUSTON', MIA: 'MIAMI', FLL: 'FORT LAUDERDALE',
    MCO: 'ORLANDO', TPA: 'TAMPA', LAS: 'LAS VEGAS', PHX: 'PHOENIX', DEN: 'DENVER', SAN: 'SAN DIEGO', SNA: 'SANTA ANA',
    ONT: 'ONTARIO', LGB: 'LONG BEACH', BUR: 'BURBANK', SMF: 'SACRAMENTO', PDX: 'PORTLAND', MSP: 'MINNEAPOLIS', DTW: 'DETROIT',
    PHL: 'PHILADELPHIA', CLT: 'CHARLOTTE', SLC: 'SALT LAKE CITY', HNL: 'HONOLULU', OGG: 'KAHULUI', AUS: 'AUSTIN',
    SAT: 'SAN ANTONIO', MSY: 'NEW ORLEANS', BNA: 'NASHVILLE', STL: 'ST LOUIS', MCI: 'KANSAS CITY', CLE: 'CLEVELAND',
    PIT: 'PITTSBURGH', RDU: 'RALEIGH', ANC: 'ANCHORAGE', GUM: 'GUAM', SPN: 'SAIPAN', RSW: 'FORT MYERS',
    JAX: 'JACKSONVILLE', IND: 'INDIANAPOLIS', CMH: 'COLUMBUS', CVG: 'CINCINNATI', MKE: 'MILWAUKEE', OKC: 'OKLAHOMA CITY',
    ABQ: 'ALBUQUERQUE', TUS: 'TUCSON', RNO: 'RENO', BOI: 'BOISE', SDF: 'LOUISVILLE', MEM: 'MEMPHIS', BDL: 'HARTFORD',
  };
  // Sân bay ngoài Mỹ hay gặp trên hành trình từ Việt Nam
  const OTHER = 'SGN HAN DAD CXR PQC HPH VCA VII HUI VDO UIH BMV DLI ICN GMP PUS NRT HND KIX NGO FUK TPE TSA KHH HKG MFM SIN BKK DMK KUL MNL CEB CGK DPS DOH DXB AUH IST FRA MUC CDG AMS LHR ZRH VIE HEL PEK PKX PVG SHA CAN SZX XMN CTU YVR YYZ YUL SYD MEL BNE AKL NAN TPE'.split(' ');
  const MON = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12 };
  const fold = s => DS.ascii(s).toUpperCase().replace(/[^\S\n]+/g, ' ');

  // Năm: nếu thiếu thì lấy lần gần nhất từ hôm nay trở đi
  const year = (y, m, d) => {
    if (y) { y = +y; return y < 100 ? 2000 + y : y; }
    const t = new Date(), c = t.getFullYear(), probe = new Date(c, m - 1, d);
    return probe < new Date(t.getFullYear(), t.getMonth(), t.getDate() - 30) ? c + 1 : c;
  };
  const mk = (y, m, d) => { m = +m; d = +d; if (!(m >= 1 && m <= 12 && d >= 1 && d <= 31)) return ''; const v = DS.makeDate(year(y, m, d), m, d); return DS.toDate(v) ? (y ? v : '?' + v) : ''; };
  // Tìm mọi ngày trong chữ (đã fold), trả về [{pos, end, v}]
  DS.findDates = t => {
    const out = [], M = '(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\\.?';
    const rules = [
      [new RegExp(`\\b(\\d{1,2})\\s?${M},?\\s?(\\d{4}|\\d{2}(?!\\d|:))?`, 'g'), m => mk(m[3], MON[m[2]], m[1])],
      [new RegExp(`\\b${M}\\s(\\d{1,2})(?:ST|ND|RD|TH)?\\b,?\\s?(\\d{4})?`, 'g'), m => mk(m[3], MON[m[1]], m[2])],
      [/\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/g, m => mk(m[1], m[2], m[3])],
      [/\b(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})\b/g, m => +m[2] > 12 ? mk(m[3], m[1], m[2]) : mk(m[3], m[2], m[1])],
      [/\b(\d{1,2})\s*(?:THANG|THG|TH)\s*(\d{1,2})(?:\s*,?\s*(?:NAM\s*)?(\d{4}))?/g, m => mk(m[3], m[2], m[1])],
    ];
    for (const [re, f] of rules) for (const m of t.matchAll(re)) {
      const v = f(m); if (v && !out.some(o => m.index < o.end && o.pos < m.index + m[0].length)) out.push({ pos: m.index, end: m.index + m[0].length, v });
    }
    out.sort((a, b) => a.pos - b.pos);
    // Ngày không ghi năm: lấy năm của ngày có năm đứng gần trước nó
    let last = out.find(o => o.v[0] !== '?')?.v;
    for (const o of out) {
      if (o.v[0] !== '?') { last = o.v; continue; }
      const v = o.v.slice(1); if (!last) { o.v = v; continue; }
      let y = +last.slice(0, 4); if (v.slice(5) < last.slice(5)) y++;
      o.v = DS.toDate(y + v.slice(4)) ? y + v.slice(4) : v;
    }
    return out;
  };

  const SWAP = { E: 'F', F: 'E', P: 'F', K: 'X', X: 'K', H: 'N', N: 'H', U: 'O', O: 'D', D: 'O', C: 'G', G: 'C', I: 'L', L: 'I', T: 'I', B: 'R', R: 'B', M: 'N', V: 'Y', Y: 'V' };
  const typo = c => { for (let i = 0; i < 3; i++) { const x = SWAP[c[i]]; if (!x) continue; const t = c.slice(0, i) + x + c.slice(i + 1); if (US[t] || OTHER.includes(t)) return t; } return ''; };
  const airports = t => {
    const out = [];
    for (const m of t.matchAll(/\b([A-Z]{3})\b/g)) {
      const c = m[1], after = t.slice(m.index + 3, m.index + 16);
      if (['SAT', 'SUN', 'WED', 'THU', 'FRI', 'TUE', 'MON'].includes(c) && t[m.index - 1] !== '(' && /^,?\s+\d{1,2}\b/.test(after)) continue;
      if (c === 'SAN' && /^\s+(FRANCISCO|JOSE|ANTONIO|BERNARDINO|JUAN)/.test(after)) continue;
      if (c === 'LAS' && !/^\s*(\)|VEGAS|\s*[-–>]|\s*$|\s+\d)/.test(after) && !/\(\s*$/.test(t.slice(0, m.index))) continue;
      if (US[c] || OTHER.includes(c) || (t[m.index - 1] === '(' && t[m.index + 3] === ')')) { out.push({ pos: m.index, c, us: !!US[c] }); continue; }
      // Ảnh chụp hay bị đọc nhầm một chữ (JFK -> JEK): thử đổi các chữ dễ nhầm
      const fixd = typo(c); if (fixd) out.push({ pos: m.index, c: fixd, us: !!US[fixd] });
    }
    return out;
  };
  const flights = t => [...t.matchAll(/\b([A-Z]{2}|[A-Z]\d|\d[A-Z])\s?-?\s?(\d{2,4})\b/g)]
    // Mã hãng dạng chữ+số chỉ nhận khi có thật (tránh đọc nhầm QR702 thành R702)
    .filter(m => /^[A-Z]{2}$/.test(m[1]) ? !/^(NO|TO|AT|ON|IN|OF|PM|AM|NY|TX|FL|WA|OR|BY|UP)$/.test(m[1]) : /^(B6|5J|3K|9C|7C|8M|G3|U2|W6|5X|3U|9W|6E|2P|4U|8L|7L|K6|9G|3S|D7|J2|5W)$/.test(m[1]))
    .map(m => ({ pos: m.index, v: m[1] + m[2] }));

  // Tách chặng bay: hai sân bay liền nhau, kèm số hiệu và ngày gần đó
  DS.parseTicket = text => {
    const t = fold(text), ap = airports(t), fl = flights(t), dt = DS.findDates(t), segs = [];
    // Cách 1: mỗi dòng có 2 sân bay là một chặng
    let off = 0;
    for (const line of t.split('\n')) {
      const lo = off, hi = off + line.length; off = hi + 1;
      const a = ap.filter(x => x.pos >= lo && x.pos < hi); const b = a.find(x => x.c !== a[0]?.c);
      if (!b) continue;
      let ds = dt.filter(x => x.pos >= lo && x.pos < hi); const f = fl.find(x => x.pos >= lo && x.pos < a[0].pos) || fl.find(x => x.pos >= lo && x.pos < hi);
      let dep = ds.filter(x => x.pos < b.pos)[0] || ds[0], arr = ds.filter(x => x.pos > b.pos).pop() || dep;
      // Ngày nằm ở dòng phía trên (kiểu vé Qatar, Emirates...): ngày đầu là ngày đi, ngày cuối là ngày đến
      if (!ds.length) { const up = dt.filter(x => x.pos < lo && x.pos >= lo - 220).filter((x, _, arr2) => t.lastIndexOf('\n', x.pos) === t.lastIndexOf('\n', arr2[arr2.length - 1].pos)); if (up.length) { dep = up[0]; arr = up[up.length - 1]; } }
      const sg = { from: a[0].c, to: b.c, flight: f?.v || '', dep: dep?.v || '', arr: arr?.v || '' };
      if ((dep || f) && !segs.some(x => x.from === sg.from && x.to === sg.to && (x.flight === sg.flight || !sg.flight) && (x.dep === sg.dep || !sg.dep))) segs.push(sg);
    }
    // Cách 2 (nếu cách 1 không ra): hai sân bay đứng gần nhau
    for (let i = 0; !segs.length && i < ap.length - 1; i++) {
      const a = ap[i], b = ap[i + 1];
      if (a.c === b.c || b.pos - a.pos > 260) continue;
      const near = (list, lo, hi) => list.filter(x => x.pos >= lo && x.pos <= hi);
      const f = near(fl, a.pos - 160, b.pos).sort((x, y) => Math.abs(x.pos - a.pos) - Math.abs(y.pos - a.pos))[0];
      const ds = near(dt, a.pos - 180, b.pos + 160);
      if (!ds.length && !f) continue;
      const dep = ds.filter(x => x.pos <= b.pos)[0] || ds[0], arr = ds.filter(x => x.pos > b.pos - 5).pop() || dep;
      const s = { from: a.c, to: b.c, flight: f?.v || '', dep: dep?.v || '', arr: arr?.v || '' };
      if (!segs.some(x => x.from === s.from && x.to === s.to && x.flight === s.flight && x.dep === s.dep)) segs.push(s);
      i++;
    }
    const inb = segs.find(s => US[s.to] && !US[s.from]) || segs.find(s => US[s.to]);
    const outb = [...segs].reverse().find(s => US[s.from] && !US[s.to] && (!inb || s !== inb));
    const f = {};
    if (inb) { f.arrDate = inb.arr || inb.dep; f.arrCity = US[inb.to]; if (inb.flight) f.arrFlight = inb.flight; }
    if (outb) { f.depDate = outb.dep; f.depCity = US[outb.from]; if (outb.flight) f.depFlight = outb.flight; }
    if (f.arrDate && f.depDate && f.depDate < f.arrDate) { delete f.depDate; }
    if (inb || outb) f.plans = 'Y';
    return { kind: 'ticket', segs, f, places: inb ? [US[inb.to]] : [] };
  };

  const STATE = () => DS.STATES;
  const stateCode = s => { const t = fold(s).trim(); return STATE().find(([c, n]) => c === t || n === t)?.[0] || ''; };
  const HOTEL = /\b(HOTEL|INN|SUITES|RESORT|MOTEL|LODGE|HOSTEL|MARRIOTT|HILTON|HYATT|SHERATON|WESTIN|HAMPTON|BEST WESTERN|COURTYARD|RESIDENCE|CASINO|AIRBNB|APARTMENT|HOMESTAY)\b/;
  DS.parseHotel = text => {
    const lines = String(text || '').split(/\n/).map(s => DS.ascii(s).replace(/\s+/g, ' ').trim()).filter(Boolean);
    const t = fold(text), dt = DS.findDates(t), f = {};
    const after = (re, skip) => { const m = re.exec(t); if (!m) return null; return dt.find(d => d.pos >= m.index && d.pos - m.index < 160 && d !== skip) || null; };
    // "Check-in  Check-out" cùng một dòng, hai ngày ở dòng dưới: ngày đầu là nhận phòng, ngày sau là trả phòng
    const ciD = after(/CHECK[- ]?IN|NHAN PHONG|ARRIVAL DATE|NGAY DEN/), coD = after(/CHECK[- ]?OUT|TRA PHONG|DEPARTURE DATE|NGAY DI/, ciD);
    let ci = ciD?.v || '', co = coD?.v || '';
    if (ci && co && co < ci) [ci, co] = [co, ci];
    // Địa chỉ Mỹ: "123 Main St, Los Angeles, CA 90012" (có thể nằm trên 2-3 dòng)
    const states = STATE().map(([c, n]) => `${c}|${n.replace(/ /g, '\\s')}`).join('|');
    const re = new RegExp(`(\\d{1,6}\\s[A-Z0-9.#'&/ -]{3,60}?),\\s*([A-Z.' -]{2,30}?),\\s*(${states})\\s*,?\\s*(\\d{5})(?:-\\d{4})?`, 'i');
    let addr = null, at = -1;
    for (let i = 0; i < lines.length && !addr; i++) for (const n of [1, 2, 3]) {
      const m = re.exec(lines.slice(i, i + n).join(', ')); if (m) { addr = m; at = i; break; }
    }
    // Không có ZIP: "155 East 50th Street, Midtown East, New York (NY)"
    const re2 = new RegExp(`(\\d{1,6}\\s[A-Z0-9.#' -]{2,50}?\\b(?:STREET|ST|AVENUE|AVE|ROAD|RD|BOULEVARD|BLVD|DRIVE|DR|WAY|LANE|LN|PLACE|PL|COURT|CT|PARKWAY|PKWY|HIGHWAY|HWY|BROADWAY|SQUARE|SQ)\\b\\.?)\\s*,\\s*(?:([A-Z.' -]{2,30}?)\\s*,\\s*)?([A-Z.' -]{2,30}?)\\s*(?:\\(\\s*([A-Z]{2})\\s*\\)|,\\s*(${states})\\b)`, 'i');
    for (let i = 0; i < lines.length && !addr; i++) {
      const m = re2.exec(lines[i]); if (m && stateCode(m[4] || m[5])) { addr = [m[0], m[1], m[3], m[4] || m[5], '']; at = i; }
    }
    if (addr) {
      Object.assign(f, { stayAddr: addr[1].trim().toUpperCase(), stayCity: addr[2].trim().toUpperCase(), stayState: stateCode(addr[3]) });
      if (addr[4]) f.stayZip = addr[4];
      Object.assign(f, { pocAddr: f.stayAddr, pocCity: f.stayCity, pocState: f.stayState, pocRel: 'O' }); if (f.stayZip) f.pocZip = f.stayZip;
    }
    // Tên khách sạn: dòng có chữ Hotel/Inn/..., ưu tiên dòng gần địa chỉ
    const cand = lines.map((l, i) => ({ l, i })).filter(x => HOTEL.test(x.l.toUpperCase()) && x.l.length <= 70 && !/BOOKING\.COM|AGODA|EXPEDIA|TRAVELOKA|HOTELS\.COM|TRIP\.COM|@|HTTP/i.test(x.l) && !/^\d/.test(x.l));
    const best = cand.sort((a, b) => Math.abs((a.i - at) + .5) - Math.abs((b.i - at) + .5))[0];
    let name = best?.l.replace(/^(HOTEL NAME|PROPERTY|KHACH SAN|TEN KHACH SAN|CHO NGHI)\s*:\s*/i, '')
      .replace(/^([^A-Za-z]+|[A-Za-z][^A-Za-z\s]+\s+)/, ''); // bỏ ký tự rác do logo, sao...
    // Tên bị xuống dòng: "The Fifty Sonesta Hotel New" + "York"
    const nx = best && lines[best.i + 1];
    if (name && nx && /^[A-Z][a-z]+( [A-Z][a-z]+)?$/.test(nx)) name += ' ' + nx;
    if (name) f.pocOrg = name.toUpperCase().slice(0, 33).trim();
    const ph = (at >= 0 ? lines.slice(Math.max(0, at - 3), at + 6).join(' ') : lines.join(' ')).match(/(?:\+?1[\s.-]?)?\(?\b(\d{3})\)?[\s.-](\d{3})[\s.-](\d{4})\b/);
    if (ph) f.pocPhone = ph[1] + ph[2] + ph[3];
    return { kind: 'hotel', f, checkIn: ci, checkOut: co, places: f.stayCity ? [f.stayCity] : [] };
  };

  // Gộp kết quả từ nhiều file: ngày theo vé máy bay, thiếu thì lấy ngày nhận/trả phòng
  DS.mergeTravel = results => {
    const f = {}, places = [], notes = [], guess = {};
    const tk = results.filter(r => r.kind === 'ticket'), ht = results.filter(r => r.kind === 'hotel');
    tk.forEach(r => Object.entries(r.f).forEach(([k, v]) => { if (!f[k]) f[k] = v; }));
    ht.forEach(r => {
      Object.entries(r.f).forEach(([k, v]) => { if (!f[k]) f[k] = v; });
      if (!f.arrDate && r.checkIn) { f.arrDate = r.checkIn; f.plans = 'Y'; notes.push('Ngày đến lấy theo ngày nhận phòng.'); }
      if (!f.depDate && r.checkOut) { f.depDate = r.checkOut; f.plans = 'Y'; guess.depDate = true; notes.push('Chưa có vé chiều về nên ngày rời Mỹ chỉ là gợi ý theo ngày trả phòng, mặc định không chọn. Tích nếu bạn muốn dùng.'); }
    });
    if (tk.length && !f.arrDate) notes.push('Chưa thấy chặng bay vào Mỹ. Nếu vé chiều đi nằm ở file/ảnh khác, hãy chọn thêm file đó.');
    if (tk.length && !f.depDate) notes.push('Chưa thấy chặng bay rời Mỹ. Nếu vé chiều về nằm ở file/ảnh khác, hãy chọn thêm file đó.');
    if (f.plans === 'Y' && !f.arrCity && f.stayCity) { f.arrCity = f.stayCity; }
    if (f.plans === 'Y' && !f.depCity && f.arrCity && f.depDate) { f.depCity = f.arrCity; if (guess.depDate) guess.depCity = true; }
    results.forEach(r => r.places.forEach(p => { if (p && !places.includes(p)) places.push(p); }));
    return { f, places, segs: tk.flatMap(r => r.segs), notes, optional: guess };
  };

  // Đoán loại giấy: vé máy bay hay đặt phòng
  DS.parseTravelText = text => {
    const t = fold(text);
    const hotel = /CHECK[- ]?IN|NHAN PHONG|RESERVATION|BOOKING CONFIRMATION|XAC NHAN DAT PHONG|ROOM|PHONG/.test(t) && HOTEL.test(t);
    const ticket = DS.parseTicket(text), h = hotel ? DS.parseHotel(text) : null;
    return [ticket.segs.length ? ticket : null, h].filter(Boolean);
  };
})();
