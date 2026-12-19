// Nhập file Excel mẫu cũ (cột B = câu hỏi, cột C = trả lời).
// Dò theo nội dung câu hỏi, lần lượt từ trên xuống, nên chèn thêm dòng vẫn đọc đúng.
(() => {
  const VN_COUNTRY = { 'viet nam': 'VTNM', 'my': 'USA', 'hoa ky': 'USA', 'usa': 'USA', 'us': 'USA', 'campuchia': 'CBDA', 'cam pu chia': 'CBDA', 'thai lan': 'THAI', 'thai': 'THAI', 'nhat ban': 'JPN', 'nhat': 'JPN', 'han quoc': 'KOR', 'han': 'KOR', 'korea': 'KOR', 'south korea': 'KOR', 'trung quoc': 'CHIN', 'dai loan': 'TWAN', 'hong kong': 'HNK', 'hongkong': 'HNK', 'ma cao': 'MAC', 'macao': 'MAC', 'lao': 'LAOS', 'phi luat tan': 'PHIL', 'uc': 'ASTL', 'phap': 'FRAN', 'duc': 'GER', 'anh': 'GRBR', 'uk': 'GRBR', 'england': 'GRBR', 'y': 'ITLY', 'tay ban nha': 'SPN', 'ha lan': 'NETH', 'bi': 'BELG', 'thuy si': 'SWTZ', 'nga': 'RUS', 'an do': 'IND', 'tho nhi ky': 'TRKY', 'dubai': 'UAE', 'bali': 'IDSA', 'myanmar': 'BURM', 'sing': 'SING', 'malay': 'MLAS' };
  const country = s => { const t = DS.fold(s).replace(/[.,;:()]/g, '').trim(); return VN_COUNTRY[t] || DS.COUNTRIES.find(c => DS.fold(c[1]) === t)?.[0] || ''; };
  DS.findCountry = country;
  const state = s => { const t = DS.fold(s); return DS.STATES.find(x => DS.fold(x[1]) === t || x[0].toLowerCase() === t)?.[0] || ''; };
  const yesno = s => /^(khong|chua|no|none|n\/a)\b/.test(DS.fold(s)) ? 'N' : /^(co|roi|yes|da tung|da)\b/.test(DS.fold(s)) ? 'Y' : '';
  const serial = n => { const t = new Date(Date.UTC(1899, 11, 30) + Math.round(n) * 864e5); return DS.makeDate(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()); };
  const date = v => {
    if (typeof v === 'number') return v > 1900 && v < 2100 ? `${v}--` : serial(v);
    const s = DS.fold(v); let m;
    if ((m = s.match(/(\d{1,2})\s*[\/.\-]\s*(\d{1,2})\s*[\/.\-]\s*(\d{4})/))) return DS.makeDate(m[3], m[2], m[1]);
    if ((m = s.match(/(\d{1,2})\s*[\/.\-]\s*(\d{4})/))) return DS.makeDate(m[2], m[1]);
    if ((m = s.match(/\b(19|20)\d{2}\b/))) return `${m[0]}--`;
    return '';
  };
  DS.parseDate = date;
  const pick = rules => s => { const t = DS.fold(s); return rules.find(([re]) => re.test(t))?.[1] || ''; };
  const rel = pick([[/^(vo|chong|vo ?[\/-]? ?chong|spouse|vc)$/, 'S'], [/^(cha|me|bo|ba|ma)( (ruot|de))?$/, 'P'], [/^con( (trai|gai|ruot))?$/, 'C'], [/^ban\b|ban be/, 'F'], [/dong nghiep|doi tac/, 'B'], [/\b(anh|chi|em|co|chu|cau|di|duong|mo|thim|bac|ho hang|ong|ba|chau|cha|me|bo|ma|con|vo|chong)\b/, 'R'], [/./, 'O']]);
  const status = pick([[/quoc tich|cong dan|citizen/, 'S'], [/\bpr\b|thuong tru|the xanh|green/, 'C'], [/du lich|du hoc|visa/, 'P'], [/./, 'O']]);
  const str = v => String(v).trim();

  DS.importOldTemplate = sheets => {
    const sh = sheets.map(s => ({ s, n: s.rows.filter(r => /surname|given name|quoc tich/.test(DS.fold(r.B))).length })).sort((a, b) => b.n - a.n)[0];
    if (!sh || sh.n < 3) throw new Error('Không nhận ra mẫu: cần cột B là câu hỏi, cột C là câu trả lời');
    const rows = sh.s.rows.filter(r => r.B != null).map(r => ({ n: r.n, q: DS.fold(r.B), v: r.C }));
    const d = {}, notes = [];
    const note = (k, msg, lvl = 'warn') => notes.push({ k, msg, lvl, sec: DS.FIELD[k]?.sec });

    const set = (k, fn) => (v, n) => { const x = fn ? fn(v) : str(v); if (x) d[k] = x; else note(k, `Dòng ${n}: không hiểu câu trả lời “${str(v)}”`); };
    const tx = k => set(k), dt = k => (v, n) => {
      d[k] = date(v);
      if (!d[k]) { delete d[k]; note(k, `Dòng ${n}: không đọc được ngày “${str(v)}”`); }
    };
    const yn = (k, ek) => (v, n) => {
      const a = yesno(v);
      if (a) { d[k] = a; if (a === 'Y' && ek && str(v).length > 4) d[ek] = str(v); }
      else if (ek) { d[k] = 'Y'; d[ek] = str(v); } else note(k, `Dòng ${n}: không hiểu “${str(v)}”, cần Có hoặc Không`);
    };
    const addr = k => v => { d[k] = [d[k], str(v)].filter(Boolean).join(', '); };
    const row = (lk, i, k, fn) => (v, n) => { const L = d[lk] = d[lk] || []; const x = fn ? fn(v) : str(v); (L[i] = L[i] || {})[k] = x; if (!x) note(lk, `Dòng ${n}: không hiểu “${str(v)}”`); };
    const extra = (yk, lk) => v => {
      const a = yesno(v); const L = str(v).split(/[\n,;]+/).map(s => s.replace(/^\s*(co|có)\s*:?/i, '').trim()).filter(Boolean);
      if (a === 'N') d[yk] = 'N'; else if (L.length) { d[yk] = 'Y'; d[lk] = L.map(x => ({ v: x })); } else if (a) d[yk] = a;
    };
    const social = p => v => { const a = yesno(v); if (a === 'N') return; (d.socials = d.socials || []).push({ p, h: DS.handle(v) }); d.hasSocial = 'Y'; };
    const birth = (dk, usk, who) => (v, n) => {
      d[dk] = date(v);
      if (/qua doi|mat|chet/.test(DS.fold(v))) { d[usk] = d[usk] || 'N'; note(usk, `${who} đã qua đời theo dòng ${n}, nên câu “có ở Mỹ không” được đặt là Không`); }
      if (!d[dk]) note(dk, `Dòng ${n}: không đọc được ngày “${str(v)}”`);
      else if (!DS.toDate(d[dk])) note(dk, `Dòng ${n} chỉ có “${str(v)}”. Hỏi lại ngày đầy đủ, hoặc tích “Không biết ngày sinh”`);
    };

    const M = [
      ['select a location', (v, n) => { const t = DS.fold(v); d.location = /ha noi|hanoi/.test(t) ? 'HAN' : /hcm|ho chi minh|sai gon/.test(t) ? 'HCM' : ''; if (!/lanh su|dai su|consulate|embassy/.test(t)) note('location', `Dòng ${n} ghi “${str(v)}”, đây không phải nơi phỏng vấn visa Mỹ. Đang chọn theo thành phố, hãy xác nhận`); }],
      ['surname (ho)', tx('surname')], ['given name (ten)', tx('given')], ['full name in native', tx('native')],
      ['ever used other names', (v, n) => { const a = yesno(v); d.othNames = a || 'Y'; if (d.othNames === 'Y') note('aliases', `Dòng ${n} ghi “${str(v)}”. Nhập họ và tên khác vào danh sách`); }],
      ['telecode', yn('telecode')],
      ['sex (', set('sex', pick([[/^(nu|female|f)\b/, 'F'], [/^(nam|male|m)\b/, 'M']]))],
      ['marital status', set('marital', pick([[/ly hon|divorc/, 'D'], [/ly than/, 'L'], [/goa|widow/, 'W'], [/doc than|chua ket hon|single/, 'S'], [/ket hon|married|co (vo|chong)/, 'M']]))],
      ['date of birth', dt('dob')],
      ['place of birth', v => { const p = str(v).split(','); const c = country(p[p.length - 1]); if (c && p.length > 1) { d.pobCountry = c; p.pop(); } d.pobCity = city(p.join(',').trim()); }],
      ['nationality (quoc tich)', set('nat', country)],
      ['other nationality', (v, n) => { if (yesno(v) === 'N') { d.othNat = 'N'; return; } const c = country(v); d.othNat = 'Y'; d.othNats = [{ c }]; note('othNats', `Dòng ${n} có quốc tịch khác “${str(v)}”. Bổ sung thông tin hộ chiếu nước đó`); }],
      ['national identification number', tx('nid')], ['social security number', v => { if (yesno(v) !== 'N') d.ssn = str(v); }], ['taxpayer id', v => { if (yesno(v) !== 'N') d.tax = str(v); }],
      ['purpose of trip', set('purpose', pick([[/cong tac|b1(?!\s*\/?\s*b2)/, 'B1-CF'], [/du lich|tham|b1|b2|tour/, 'B1-B2']]))],
      ['specific travel plans', yn('plans')],
      ['date of arrival in u.s', dt('arrDate')], ['arrival flight', tx('arrFlight')], ['arrival city', tx('arrCity')],
      ['date of departure from u.s', dt('depDate')], ['departure flight', tx('depFlight')], ['departure city', tx('depCity')],
      ...[1, 2, 3, 4, 5].map((x, i) => ['dia diem 0' + x, row('places', i, 'v')]),
      ['address where you will stay'], ['street address (line 1)', addr('stayAddr')], ['street address (line 2)', addr('stayAddr')], ['city', tx('stayCity')], ['state', set('stayState', state)], ['zip', tx('stayZip')],
      ['person/entity paying', (v, n) => { const t = DS.fold(v); d.payer = /ban than|tu tuc|toi|self/.test(t) ? 'S' : /cong ty/.test(t) ? 'P' : 'O'; if (d.payer !== 'S') note('payer', `Dòng ${n} ghi người trả là “${str(v)}”. Bổ sung thông tin người trả chi phí`); }],
      ['quan he giua ban va nguoi tra', v => { d.payerRel = rel(v); }],
      ['persons traveling with you', v => { d.hasComp = yesno(v) === 'N' ? 'N' : 'Y'; }],
      ['part of a group', yn('group')],
      ...[0, 1, 2].flatMap(i => [['surnames of person traveling', row('comps', i, 'surname')], ['given names of person traveling', row('comps', i, 'given')], ['relationship with person', row('comps', i, 'rel', rel)]]),
      ['ever been in the u.s', yn('beenUS')], ['ever been issued a u.s', yn('hadVisa')], ['ever been refused', yn('refused', 'refusedExpl')], ['explain', v => { if (d.refused === 'Y') d.refusedExpl = str(v); }], ['immigrant petition', yn('petition', 'petitionExpl')],
      ['home address'], ['street address (line 1)', addr('homeAddr')], ['street address (line 2)', addr('homeAddr')], ['city', v => { d.homeCity = city(v); }], ['state/province', tx('homeState')], ['postal', tx('homeZip')], ['country/region', set('homeCountry', country)],
      ['primary phone', tx('phone')], ['secondary phone', tx('phone2')], ['work phone', tx('phoneWork')], ['any other phone numbers', extra('othPhone', 'othPhones')],
      ['email address', tx('email')], ['any other email', extra('othEmail', 'othEmails')],
      ['do you have a social media', yn('hasSocial')], ['facebook', social('FCBK')], ['instagram', social('INST')], ['mang xa hoi khac', (v, n) => apps(v, n)], ['presence on any other websites', (v, n) => apps(v, n)],
      ['passport/travel document type', set('pptType', pick([[/thuong|pho thong|regular/, 'R'], [/cong vu|official/, 'O'], [/ngoai giao|diplomat/, 'D'], [/./, 'T']]))],
      ['passport/travel document number', tx('pptNum')], ['country/authority that issued', set('pptCountry', country)], ['where was the passport', v => { d.pptCity = city(v); if (d.pptCountry === 'VTNM') d.pptInCountry = 'VTNM'; }],
      ['issuance date', dt('pptIssue')], ['expiration date', dt('pptExp')], ['ever lost a passport', yn('lostPpt')],
      ['contact person or organization'], ['surnames', tx('pocSurname')], ['given names', tx('pocGiven')], ['organization name', tx('pocOrg')],
      ['relationship to you', set('pocRel', v => { const r = rel(v); return r === 'F' ? 'C' : r === 'P' || r === 'C' ? 'R' : r; })],
      ['u.s. street address', addr('pocAddr')], ['city', tx('pocCity')], ['state', set('pocState', state)], ['zip', tx('pocZip')], ['phone number', tx('pocPhone')], ['email address', tx('pocEmail')],
      ["father's full name"], ['surnames', tx('fSurname')], ['given names', tx('fGiven')], ['date of birth', birth('fDob', 'fUS', 'Cha')], ['father in the u.s', yn('fUS')],
      ["mother's full name"], ['surnames', tx('mSurname')], ['given names', tx('mGiven')], ['date of birth', birth('mDob', 'mUS', 'Mẹ')], ['mother in the u.s', yn('mUS')],
      ['immediate relatives', yn('immRel')], ['surnames', row('immRels', 0, 'surname')], ['given names', row('immRels', 0, 'given')], ['relationship to you', row('immRels', 0, 'type', pick([[/vo|chong/, 'S'], [/con/, 'C'], [/anh|chi|em/, 'B'], [/hon (phu|the)/, 'F']]))], ["relative's status", row('immRels', 0, 'status', status)],
      ['ten vo/ chong'], ['surnames', tx('spSurname')], ['given names', tx('spGiven')], ['date of birth', dt('spDob')], ['vo/chong ban co dang o my', (v, n) => { if (yesno(v) === 'Y') note('immRel', `Dòng ${n}: vợ/chồng đang ở Mỹ, phải khai trong phần người thân trực hệ ở Mỹ`); }],
      ['child full name', null], ['surnames', () => kid()], ['con ban co dang o my', (v, n) => { if (yesno(v) === 'Y') note('immRel', `Dòng ${n}: con đang ở Mỹ, phải khai trong phần người thân trực hệ ở Mỹ`); }],
      ['present employer', tx('emp')], ['street address (line 1)', addr('empAddr')], ['street address (line 2)', addr('empAddr')], ['city', v => { d.empCity = city(v); }], ['state/province', tx('empState')], ['postal', tx('empZip')], ['phone number', tx('empPhone')], ['country/region', set('empCountry', country)],
      ['start date', dt('empStart')], ['monthly income', v => { d.salary = String(v).replace(/\D/g, ''); }], ['briefly describe', tx('duties')],
      ['were you previously employed', yn('prevEmp')],
      ['employer name', row('prevEmps', 0, 'name')], ['employer street', row('prevEmps', 0, 'aAddr')], ['city', row('prevEmps', 0, 'aCity', v => city(v))], ['state/province', row('prevEmps', 0, 'aState')], ['postal', row('prevEmps', 0, 'aZip')], ['country/region', row('prevEmps', 0, 'c', country)], ['phone number', row('prevEmps', 0, 'phone')], ['job title', row('prevEmps', 0, 'title')], ["supervisor's surname", row('prevEmps', 0, 'supS')], ["supervisor's given", row('prevEmps', 0, 'supG')], ['employment date from', row('prevEmps', 0, 'from', date)], ['employment date to', row('prevEmps', 0, 'to', date)], ['briefly describe', row('prevEmps', 0, 'duties')],
      ['educational institutions', yn('educ')],
      ['name of institution', row('educs', 0, 'name')], ['street address', row('educs', 0, 'aAddr')], ['city', row('educs', 0, 'aCity', v => city(v))], ['state/province', row('educs', 0, 'aState')], ['country/region', row('educs', 0, 'c', country)], ['course of study', row('educs', 0, 'course')], ['attendance from', row('educs', 0, 'from', date)], ['attendance to', row('educs', 0, 'to', date)],
      ['clan or tribe', yn('clan', 'clanName')],
      ['list of languages', v => { d.langs = str(v).split(/[,;\n]+/).map(s => s.trim()).filter(Boolean).map(x => ({ v: DS.lang(x) })); }],
      ['traveled to any countries', trips],
      ['charitable organization', (v) => { const a = yesno(v); d.org = a || 'Y'; if (!a) d.orgs = [{ v: str(v) }]; }],
      ['specialized skills', yn('skills', 'skillsExpl')], ['served in the military', yn('mil')], ['paramilitary', yn('insurgent', 'insurgentExpl')],
      ...[['communicable disease', 'secDisease'], ['physical disorder', 'secDisorder'], ['drug abuser', 'secDrug'], ['arrested or convicted', 'secArrest'], ['controlled substances', 'secSubstance'], ['prostitution', 'secProstitution'], ['money laundering', 'secLaundering'], ['ever committed or conspired to commit a human trafficking', 'secTrafficking'], ['knowingly aided', 'secAssistTraffic'], ['spouse, son, or daughter', 'secTraffickRel'], ['espionage', 'secEspionage'], ['terrorist activities while', 'secTerror'], ['financial assistance', 'secTerrorSupport']].map(([s, k]) => [s, yn(k, k + 'Expl')]),
    ];
    function city(v) { const t = DS.fold(v).replace(/\./g, ' ').replace(/\s+/g, ' ').trim(); return /^(tp )?(hcm|ho chi minh)( city)?$|^sai gon$|^tphcm$/.test(t) ? 'HO CHI MINH CITY' : /^(tp )?ha noi$|^hanoi$/.test(t) ? 'HANOI' : str(v); }
    function apps(v, n) {
      if (yesno(v) === 'N') { if (!d.othSocials) d.othSocial = 'N'; return; }
      str(v).split(/[\n;]+/).forEach(s => { const m = s.match(/^\s*([^:]{2,30}?)\s*[:\-]\s*(.+)$/); if (m) { (d.othSocials = d.othSocials || []).push({ p: m[1].trim(), h: DS.handle(m[2]) }); d.othSocial = 'Y'; } else if (s.trim()) note('othSocials', `Dòng ${n}: nhập tay mạng xã hội “${s.trim()}”`); });
    }
    function kid() { note('immRel', 'File có khai con. DS-160 chỉ hỏi về con nếu con đang ở Mỹ'); }
    function trips(v, n) {
      if (yesno(v) === 'N' && str(v).length < 12) { d.traveled = 'N'; return; }
      const cut = new Date(); cut.setFullYear(cut.getFullYear() - 5); const got = [];
      str(v).split(/\n+/).map(s => s.trim()).filter(Boolean).forEach(line => {
        const names = line.replace(/\d{1,2}\s*[\/.]\s*\d{1,2}\s*[\/.]\s*\d{4}|\d{1,2}\s*[\/.]\s*\d{4}|\b(19|20)\d{2}\b/g, '').split(/[,:;\-–()+]+/).map(s => s.trim()).filter(s => /\p{L}/u.test(s) && !/^(co|tu|den|nam|thang)$/.test(DS.fold(s)));
        const ds = (line.match(/\d{1,2}\s*[\/.]\s*\d{1,2}\s*[\/.]\s*\d{4}/g) || []).map(x => DS.toDate(date(x))).filter(Boolean), last = ds[ds.length - 1];
        if (!names.length) return;
        names.forEach(x => {
          const c = country(x);
          if (!c) return note('countries', `Dòng ${n}: không nhận ra nước “${x}”, hãy chọn tay`);
          if (last && last < cut) return note('countries', `Bỏ ${DS.COUNTRIES.find(y => y[0] === c)[1]} (${line}) vì đã quá 5 năm`);
          if (!got.includes(c)) got.push(c);
        });
      });
      if (got.length) { d.traveled = 'Y'; d.countries = got.map(c => ({ c })); } else note('traveled', `Dòng ${n}: kiểm tra lại, không còn nước nào trong 5 năm gần đây`);
    }

    // Câu hỏi trong phần phụ (địa chỉ, họ tên...) lặp lại nhiều lần nên phải dò đúng thứ tự.
    let p = 0; const missing = [];
    for (const [key, fn] of M) {
      let i = p; while (i < rows.length && !rows[i].q.includes(key)) i++;
      if (i === rows.length) { missing.push(key); continue; }
      p = i + 1; const r = rows[i];
      if (fn && r.v != null && str(r.v)) fn(r.v, r.n);
    }
    if (missing.length) note('surname', `Không tìm thấy ${missing.length} câu hỏi của mẫu chuẩn trong file (${missing.slice(0, 4).join('; ')}...). Kiểm tra kỹ các phần còn trống`, 'err');

    ['places', 'comps', 'immRels'].forEach(k => { if (d[k]) d[k] = d[k].filter(Boolean); });
    if (!d.plans && (d.arrDate || d.depDate)) d.plans = 'Y';
    if (d.comps?.length) d.hasComp = 'Y';
    if (d.prevEmp === 'N') delete d.prevEmps;
    if (d.othSocial === 'N') delete d.othSocials;
    if (!d.salary && d.duties) {
      const m = d.duties.match(/(\d{1,3}(?:[.,]\d{3}){2,})\s*(?:vnd|đ|đồng|dong)?/i);
      if (m) { d.salary = m[1].replace(/\D/g, ''); note('salary', `Lấy thu nhập ${m[1]} từ phần mô tả công việc, hãy xác nhận`); }
    }
    return { d, notes };
  };
})();
