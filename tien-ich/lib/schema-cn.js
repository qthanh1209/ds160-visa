// Bộ câu hỏi visa Trung Quốc (du lịch L, thăm thân Q/S, công tác M) cho form khách khai.
// Theo các phần của đơn online COVA (China Online Visa Application): thông tin cá nhân, loại visa, công việc,
// học vấn, gia đình, hành trình, lịch sử đi Trung Quốc, câu hỏi khác.
// Các khóa trùng với form DS-160 (surname, given, dob, sex, nid, pptNum...) để dùng chung chức năng đọc căn cước / hộ chiếu.
(() => {
  const F = (k, t, vi, en, o) => Object.assign({ k, t, vi, en }, o);
  const Y = k => d => d[k] === 'Y';
  const REQ = { req: 1 };
  const country = (k, vi, en, o) => F(k, 'country', vi, en, o);
  const yn = (k, vi, en, o) => F(k, 'yn', vi, en, Object.assign({ req: 1 }, o));
  const expl = (k, o) => F(k + 'Expl', 'area', 'Ghi rõ chi tiết', 'Give details', Object.assign({ show: Y(k), req: 1 }, o));
  const works = d => ['E', 'G', 'S'].includes(d.occ);
  const married = d => d.marital === 'M';
  const parent = (p, vi) => [
    F(p + 'Name', 'name', `Họ tên ${vi}`, `${vi === 'cha' ? "Father's" : "Mother's"} name`, { req: 1, max: 80 }),
    country(p + 'Nat', `Quốc tịch ${vi}`, 'Nationality', REQ),
    F(p + 'Dob', 'date', `Ngày sinh ${vi}`, 'Date of birth', { hint: 'Không nhớ ngày thì nhập năm' }),
    F(p + 'Job', 'text', `Nghề nghiệp ${vi}`, 'Occupation', { req: 1, max: 60, hint: 'Đã mất thì ghi ĐÃ MẤT' }),
    yn(p + 'InCN', `${vi[0].toUpperCase() + vi.slice(1)} có đang ở Trung Quốc không?`, 'Is he/she in China?'),
  ];

  DS.SECTIONS = [
    { id: 'start', vi: 'Loại visa và chuyến đi', f: [
      F('vtype', 'sel', 'Loại visa', 'Type of visa', { req: 1, opts: [['L', 'L – Du lịch'], ['M', 'M – Công tác, thương mại'], ['Q2', 'Q2 – Thăm người thân là công dân / thường trú nhân TQ'], ['S2', 'S2 – Thăm người thân đang làm việc / học ở TQ'], ['F', 'F – Giao lưu, khảo sát, hội thảo'], ['X', 'Khác']] }),
      F('entries', 'sel', 'Số lần nhập cảnh', 'Number of entries', { req: 1, opts: [['1', 'Một lần'], ['2', 'Hai lần'], ['M', 'Nhiều lần']] }),
      F('stayDays', 'num', 'Thời gian ở lâu nhất mỗi lần (ngày)', 'Longest intended stay in China per entry (days)', { req: 1, max: 3 }),
      F('arrDate', 'date', 'Ngày dự định đến Trung Quốc', 'Intended date of arrival', REQ),
      F('arrCity', 'text', 'Thành phố đến đầu tiên', 'City of arrival', { req: 1, max: 40, hint: 'Ví dụ: BEIJING, SHANGHAI, GUANGZHOU, KUNMING' }),
      F('arrFlight', 'raw', 'Số hiệu chuyến bay / tàu đến (nếu có)', 'Arrival flight / train number', { max: 15 }),
      F('depDate', 'date', 'Ngày dự định rời Trung Quốc', 'Intended date of departure', REQ),
      F('depCity', 'text', 'Thành phố rời đi', 'City of departure', { req: 1, max: 40 }),
      F('itin', 'list', 'Lịch trình ở Trung Quốc', 'Itinerary in China', { req: 1, hint: 'Mỗi thành phố một dòng, theo thứ tự', row: [F('from', 'date', 'Từ ngày', 'Date of arrival', REQ), F('to', 'date', 'Đến ngày', 'Date of departure', REQ), F('city', 'text', 'Tỉnh / thành phố', 'City', { req: 1, max: 40 }), F('addr', 'text', 'Địa chỉ nơi ở (khách sạn)', 'Address', { req: 1, max: 150 })] }),
      F('payer', 'sel', 'Ai chi trả chuyến đi?', 'Who will pay for this trip?', { req: 1, opts: [['SELF', 'Tự chi trả'], ['ORG', 'Công ty / tổ chức'], ['P', 'Người khác']] }),
      F('payerInfo', 'text', 'Tên, quan hệ, địa chỉ của người / đơn vị chi trả', 'Name, relationship, address', { show: d => d.payer && d.payer !== 'SELF', req: 1, max: 200 }),
    ] },
    { id: 'personal', vi: 'Thông tin cá nhân', f: [
      F('surname', 'name', 'Họ', 'Surname', { req: 1, max: 50, hint: 'Đúng như hộ chiếu' }),
      F('given', 'name', 'Tên đệm và tên', 'Given names', { req: 1, max: 50, hint: 'Đúng như hộ chiếu' }),
      F('cnName', 'text', 'Tên chữ Hán (nếu có)', 'Name in Chinese', { max: 20, hint: 'Không có thì bỏ trống' }),
      yn('othNames', 'Bạn từng dùng tên khác không?', 'Have you ever had other names?'),
      F('othNameList', 'text', 'Tên khác', 'Other names', { show: Y('othNames'), req: 1, max: 100 }),
      F('sex', 'sel', 'Giới tính', 'Gender', { req: 1, opts: [['M', 'Nam'], ['F', 'Nữ']] }),
      F('dob', 'date', 'Ngày sinh', 'Date of birth', REQ),
      F('marital', 'sel', 'Tình trạng hôn nhân', 'Marital status', { req: 1, opts: [['M', 'Đã kết hôn'], ['D', 'Đã ly hôn'], ['S', 'Độc thân'], ['W', 'Góa'], ['O', 'Khác']] }),
      country('pobCountry', 'Nước nơi sinh', 'Country of birth', REQ),
      F('pobProv', 'text', 'Tỉnh / thành phố nơi sinh', 'Province / City of birth', { req: 1, max: 50, hint: 'Theo hộ chiếu, ví dụ: HA NOI' }),
      country('nat', 'Quốc tịch hiện tại', 'Current nationality', REQ),
      yn('othNat', 'Bạn có hoặc từng có quốc tịch khác không?', 'Do you have / have you ever had any other nationality?'),
      F('othNats', 'list', 'Quốc tịch khác', 'Other nationalities', { show: Y('othNat'), req: 1, row: [country('c', 'Nước', 'Country', REQ), F('pp', 'raw', 'Số hộ chiếu nước đó (nếu có)', 'Passport number', { max: 20 })] }),
      yn('prOther', 'Bạn có quyền thường trú ở nước khác không?', 'Do you have permanent residence in any other country?'),
      country('prCountry', 'Nước thường trú', 'Country', { show: Y('prOther'), req: 1 }),
      F('nid', 'raw', 'Số CCCD / căn cước', 'National identity card number', { req: 1, max: 20, hint: '12 số' }),
    ] },
    { id: 'ppt', vi: 'Hộ chiếu', f: [
      F('pptType', 'sel', 'Loại hộ chiếu', 'Passport type', { req: 1, opts: [['O', 'Phổ thông'], ['D', 'Ngoại giao'], ['S', 'Công vụ'], ['X', 'Khác']] }),
      F('pptNum', 'raw', 'Số hộ chiếu', 'Passport number', { req: 1, max: 20 }),
      country('pptCountry', 'Nước cấp', 'Country of issue', REQ),
      F('pptPlace', 'text', 'Nơi cấp', 'Place of issue', { req: 1, max: 60, hint: 'Ví dụ: HA NOI / CUC QUAN LY XUAT NHAP CANH' }),
      F('pptIssue', 'date', 'Ngày cấp', 'Date of issue', REQ),
      F('pptExp', 'date', 'Ngày hết hạn', 'Expiration date', REQ),
    ] },
    { id: 'work', vi: 'Công việc và học vấn', f: [
      F('occ', 'sel', 'Nghề nghiệp hiện tại', 'Current occupation', { req: 1, opts: [['E', 'Nhân viên công ty'], ['G', 'Công chức, viên chức nhà nước'], ['S', 'Tự kinh doanh / chủ doanh nghiệp'], ['ST', 'Học sinh, sinh viên'], ['R', 'Nghỉ hưu'], ['H', 'Nội trợ'], ['U', 'Không có việc làm'], ['MED', 'Nhà báo, phóng viên'], ['MIL', 'Quân đội, công an'], ['O', 'Khác']] }),
      F('empName', 'text', 'Tên công ty / cơ quan / trường', 'Employer / school', { show: d => works(d) || ['ST', 'MED', 'MIL'].includes(d.occ), req: 1, max: 100 }),
      F('empAddr', 'text', 'Địa chỉ', 'Address', { show: d => works(d) || ['ST', 'MED', 'MIL'].includes(d.occ), req: 1, max: 150 }),
      F('empPhone', 'phone', 'Điện thoại', 'Phone', { show: d => works(d) || ['MED', 'MIL'].includes(d.occ), req: 1 }),
      F('empPos', 'text', 'Chức vụ', 'Position', { show: d => works(d) || ['MED', 'MIL'].includes(d.occ), req: 1, max: 60 }),
      F('empBoss', 'text', 'Họ tên và số điện thoại người quản lý trực tiếp', 'Name and phone of supervisor', { show: d => works(d) || ['MED', 'MIL'].includes(d.occ), req: 1, max: 100 }),
      F('empPay', 'num', 'Thu nhập mỗi tháng (VND)', 'Monthly income', { show: d => works(d) || ['MED', 'MIL'].includes(d.occ), max: 12 }),
      F('occOther', 'text', 'Ghi rõ nghề nghiệp', 'Specify', { show: d => d.occ === 'O', req: 1, max: 60 }),
      F('jobs', 'list', 'Quá trình làm việc 5 năm gần đây (nếu đã đổi việc)', 'Work experience in the past five years', { row: [F('from', 'date', 'Từ', 'From', REQ), F('to', 'date', 'Đến', 'To', REQ), F('name', 'text', 'Tên công ty', 'Employer', { req: 1, max: 100 }), F('addr', 'text', 'Địa chỉ', 'Address', { max: 150 }), F('pos', 'text', 'Chức vụ', 'Position', { req: 1, max: 60 })] }),
      F('edu', 'sel', 'Trình độ học vấn cao nhất', 'Highest education', { req: 1, opts: [['PG', 'Thạc sĩ / tiến sĩ'], ['U', 'Đại học / cao đẳng'], ['H', 'Trung học phổ thông'], ['M', 'Trung học cơ sở trở xuống'], ['V', 'Trung cấp, học nghề']] }),
      F('eduSchool', 'text', 'Tên trường', 'Name of school', { req: 1, max: 100 }),
      F('eduMajor', 'text', 'Ngành học', 'Major', { max: 60 }),
    ] },
    { id: 'family', vi: 'Liên lạc và gia đình', f: [
      F('homeAddr', 'text', 'Địa chỉ nhà hiện tại', 'Current home address', { req: 1, max: 150 }),
      F('homeCity', 'text', 'Tỉnh / Thành phố', 'City', { req: 1, max: 50 }),
      country('homeCountry', 'Nước', 'Country', REQ),
      F('phone', 'phone', 'Số di động', 'Mobile phone', REQ),
      F('email', 'email', 'Email', 'Email', REQ),
      F('spName', 'name', 'Họ tên vợ/chồng', "Spouse's full name", { show: married, req: 1, max: 80 }),
      country('spNat', 'Quốc tịch vợ/chồng', 'Nationality', { show: married, req: 1 }),
      F('spDob', 'date', 'Ngày sinh vợ/chồng', 'Date of birth', { show: married, req: 1 }),
      F('spPob', 'text', 'Nơi sinh vợ/chồng', 'Place of birth', { show: married, req: 1, max: 50 }),
      F('spJob', 'text', 'Nghề nghiệp vợ/chồng', 'Occupation', { show: married, req: 1, max: 60 }),
      F('spAddr', 'text', 'Địa chỉ vợ/chồng (nếu khác bạn)', 'Address', { show: married, max: 150 }),
      ...parent('f', 'cha'), ...parent('m', 'mẹ'),
      yn('kid', 'Bạn có con không?', 'Do you have children?'),
      F('kids', 'list', 'Các con', 'Children', { show: Y('kid'), req: 1, row: [F('name', 'name', 'Họ tên', 'Name', { req: 1, max: 80 }), country('nat', 'Quốc tịch', 'Nationality', REQ), F('dob', 'date', 'Ngày sinh', 'Date of birth', REQ), F('job', 'text', 'Nghề nghiệp', 'Occupation', { max: 60 })] }),
      yn('relCN', 'Bạn có người thân trực hệ (vợ/chồng, con, cha mẹ, anh chị em) đang ở Trung Quốc không?', 'Do you have immediate relatives in China?'),
      F('relsCN', 'list', 'Người thân ở Trung Quốc', 'Immediate relatives in China', { show: Y('relCN'), req: 1, row: [F('name', 'name', 'Họ tên', 'Name', { req: 1, max: 80 }), F('rel', 'text', 'Quan hệ', 'Relationship', { req: 1, max: 40 }), country('nat', 'Quốc tịch', 'Nationality', REQ), F('st', 'text', 'Đang ở TQ với tư cách gì (làm việc, học, định cư...)', 'Status in China', { req: 1, max: 60 })] }),
      F('emName', 'name', 'Người liên hệ khẩn cấp (họ tên)', 'Emergency contact name', { req: 1, max: 80 }),
      F('emRel', 'text', 'Quan hệ với bạn', 'Relationship', { req: 1, max: 40 }),
      F('emPhone', 'phone', 'Điện thoại', 'Phone', REQ),
    ] },
    { id: 'invite', vi: 'Người mời ở Trung Quốc', f: [
      yn('inviter', 'Bạn có người / đơn vị mời hoặc người liên hệ ở Trung Quốc không?', 'Inviter or contact in China'),
      F('invName', 'text', 'Tên người / đơn vị', 'Name', { show: Y('inviter'), req: 1, max: 100 }),
      F('invRel', 'text', 'Quan hệ với bạn', 'Relationship', { show: Y('inviter'), req: 1, max: 40 }),
      F('invPhone', 'phone', 'Điện thoại', 'Phone', { show: Y('inviter'), req: 1 }),
      F('invEmail', 'email', 'Email', 'Email', { show: Y('inviter') }),
      F('invAddr', 'text', 'Địa chỉ ở Trung Quốc', 'Address', { show: Y('inviter'), req: 1, max: 150 }),
    ] },
    { id: 'hist', vi: 'Lịch sử đi lại', f: [
      yn('beenCN', 'Bạn đã từng đến Trung Quốc chưa?', 'Have you ever been to China?'),
      F('cnVisits', 'list', 'Các lần đến Trung Quốc (gần nhất trước)', 'Previous visits to China', { show: Y('beenCN'), req: 1, row: [F('date', 'date', 'Ngày đến', 'Date of entry', REQ), F('cities', 'text', 'Các nơi đã đến', 'Places visited', { req: 1, max: 100 })] }),
      yn('cnVisa', 'Bạn đã từng được cấp visa Trung Quốc chưa?', 'Have you ever been issued a Chinese visa?'),
      F('cnVisaType', 'text', 'Loại visa gần nhất', 'Type of the last Chinese visa', { show: Y('cnVisa'), max: 10 }),
      F('cnVisaNum', 'raw', 'Số visa gần nhất', 'Visa number', { show: Y('cnVisa'), max: 20 }),
      F('cnVisaDate', 'date', 'Ngày cấp', 'Date of issue', { show: Y('cnVisa') }),
      F('cnVisaPlace', 'text', 'Nơi cấp', 'Place of issue', { show: Y('cnVisa'), max: 50 }),
      yn('cnPrints', 'Bạn đã từng lấy vân tay khi xin visa Trung Quốc chưa?', 'Have you ever had your fingerprints collected for a Chinese visa application?'),
      yn('cnRefused', 'Bạn đã từng bị từ chối visa Trung Quốc hoặc bị từ chối nhập cảnh Trung Quốc chưa?', 'Have you ever been refused a Chinese visa or denied entry into China?'), expl('cnRefused'),
      yn('cnCancel', 'Visa / giấy phép cư trú Trung Quốc của bạn đã từng bị hủy chưa?', 'Has your Chinese visa or residence permit ever been cancelled?'), expl('cnCancel'),
      yn('cnIllegal', 'Bạn đã từng nhập cảnh, ở quá hạn hoặc làm việc bất hợp pháp ở Trung Quốc chưa?', 'Have you ever entered China illegally, overstayed, or worked illegally?'), expl('cnIllegal'),
      yn('trips12', 'Trong 12 tháng qua bạn có đi nước nào khác không?', 'Have you traveled to any other countries in the last 12 months?'),
      F('trips12List', 'list', 'Các nước đã đi', 'Countries visited', { show: Y('trips12'), req: 1, row: [country('c', 'Nước', 'Country', REQ), F('date', 'date', 'Ngày đi', 'Date'), F('why', 'text', 'Mục đích', 'Purpose', { max: 40 })] }),
    ] },
    { id: 'sec', vi: 'Câu hỏi khác', note: 'Đây là lời khai có giá trị pháp lý. Đọc từng câu và tự trả lời; không có câu nào được chọn sẵn.', f: [
      yn('crime', 'Bạn đã từng có tiền án, tiền sự ở bất kỳ nước nào chưa?', 'Do you have any criminal record in China or any other country?'), expl('crime'),
      yn('health', 'Bạn có mắc bệnh tâm thần nghiêm trọng, lao phổi đang hoạt động hoặc bệnh truyền nhiễm nguy hiểm không?', 'Are you experiencing any serious mental disorder, active pulmonary tuberculosis or other infectious diseases that may cause serious public health hazards?'), expl('health'),
      yn('epidemic', 'Trong 30 ngày qua bạn có đến nước / vùng đang có dịch bệnh không?', 'Have you visited countries or territories where there is an epidemic in the last 30 days?'), expl('epidemic'),
      yn('skills', 'Bạn có kỹ năng chuyên môn về súng đạn, chất nổ, hạt nhân, sinh học, hóa học không?', 'Have you ever been trained or do you have any special skills in the field of firearms, explosives, nuclear devices, biological or chemical products?'), expl('skills'),
      yn('mil', 'Bạn đã từng phục vụ trong quân đội chưa?', 'Are you serving or have you ever served in the military?', { hint: 'Tính cả nghĩa vụ quân sự' }),
      F('milExpl', 'area', 'Quân chủng, cấp bậc, thời gian', 'Branch, rank, dates', { show: Y('mil'), req: 1 }),
      yn('paramil', 'Bạn đã từng tham gia lực lượng bán quân sự, dân quân vũ trang, nhóm nổi dậy hoặc tổ chức khủng bố chưa?', 'Have you ever served in or been a member of any paramilitary, militia, rebel or terrorist organization?'), expl('paramil'),
      yn('ngo', 'Bạn có làm việc hoặc tham gia tổ chức phi chính phủ, từ thiện, nghề nghiệp nào không?', 'Have you ever worked for or been a member of any professional, social or charitable organization?'), expl('ngo', { vi: 'Tên tổ chức, vai trò' }),
      F('declare', 'area', 'Điều gì khác bạn muốn khai thêm (nếu có)', 'Is there anything else you want to declare?'),
    ] },
  ];

  DS.FIELD = {};
  DS.SECTIONS.forEach(s => s.f.forEach(f => { DS.FIELD[f.k] = f; f.sec = s.id; }));

  DS.FORM = {
    id: 'china', name: 'visa Trung Quốc', title: 'Visa Trung Quốc · COVA', heading: 'THÔNG TIN KHAI VISA TRUNG QUỐC',
    mark: 'CHINA-JSON-v1', file: 'VisaTrungQuoc', key: 'china-khach', share: 'Thông tin visa Trung Quốc',
    scan: { id: ['personal', 'ppt', 'family'], trip: [], visa: [] },
    check(d, add, D, now) {
      const F = DS.FIELD;
      if (D('arrDate') && D('arrDate') < now) add('err', F.arrDate, 'Ngày đến Trung Quốc đã qua');
      if (D('arrDate') && D('depDate') && D('depDate') < D('arrDate')) add('err', F.depDate, 'Ngày rời phải sau ngày đến');
      const exp = D('pptExp'), arr = D('arrDate');
      if (exp && arr && exp < new Date(arr.getFullYear(), arr.getMonth() + 6, arr.getDate())) add('err', F.pptExp, 'Hộ chiếu phải còn hạn ít nhất 6 tháng tính từ ngày đến Trung Quốc');
      if (arr && D('depDate') && +d.stayDays && (D('depDate') - arr) / 864e5 > +d.stayDays + 1 && d.entries === '1') add('warn', F.stayDays, 'Số ngày ở ngắn hơn khoảng ngày đến – ngày rời');
      const dob = D('dob');
      ['f', 'm'].forEach(p => { const t = D(p + 'Dob'); if (t && dob && dob.getFullYear() - t.getFullYear() < 13) add('warn', F[p + 'Dob'], `Tuổi ${p === 'f' ? 'cha' : 'mẹ'} không hợp lý so với ngày sinh của khách`); });
    },
  };
})();
