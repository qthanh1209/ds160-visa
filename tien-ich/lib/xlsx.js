// Đọc và ghi .xlsx không cần thư viện ngoài.
(() => {
  const dec = new TextDecoder(), enc = new TextEncoder();
  async function unzip(buf) {
    const b = new Uint8Array(buf), v = new DataView(buf); let e = b.length - 22;
    while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('File không phải .xlsx hợp lệ');
    const n = v.getUint16(e + 10, true); let p = v.getUint32(e + 16, true); const out = {};
    for (let i = 0; i < n; i++) {
      const method = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), full = v.getUint32(p + 24, true);
      const nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), off = v.getUint32(p + 42, true);
      const name = dec.decode(b.subarray(p + 46, p + 46 + nl));
      if (full > 60e6) throw new Error('File Excel quá lớn');
      const st = off + 30 + v.getUint16(off + 26, true) + v.getUint16(off + 28, true), data = b.subarray(st, st + size);
      out[name] = async () => dec.decode(method ? await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer() : data);
      p += 46 + nl + xl + cl;
    }
    return out;
  }
  const xml = s => new DOMParser().parseFromString(s, 'application/xml');
  const tags = (n, t) => [...n.getElementsByTagNameNS('*', t)];
  // Phần <rPh> là phiên âm, không phải nội dung ô.
  const textOf = n => tags(n, 't').filter(t => t.parentNode.localName !== 'rPh').map(t => t.textContent).join('');

  DS.readXlsx = async buf => {
    const z = await unzip(buf); if (!z['xl/workbook.xml']) throw new Error('File không phải .xlsx hợp lệ');
    const ss = z['xl/sharedStrings.xml'] ? tags(xml(await z['xl/sharedStrings.xml']()), 'si').map(textOf) : [];
    const rel = {}; tags(xml(await z['xl/_rels/workbook.xml.rels']()), 'Relationship').forEach(r => { rel[r.getAttribute('Id')] = r.getAttribute('Target').replace(/^\/?(xl\/)?/, 'xl/'); });
    const sheets = [];
    for (const s of tags(xml(await z['xl/workbook.xml']()), 'sheet')) {
      const id = s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') || s.getAttribute('r:id');
      if (!z[rel[id]]) continue;
      const rows = [];
      tags(xml(await z[rel[id]]()), 'row').forEach(r => {
        const row = { n: +r.getAttribute('r') };
        tags(r, 'c').forEach(c => {
          const t = c.getAttribute('t'), raw = tags(c, 'v')[0]?.textContent;
          let val = t === 's' ? ss[+raw] : t === 'inlineStr' ? textOf(c) : raw;
          if (val == null || val === '') return;
          if (!t || t === 'n') val = Number(val); // ô số: ngày tháng, số điện thoại, zip
          row[(c.getAttribute('r') || '').replace(/\d/g, '')] = val;
        });
        rows.push(row);
      });
      sheets.push({ name: s.getAttribute('name'), rows });
    }
    return sheets;
  };

  const T = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = b => { let c = ~0; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
  function zip(files) {
    const parts = [], cen = []; let off = 0;
    for (const [name, text] of files) {
      const n = enc.encode(name), d = enc.encode(text), h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46)), k = crc(d);
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 0x21, true); h.setUint32(14, k, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true);
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x800, true); c.setUint16(14, 0x21, true); c.setUint32(16, k, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, n.length, true); c.setUint32(42, off, true);
      parts.push(h, n, d); cen.push(c, n); off += 30 + n.length + d.length;
    }
    const size = cen.reduce((a, x) => a + x.byteLength, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...cen, e], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  const esc = s => String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // rows: [{ a, b, s }], s là số thứ tự kiểu: 0 thường, 1 tiêu đề mục, 2 tiêu đề lớn
  const sheet = (rows, w) => `<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="1" width="${w[0]}" customWidth="1"/><col min="2" max="2" width="${w[1]}" customWidth="1"/></cols><sheetData>${rows.map((r, i) => `<row r="${i + 1}">${[['A', r.a], ['B', r.b]].filter(x => x[1] != null && x[1] !== '').map(([c, v]) => `<c r="${c}${i + 1}" s="${r.s || 0}" t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`).join('')}</row>`).join('')}</sheetData></worksheet>`;

  const MARKS = ['DS160-JSON-v1', 'AU600-JSON-v1', 'UKVISIT-JSON-v1', 'SCHENGEN-JSON-v1', 'CHINA-JSON-v1', 'KOREA-JSON-v1', 'CANADA-JSON-v1', 'NZVISIT-JSON-v1'];
  const mark = () => DS.FORM?.mark || 'DS160-JSON-v1';
  DS.profileToXlsx = d => {
    const show = (f, o) => {
      const v = o[f.k]; if (v == null || v === '') return '';
      if (f.t === 'yn') return v === 'Y' ? 'Có' : 'Không';
      if (f.t === 'chk') return v ? 'Đúng' : '';
      if (f.t === 'date') return DS.showDate(v);
      if (f.opts || f.t === 'country' || f.t === 'state') return DS.optText(f, v);
      return v;
    };
    const rows = [{ a: DS.FORM?.heading || 'THÔNG TIN KHAI DS-160', b: [d.surname, d.given].filter(Boolean).join(' '), s: 2 }];
    DS.SECTIONS.forEach(s => {
      rows.push({ a: s.vi, b: ' ', s: 1 });
      s.f.filter(f => DS.visible(f, d)).forEach(f => {
        if (f.t !== 'list') return rows.push({ a: f.vi, b: show(f, d) });
        (d[f.k] || []).forEach((r, i) => f.row.filter(g => DS.visible(g, d, r)).forEach(g => rows.push({ a: `${f.vi} #${i + 1} – ${g.vi}`, b: show(g, r) })));
      });
    });
    const json = JSON.stringify(d).replace(/[\ud800-\udfff]/g, c => '\\u' + c.charCodeAt(0).toString(16)), data = [{ a: mark() }];
    for (let i = 0; i < json.length; i += 8000) data.push({ a: json.slice(i, i + 8000) });
    const ct = 'application/vnd.openxmlformats-officedocument.spreadsheetml.', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', H = '<?xml version="1.0" encoding="UTF-8"?>';
    return zip([
      ['[Content_Types].xml', `${H}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${ct}sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${ct}worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="${ct}worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${ct}styles+xml"/></Types>`],
      ['_rels/.rels', `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', `${H}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${R}"><sheets><sheet name="Thông tin" sheetId="1" r:id="rId1"/><sheet name="DS160_DATA" sheetId="2" state="hidden" r:id="rId2"/></sheets></workbook>`],
      ['xl/_rels/workbook.xml.rels', `${H}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
      ['xl/styles.xml', `${H}<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="3"><font><sz val="11"/><name val="SVN-Jeko"/></font><font><b/><sz val="13"/><name val="SVN-Jeko"/></font><font><b/><sz val="18"/><name val="SVN-Jeko"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDCE8E4"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf fontId="2" applyFont="1"/></cellXfs></styleSheet>`],
      ['xl/worksheets/sheet1.xml', sheet(rows, [62, 58])],
      ['xl/worksheets/sheet2.xml', sheet(data, [40, 10])],
    ]);
  };
  // Trả dữ liệu nếu file do form khách khai xuất ra, ngược lại null.
  DS.profileFromSheets = sheets => {
    const s = sheets.find(x => MARKS.includes(x.rows[0]?.A)); if (!s) return null;
    if (s.rows[0].A !== mark()) throw new Error(s.rows[0].A === 'DS160-JSON-v1' ? 'Đây là file của form visa Mỹ (DS-160). Hãy mở bằng tab Visa Mỹ.' : 'Đây là file của form visa nước khác. Hãy mở bằng đúng tab của nước đó.');
    const d = JSON.parse(s.rows.slice(1).map(r => r.A).join(''));
    if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('Dữ liệu trong file bị hỏng');
    return d;
  };
})();
