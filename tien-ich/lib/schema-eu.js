// Bộ câu hỏi visa Schengen ngắn hạn (du lịch, thăm thân, công tác) cho form khách khai.
// Theo mẫu đơn chung (Harmonised application form, Phụ lục I Bộ luật Thị thực, bản 2020), đánh số 1–32.
// Các khóa trùng với form DS-160 (surname, given, dob, sex, nid, pptNum...) để dùng chung chức năng đọc căn cước / hộ chiếu.
(() => {
  const F = (k, t, vi, en, o) => Object.assign({ k, t, vi, en }, o);
  const Y = k => d => d[k] === 'Y';
  const REQ = { req: 1 };
  const country = (k, vi, en, o) => F(k, 'country', vi, en, o);
  const yn = (k, vi, en, o) => F(k, 'yn', vi, en, Object.assign({ req: 1 }, o));
  const SCH = [['AT', 'Áo'], ['BE', 'Bỉ'], ['BG', 'Bulgaria'], ['HR', 'Croatia'], ['CZ', 'Séc'], ['DK', 'Đan Mạch'], ['EE', 'Estonia'], ['FI', 'Phần Lan'], ['FR', 'Pháp'], ['DE', 'Đức'], ['GR', 'Hy Lạp'], ['HU', 'Hungary'], ['IS', 'Iceland'], ['IT', 'Ý'], ['LV', 'Latvia'], ['LI', 'Liechtenstein'], ['LT', 'Litva'], ['LU', 'Luxembourg'], ['MT', 'Malta'], ['NL', 'Hà Lan'], ['NO', 'Na Uy'], ['PL', 'Ba Lan'], ['PT', 'Bồ Đào Nha'], ['RO', 'Romania'], ['SK', 'Slovakia'], ['SI', 'Slovenia'], ['ES', 'Tây Ban Nha'], ['SE', 'Thụy Điển'], ['CH', 'Thụy Sĩ']];
  const works = d => ['E', 'S', 'G'].includes(d.occ);

  DS.SECTIONS = [
    { id: 'start', vi: 'Chuyến đi', f: [
      F('dest', 'sel', 'Nước đến chính (ở lâu nhất)', '25. Member State of main destination', { req: 1, opts: SCH, hint: 'Nộp hồ sơ ở đại sứ quán nước này. Nếu ở các nước bằng nhau, chọn nước đến đầu tiên.' }),
      F('otherDests', 'list', 'Các nước khác sẽ đến trong khối Schengen (nếu có)', 'Other Member States of destination', { row: [F('c', 'sel', 'Nước', 'Country', { req: 1, opts: SCH })] }),
      F('firstEntry', 'sel', 'Nước nhập cảnh đầu tiên', '26. Member State of first entry', { req: 1, opts: SCH, hint: 'Nước có sân bay bạn hạ cánh đầu tiên trong khối Schengen' }),
      F('arrDate', 'date', 'Ngày dự định đến khối Schengen', '30. Intended date of arrival of the first intended stay', REQ),
      F('depDate', 'date', 'Ngày dự định rời khối Schengen', 'Intended date of departure', REQ),
      F('entries', 'sel', 'Số lần nhập cảnh xin cấp', '27. Number of entries requested', { req: 1, opts: [['1', 'Một lần'], ['2', 'Hai lần'], ['M', 'Nhiều lần']] }),
      F('purpose', 'sel', 'Mục đích chuyến đi', '23. Purpose(s) of the journey', { req: 1, opts: [['T', 'Du lịch'], ['F', 'Thăm gia đình / bạn bè'], ['B', 'Công tác'], ['C', 'Văn hóa'], ['SP', 'Thể thao'], ['O', 'Công vụ'], ['M', 'Chữa bệnh'], ['ST', 'Học tập ngắn hạn'], ['X', 'Khác']] }),
      F('purposeMore', 'area', 'Mô tả thêm về chuyến đi', '24. Additional information on purpose of stay', { hint: 'Ví dụ: du lịch Pháp – Ý – Thụy Sĩ 14 ngày theo tour; thăm con đang học ở Berlin.' }),
      yn('prints', 'Bạn đã từng lấy vân tay khi xin visa Schengen chưa?', '28. Fingerprints collected previously for the purpose of applying for a Schengen visa'),
      F('printsDate', 'date', 'Ngày lấy vân tay (nếu biết)', 'Date, if known', { show: Y('prints') }),
      F('printsVisa', 'raw', 'Số visa Schengen cũ (nếu biết)', 'Visa sticker number, if known', { show: Y('prints'), max: 20 }),
      yn('prevVisa', 'Trong 3 năm qua bạn đã có visa Schengen chưa?', 'Schengen visas issued during the past three years'),
      F('prevVisas', 'list', 'Visa Schengen đã có', 'Previous Schengen visas', { show: Y('prevVisa'), req: 1, row: [F('c', 'sel', 'Nước cấp', 'Issued by', { req: 1, opts: SCH }), F('from', 'date', 'Có giá trị từ', 'Valid from', REQ), F('to', 'date', 'Đến', 'Valid until', REQ)] }),
    ] },
    { id: 'personal', vi: 'Thông tin cá nhân', f: [
      F('surname', 'name', 'Họ', '1. Surname (Family name)', { req: 1, max: 50, hint: 'Đúng như hộ chiếu' }),
      F('birthSurname', 'name', 'Họ khi sinh (nếu khác)', '2. Surname at birth (Former family name(s))', { max: 50 }),
      F('given', 'name', 'Tên đệm và tên', '3. First name(s) (Given name(s))', { req: 1, max: 50, hint: 'Đúng như hộ chiếu' }),
      F('dob', 'date', 'Ngày sinh', '4. Date of birth', REQ),
      F('pobCity', 'text', 'Nơi sinh (tỉnh / thành phố)', '5. Place of birth', { req: 1, max: 50, hint: 'Theo hộ chiếu, ví dụ: HA NOI' }),
      country('pobCountry', 'Nước nơi sinh', '6. Country of birth', REQ),
      country('nat', 'Quốc tịch hiện tại', '7. Current nationality', REQ),
      country('natBirth', 'Quốc tịch khi sinh (nếu khác)', 'Nationality at birth, if different'),
      F('othNats', 'list', 'Quốc tịch khác (nếu có)', 'Other nationalities', { row: [country('c', 'Nước', 'Country', REQ)] }),
      F('sex', 'sel', 'Giới tính', '8. Sex', { req: 1, opts: [['M', 'Nam'], ['F', 'Nữ']] }),
      F('marital', 'sel', 'Tình trạng hôn nhân', '9. Civil status', { req: 1, opts: [['S', 'Độc thân'], ['M', 'Đã kết hôn'], ['P', 'Đăng ký chung sống'], ['L', 'Ly thân'], ['D', 'Đã ly hôn'], ['W', 'Góa'], ['O', 'Khác']] }),
      F('guardian', 'area', 'Người giám hộ (chỉ khai nếu người xin dưới 18 tuổi)', '10. Parental authority / legal guardian (surname, first name, address, telephone, email, nationality)', { hint: 'Ghi họ tên, địa chỉ, điện thoại, email, quốc tịch của cha mẹ / người giám hộ' }),
      F('nid', 'raw', 'Số CCCD / căn cước', '11. National identity number', { req: 1, max: 20, hint: '12 số' }),
    ] },
    { id: 'ppt', vi: 'Hộ chiếu', f: [
      F('pptType', 'sel', 'Loại hộ chiếu', '12. Type of travel document', { req: 1, opts: [['O', 'Phổ thông'], ['D', 'Ngoại giao'], ['S', 'Công vụ'], ['X', 'Khác']] }),
      F('pptNum', 'raw', 'Số hộ chiếu', '13. Number of travel document', { req: 1, max: 20 }),
      F('pptIssue', 'date', 'Ngày cấp', '14. Date of issue', REQ),
      F('pptExp', 'date', 'Có giá trị đến', '15. Valid until', REQ),
      country('pptCountry', 'Nước cấp', '16. Issued by (country)', REQ),
      yn('euFam', 'Bạn có người thân là công dân EU, khu vực EEA hoặc Thụy Sĩ mà bạn đi thăm / đi cùng không?', '17. Personal data of the family member who is an EU, EEA or CH citizen', { hint: 'Chỉ chọn Có nếu người thân đó là công dân châu Âu (không tính người Việt có thẻ cư trú)' }),
      F('euSurname', 'name', 'Họ của người thân', 'Surname', { show: Y('euFam'), req: 1, max: 50 }),
      F('euGiven', 'name', 'Tên của người thân', 'First name(s)', { show: Y('euFam'), req: 1, max: 50 }),
      F('euDob', 'date', 'Ngày sinh', 'Date of birth', { show: Y('euFam'), req: 1 }),
      country('euNat', 'Quốc tịch', 'Nationality', { show: Y('euFam'), req: 1 }),
      F('euDoc', 'raw', 'Số hộ chiếu / CMND của người thân', 'Number of travel document or ID card', { show: Y('euFam'), max: 20 }),
      F('euRel', 'sel', 'Quan hệ với bạn', '18. Family relationship', { show: Y('euFam'), req: 1, opts: [['S', 'Vợ/chồng'], ['C', 'Con'], ['G', 'Cháu'], ['P', 'Cha/mẹ phụ thuộc'], ['R', 'Đăng ký chung sống'], ['O', 'Khác']] }),
    ] },
    { id: 'contact', vi: 'Địa chỉ và công việc', f: [
      F('homeAddr', 'text', 'Địa chỉ nhà (số nhà, đường, phường/xã, quận/huyện)', "19. Applicant's home address", { req: 1, max: 150 }),
      F('homeCity', 'text', 'Tỉnh / Thành phố', 'City', { req: 1, max: 50 }),
      country('homeCountry', 'Nước', 'Country', REQ),
      F('email', 'email', 'Email', 'E-mail address', REQ),
      F('phone', 'phone', 'Số điện thoại', 'Telephone number', REQ),
      yn('resOther', 'Bạn có đang cư trú ở nước khác ngoài nước mang quốc tịch không?', '20. Residence in a country other than the country of current nationality'),
      F('resPermit', 'raw', 'Số thẻ cư trú', 'Residence permit No.', { show: Y('resOther'), req: 1, max: 30 }),
      F('resExp', 'date', 'Thẻ có giá trị đến', 'Valid until', { show: Y('resOther'), req: 1 }),
      F('occ', 'sel', 'Nghề nghiệp hiện tại', '21. Current occupation', { req: 1, opts: [['E', 'Nhân viên công ty'], ['G', 'Công chức, viên chức'], ['S', 'Tự kinh doanh / chủ doanh nghiệp'], ['ST', 'Học sinh, sinh viên'], ['R', 'Nghỉ hưu'], ['H', 'Nội trợ'], ['U', 'Không có việc làm'], ['O', 'Khác']] }),
      F('occTitle', 'text', 'Chức vụ / công việc cụ thể', 'Job title', { show: works, req: 1, max: 60 }),
      F('empName', 'text', 'Tên công ty / cơ quan / trường', "22. Employer / educational establishment name", { show: d => works(d) || d.occ === 'ST', req: 1, max: 100 }),
      F('empAddr', 'text', 'Địa chỉ', 'Address', { show: d => works(d) || d.occ === 'ST', req: 1, max: 150 }),
      F('empPhone', 'phone', 'Điện thoại', 'Telephone number', { show: d => works(d) || d.occ === 'ST', req: 1 }),
    ] },
    { id: 'host', vi: 'Nơi ở và người mời', f: [
      F('hostType', 'sel', 'Ở châu Âu bạn sẽ ở đâu?', '30. Inviting person(s) / hotel(s) / temporary accommodation', { req: 1, opts: [['H', 'Khách sạn / chỗ ở thuê'], ['P', 'Nhà người mời (người thân, bạn bè)'], ['C', 'Do công ty / tổ chức mời sắp xếp']] }),
      F('hotels', 'list', 'Khách sạn / chỗ ở', 'Hotels or temporary accommodation', { show: d => d.hostType === 'H', req: 1, row: [F('name', 'text', 'Tên khách sạn', 'Name', { req: 1, max: 100 }), F('addr', 'text', 'Địa chỉ', 'Address', { req: 1, max: 150 }), F('phone', 'phone', 'Điện thoại', 'Telephone'), F('email', 'email', 'Email', 'E-mail')] }),
      F('hostName', 'name', 'Họ tên người mời', 'Surname and first name of the inviting person', { show: d => d.hostType === 'P', req: 1, max: 80 }),
      F('hostAddr', 'text', 'Địa chỉ người mời', 'Address', { show: d => d.hostType === 'P', req: 1, max: 150 }),
      F('hostPhone', 'phone', 'Điện thoại người mời', 'Telephone', { show: d => d.hostType === 'P', req: 1 }),
      F('hostEmail', 'email', 'Email người mời', 'E-mail', { show: d => d.hostType === 'P' }),
      F('hostRel', 'text', 'Quan hệ với bạn', 'Relationship', { show: d => d.hostType === 'P', req: 1, max: 40 }),
      F('orgName', 'text', 'Tên công ty / tổ chức mời', '31. Name of inviting company/organisation', { show: d => d.hostType === 'C' || d.purpose === 'B', req: d => d.hostType === 'C', max: 100 }),
      F('orgAddr', 'text', 'Địa chỉ công ty / tổ chức', 'Address', { show: d => d.hostType === 'C' || d.purpose === 'B', req: d => d.hostType === 'C', max: 150 }),
      F('orgPhone', 'phone', 'Điện thoại công ty', 'Telephone', { show: d => d.hostType === 'C' || d.purpose === 'B' }),
      F('orgContact', 'text', 'Người liên hệ ở công ty (họ tên, điện thoại, email)', 'Contact person in company/organisation', { show: d => d.hostType === 'C' || d.purpose === 'B', max: 150 }),
    ] },
    { id: 'money', vi: 'Chi phí chuyến đi', f: [
      F('payer', 'sel', 'Ai chi trả chi phí đi lại và ăn ở?', '32. Cost of travelling and living during the stay is covered', { req: 1, opts: [['A', 'Tự chi trả'], ['S', 'Người bảo lãnh (người mời, công ty, người thân)'], ['AS', 'Cả hai']] }),
      F('selfMeans', 'sel', 'Bạn tự chi bằng cách nào? (chọn cách chính)', 'by the applicant – means of support', { show: d => ['A', 'AS'].includes(d.payer), req: 1, opts: [['CA', 'Tiền mặt'], ['CC', 'Thẻ tín dụng'], ['PA', 'Đã trả trước chỗ ở'], ['PT', 'Đã trả trước vé đi lại'], ['TC', 'Séc du lịch'], ['O', 'Khác']] }),
      F('selfMore', 'text', 'Ghi thêm (nếu có nhiều cách)', 'Other', { show: d => ['A', 'AS'].includes(d.payer), max: 100 }),
      F('sponsorWho', 'text', 'Người bảo lãnh là ai', 'by a sponsor – specify', { show: d => ['S', 'AS'].includes(d.payer), req: 1, max: 100, hint: 'Ví dụ: người mời ở mục Nơi ở; công ty nơi tôi làm; con gái ở Đức' }),
      F('sponsorMeans', 'sel', 'Người bảo lãnh chi trả bằng cách nào? (chọn cách chính)', 'by a sponsor – means of support', { show: d => ['S', 'AS'].includes(d.payer), req: 1, opts: [['CA', 'Tiền mặt'], ['AP', 'Lo chỗ ở'], ['AL', 'Chi trả toàn bộ chi phí'], ['PT', 'Đã trả trước vé đi lại'], ['O', 'Khác']] }),
      F('tripCost', 'num', 'Tổng chi phí dự kiến (VND)', 'Estimated cost', { max: 14, hint: 'Không bắt buộc trên đơn, giúp người làm hồ sơ chuẩn bị chứng minh tài chính' }),
      F('savings', 'num', 'Tiền tiết kiệm sẽ chứng minh (VND)', 'Savings', { max: 14 }),
    ] },
  ];

  DS.FIELD = {};
  DS.SECTIONS.forEach(s => s.f.forEach(f => { DS.FIELD[f.k] = f; f.sec = s.id; }));

  DS.FORM = {
    id: 'schengen', name: 'visa Schengen', title: 'Visa Schengen · Ngắn hạn', heading: 'THÔNG TIN KHAI VISA SCHENGEN (NGẮN HẠN)',
    mark: 'SCHENGEN-JSON-v1', file: 'VisaSchengen', key: 'schengen-khach', share: 'Thông tin visa Schengen',
    scan: { id: ['personal', 'ppt', 'contact'], trip: [], visa: [] },
    check(d, add, D, now) {
      const F = DS.FIELD;
      if (D('arrDate') && D('arrDate') < now) add('err', F.arrDate, 'Ngày đến đã qua');
      if (D('arrDate') && D('depDate') && D('depDate') < D('arrDate')) add('err', F.depDate, 'Ngày rời phải sau ngày đến');
      if (D('arrDate') && D('depDate') && (D('depDate') - D('arrDate')) / 864e5 + 1 > 90) add('err', F.depDate, 'Visa Schengen ngắn hạn chỉ cho ở tối đa 90 ngày');
      const exp = D('pptExp'), dep = D('depDate');
      if (exp && dep && exp < new Date(dep.getFullYear(), dep.getMonth() + 3, dep.getDate())) add('err', F.pptExp, 'Hộ chiếu phải còn hạn ít nhất 3 tháng sau ngày rời khối Schengen');
      if (D('pptIssue') && D('pptIssue') < new Date(now.getFullYear() - 10, now.getMonth(), now.getDate())) add('err', F.pptIssue, 'Hộ chiếu phải được cấp trong vòng 10 năm');
      if (d.dob && D('dob') && (now - D('dob')) / 31557600000 < 18 && !d.guardian) add('warn', F.guardian, 'Người xin dưới 18 tuổi: cần khai người giám hộ');
    },
  };
})();
