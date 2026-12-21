// Bộ câu hỏi visa Hàn Quốc ngắn hạn (du lịch C-3-9, thăm thân C-3-1, công tác C-3-4...) cho form khách khai.
// Theo mẫu đơn xin cấp visa (사증발급신청서 – Visa Application Form, mẫu số 17 kèm Luật Quản lý xuất nhập cảnh), mục 1–11.
// Các khóa trùng với form DS-160 (surname, given, dob, sex, nid, pptNum...) để dùng chung chức năng đọc căn cước / hộ chiếu.
(() => {
  const F = (k, t, vi, en, o) => Object.assign({ k, t, vi, en }, o);
  const Y = k => d => d[k] === 'Y';
  const REQ = { req: 1 };
  const country = (k, vi, en, o) => F(k, 'country', vi, en, o);
  const yn = (k, vi, en, o) => F(k, 'yn', vi, en, Object.assign({ req: 1 }, o));
  const expl = (k, o) => F(k + 'Expl', 'area', 'Ghi rõ chi tiết', 'Give details', Object.assign({ show: Y(k), req: 1 }, o));
  const works = d => ['B', 'S', 'E', 'G'].includes(d.occ);
  const married = d => d.marital === 'M';
  const person = () => [F('name', 'name', 'Họ tên', 'Full name', { req: 1, max: 80 }), F('dob', 'date', 'Ngày sinh', 'Date of birth', REQ), country('nat', 'Quốc tịch', 'Nationality', REQ), F('rel', 'text', 'Quan hệ với bạn', 'Relationship', { req: 1, max: 40 })];

  DS.SECTIONS = [
    { id: 'start', vi: 'Chuyến đi', f: [
      F('purpose', 'sel', 'Mục đích chuyến đi', '9.1 Purpose of visit to Korea', { req: 1, opts: [['T', 'Du lịch'], ['F', 'Thăm gia đình / người thân / bạn bè'], ['MC', 'Họp, hội nghị'], ['MT', 'Du lịch chữa bệnh'], ['B', 'Công tác'], ['TR', 'Thương mại, đầu tư'], ['ST', 'Học tập, đào tạo ngắn hạn'], ['O', 'Khác']] }),
      F('purposeMore', 'text', 'Ghi rõ (nếu chọn Khác)', 'Specify', { show: d => d.purpose === 'O', req: 1, max: 100 }),
      F('stayDays', 'num', 'Dự định ở Hàn Quốc bao nhiêu ngày?', '9.2 Intended period of stay (days)', { req: 1, max: 3 }),
      F('arrDate', 'date', 'Ngày dự định nhập cảnh', '9.3 Intended date of entry', REQ),
      F('depDate', 'date', 'Ngày dự định rời Hàn Quốc', 'Intended date of departure', REQ),
      F('krAddr', 'text', 'Địa chỉ nơi ở tại Hàn Quốc (khách sạn, nhà người thân)', '9.4 Address in Korea', { req: 1, max: 150, hint: 'Ví dụ: LOTTE HOTEL SEOUL, 30 EULJI-RO, JUNG-GU, SEOUL' }),
      F('krPhone', 'phone', 'Điện thoại liên lạc tại Hàn Quốc', '9.5 Contact No. in Korea', { req: 1, hint: 'Số của khách sạn hoặc người thân' }),
      yn('withFam', 'Bạn có đi cùng người nhà không?', '9.9 Are you travelling to Korea with any family members?'),
      F('withFams', 'list', 'Người nhà đi cùng', 'Family members travelling with you', { show: Y('withFam'), req: 1, row: person() }),
      F('tripCost', 'num', 'Tổng chi phí dự kiến cho chuyến đi (USD)', '10.1 Estimated travel costs (USD)', { req: 1, max: 7, hint: 'Gồm vé máy bay, khách sạn, ăn uống. Ví dụ: 1500' }),
      F('payer', 'sel', 'Ai chi trả chuyến đi?', '10.2 Who will pay for your travel-related expenses?', { req: 1, opts: [['SELF', 'Tự chi trả'], ['P', 'Người khác / công ty']] }),
      F('payerName', 'text', 'Tên người / công ty chi trả', 'Name', { show: d => d.payer === 'P', req: 1, max: 100 }),
      F('payerRel', 'text', 'Quan hệ với bạn', 'Relationship to you', { show: d => d.payer === 'P', req: 1, max: 40 }),
      F('payerType', 'text', 'Hỗ trợ những gì', 'Type of support', { show: d => d.payer === 'P', req: 1, max: 100, hint: 'Ví dụ: vé máy bay, chỗ ở, toàn bộ chi phí' }),
      F('payerPhone', 'phone', 'Điện thoại', 'Contact No.', { show: d => d.payer === 'P', req: 1 }),
    ] },
    { id: 'personal', vi: 'Thông tin cá nhân', f: [
      F('surname', 'name', 'Họ', '1.1 Family name', { req: 1, max: 50, hint: 'Đúng như hộ chiếu' }),
      F('given', 'name', 'Tên đệm và tên', 'Given names', { req: 1, max: 50, hint: 'Đúng như hộ chiếu' }),
      F('hanja', 'text', 'Tên chữ Hán (nếu có)', '1.2 Chinese characters', { max: 20, hint: 'Không có thì bỏ trống' }),
      F('sex', 'sel', 'Giới tính', '1.3 Sex', { req: 1, opts: [['M', 'Nam'], ['F', 'Nữ']] }),
      F('dob', 'date', 'Ngày sinh', '1.4 Date of birth', REQ),
      country('nat', 'Quốc tịch', '1.5 Nationality', REQ),
      country('pobCountry', 'Nước nơi sinh', '1.6 Country of birth', REQ),
      F('nid', 'raw', 'Số CCCD / căn cước', '1.7 National identity No.', { req: 1, max: 20, hint: '12 số' }),
      yn('othNames', 'Bạn từng dùng tên khác để ra vào Hàn Quốc chưa?', '1.8 Have you ever used any other names to enter or depart Korea?'),
      F('othNameList', 'text', 'Tên đã dùng', 'Other names', { show: Y('othNames'), req: 1, max: 100 }),
      yn('othNat', 'Bạn có quốc tịch nước khác không?', '1.9 Are you a citizen of more than one country?'),
      F('othNats', 'list', 'Quốc tịch khác', 'Other nationalities', { show: Y('othNat'), req: 1, row: [country('c', 'Nước', 'Country', REQ)] }),
    ] },
    { id: 'ppt', vi: 'Hộ chiếu', f: [
      F('pptType', 'sel', 'Loại hộ chiếu', '3.1 Passport type', { req: 1, opts: [['R', 'Phổ thông'], ['D', 'Ngoại giao'], ['O', 'Công vụ'], ['X', 'Khác']] }),
      F('pptNum', 'raw', 'Số hộ chiếu', '3.2 Passport No.', { req: 1, max: 20 }),
      country('pptCountry', 'Nước cấp', '3.3 Country of passport', REQ),
      F('pptPlace', 'text', 'Nơi cấp', '3.4 Place of issue', { req: 1, max: 60, hint: 'Ví dụ: HA NOI hoặc CUC QUAN LY XUAT NHAP CANH' }),
      F('pptIssue', 'date', 'Ngày cấp', '3.5 Date of issue', REQ),
      F('pptExp', 'date', 'Ngày hết hạn', '3.6 Date of expiry', REQ),
      yn('othPpt', 'Bạn có hộ chiếu khác còn hạn không?', '3.7 Do you have any other valid passport?'),
      F('othPptNum', 'raw', 'Số hộ chiếu khác', 'Passport No.', { show: Y('othPpt'), req: 1, max: 20 }),
      country('othPptCountry', 'Nước cấp', 'Country of passport', { show: Y('othPpt'), req: 1 }),
      F('othPptExp', 'date', 'Ngày hết hạn', 'Date of expiry', { show: Y('othPpt'), req: 1 }),
    ] },
    { id: 'contact', vi: 'Liên lạc và gia đình', f: [
      F('homeAddr', 'text', 'Địa chỉ nhà ở Việt Nam', '4.1 Address in your home country', { req: 1, max: 150 }),
      F('homeCity', 'text', 'Tỉnh / Thành phố', 'City', { req: 1, max: 50 }),
      country('homeCountry', 'Nước', 'Country', REQ),
      F('curAddr', 'text', 'Nơi ở hiện tại (nếu khác địa chỉ trên)', '4.2 Current residential address', { max: 150 }),
      F('phone', 'phone', 'Số di động', '4.3 Cell phone No.', REQ),
      F('phoneHome', 'phone', 'Điện thoại bàn (nếu có)', '4.4 Telephone No.'),
      F('email', 'email', 'Email', '4.5 E-mail', REQ),
      F('emName', 'name', 'Người liên hệ khẩn cấp (họ tên)', '4.6 Emergency contact – full name', { req: 1, max: 80 }),
      country('emCountry', 'Nước của người đó', 'Country of residence', REQ),
      F('emPhone', 'phone', 'Điện thoại', 'Telephone No.', REQ),
      F('emRel', 'text', 'Quan hệ với bạn', 'Relationship to you', { req: 1, max: 40 }),
      F('marital', 'sel', 'Tình trạng hôn nhân', '5.1 Current marital status', { req: 1, opts: [['M', 'Đã kết hôn'], ['D', 'Đã ly hôn'], ['S', 'Chưa kết hôn']] }),
      F('spName', 'name', 'Họ tên vợ/chồng', '5.2 Spouse – full name', { show: married, req: 1, max: 80 }),
      F('spDob', 'date', 'Ngày sinh vợ/chồng', 'Date of birth', { show: married, req: 1 }),
      country('spNat', 'Quốc tịch vợ/chồng', 'Nationality', { show: married, req: 1 }),
      F('spAddr', 'text', 'Địa chỉ vợ/chồng', 'Residential address', { show: married, req: 1, max: 150, hint: 'Ở cùng thì ghi giống địa chỉ của bạn' }),
      F('spPhone', 'phone', 'Điện thoại vợ/chồng', 'Contact No.', { show: married, req: 1 }),
      yn('kid', 'Bạn có con không?', '5.3 Do you have children?'),
      F('kidCount', 'num', 'Số con', 'Number of children', { show: Y('kid'), req: 1, max: 2 }),
    ] },
    { id: 'work', vi: 'Học vấn và công việc', f: [
      F('edu', 'sel', 'Trình độ học vấn cao nhất', '6.1 Highest degree or level of education', { req: 1, opts: [['PG', 'Thạc sĩ / tiến sĩ'], ['U', 'Đại học (cử nhân)'], ['H', 'Trung học phổ thông'], ['O', 'Khác']] }),
      F('eduSchool', 'text', 'Tên trường', '6.2 Name of school', { req: 1, max: 100 }),
      F('eduPlace', 'text', 'Trường ở đâu (tỉnh / nước)', '6.3 Location of school', { req: 1, max: 60 }),
      F('occ', 'sel', 'Công việc hiện tại', '7.1 Current employment status', { req: 1, opts: [['B', 'Chủ doanh nghiệp'], ['S', 'Tự kinh doanh'], ['E', 'Nhân viên công ty'], ['G', 'Công chức, viên chức nhà nước'], ['ST', 'Học sinh, sinh viên'], ['R', 'Nghỉ hưu'], ['U', 'Không có việc làm'], ['O', 'Khác (nội trợ...)']] }),
      F('occOther', 'text', 'Ghi rõ', 'Specify', { show: d => d.occ === 'O', req: 1, max: 60 }),
      F('empName', 'text', 'Tên công ty / cơ quan / trường', '7.2 Company / institute / school name', { show: d => works(d) || d.occ === 'ST', req: 1, max: 100 }),
      F('empPos', 'text', 'Chức vụ / khóa học', 'Position / course', { show: d => works(d) || d.occ === 'ST', req: 1, max: 60 }),
      F('empAddr', 'text', 'Địa chỉ', 'Address', { show: d => works(d) || d.occ === 'ST', req: 1, max: 150 }),
      F('empPhone', 'phone', 'Điện thoại', 'Telephone No.', { show: d => works(d) || d.occ === 'ST', req: 1 }),
      F('empPay', 'num', 'Thu nhập mỗi tháng (VND)', 'Monthly income', { show: works, max: 12, hint: 'Giúp người làm hồ sơ chuẩn bị chứng minh tài chính' }),
    ] },
    { id: 'invite', vi: 'Người mời ở Hàn Quốc', f: [
      yn('inviter', 'Có ai (người hoặc công ty) mời bạn sang Hàn Quốc không?', '8.1 Do you have anyone sponsoring or inviting you for the visa?'),
      F('invName', 'text', 'Họ tên người mời / tên công ty', '8.2 Name of sponsor / company', { show: Y('inviter'), req: 1, max: 100 }),
      F('invId', 'raw', 'Ngày sinh hoặc số đăng ký kinh doanh', 'Date of birth / Business registration No.', { show: Y('inviter'), max: 20 }),
      F('invRel', 'text', 'Quan hệ với bạn', 'Relationship to you', { show: Y('inviter'), req: 1, max: 40 }),
      F('invAddr', 'text', 'Địa chỉ', 'Address', { show: Y('inviter'), req: 1, max: 150 }),
      F('invPhone', 'phone', 'Điện thoại', 'Phone No.', { show: Y('inviter'), req: 1 }),
      yn('famKR', 'Bạn có người nhà đang sống ở Hàn Quốc không?', '9.8 Do you have any family members staying in Korea?'),
      F('famKRList', 'list', 'Người nhà ở Hàn Quốc', 'Family members in Korea', { show: Y('famKR'), req: 1, row: person() }),
    ] },
    { id: 'hist', vi: 'Lịch sử đi lại', f: [
      yn('beenKR', 'Trong 5 năm qua bạn đã đến Hàn Quốc chưa?', '9.6 Have you travelled to Korea in the last 5 years?'),
      F('krTimes', 'num', 'Số lần', 'Number of times', { show: Y('beenKR'), req: 1, max: 2 }),
      F('krVisits', 'list', 'Lần gần nhất', 'Most recent visit', { show: Y('beenKR'), req: 1, row: [F('from', 'date', 'Từ ngày', 'From', REQ), F('to', 'date', 'Đến ngày', 'To', REQ), F('why', 'text', 'Mục đích', 'Purpose', { req: 1, max: 40 })] }),
      yn('beenOther', 'Ngoài Việt Nam, 5 năm qua bạn đã đi nước nào khác chưa?', '9.7 Have you travelled outside your country of residence, excluding Korea, in the last 5 years?'),
      F('otherVisits', 'list', 'Các chuyến đi nước ngoài', 'Trips abroad', { show: Y('beenOther'), req: 1, row: [country('c', 'Nước', 'Country', REQ), F('why', 'text', 'Mục đích', 'Purpose', { req: 1, max: 40 }), F('from', 'date', 'Từ ngày', 'From', REQ), F('to', 'date', 'Đến ngày', 'To', REQ)] }),
      yn('krRefused', 'Bạn đã từng bị từ chối visa Hàn Quốc chưa?', 'Have you ever been refused a Korean visa?'), expl('krRefused'),
      yn('krDenied', 'Bạn đã từng bị từ chối nhập cảnh hoặc bị trục xuất khỏi Hàn Quốc chưa?', 'Have you ever been denied entry or deported from Korea?'), expl('krDenied'),
      yn('krOverstay', 'Bạn đã từng ở quá hạn hoặc cư trú bất hợp pháp ở Hàn Quốc hay nước khác chưa?', 'Have you ever overstayed or stayed illegally in Korea or any other country?'), expl('krOverstay'),
      yn('crime', 'Bạn đã từng có tiền án ở bất kỳ nước nào chưa?', 'Have you ever been convicted of a crime in any country?'), expl('crime'),
    ] },
  ];

  DS.FIELD = {};
  DS.SECTIONS.forEach(s => s.f.forEach(f => { DS.FIELD[f.k] = f; f.sec = s.id; }));

  DS.FORM = {
    id: 'korea', name: 'visa Hàn Quốc', title: 'Visa Hàn Quốc · Ngắn hạn', heading: 'THÔNG TIN KHAI VISA HÀN QUỐC (NGẮN HẠN)',
    mark: 'KOREA-JSON-v1', file: 'VisaHanQuoc', key: 'korea-khach', share: 'Thông tin visa Hàn Quốc',
    scan: { id: ['personal', 'ppt', 'contact'], trip: [], visa: [] },
    check(d, add, D, now) {
      const F = DS.FIELD;
      if (D('arrDate') && D('arrDate') < now) add('err', F.arrDate, 'Ngày nhập cảnh đã qua');
      if (D('arrDate') && D('depDate') && D('depDate') < D('arrDate')) add('err', F.depDate, 'Ngày rời phải sau ngày nhập cảnh');
      if (D('arrDate') && D('depDate') && +d.stayDays && Math.abs((D('depDate') - D('arrDate')) / 864e5 + 1 - +d.stayDays) > 2) add('warn', F.stayDays, 'Số ngày ở không khớp với ngày nhập cảnh – ngày rời');
      if (+d.stayDays > 90) add('warn', F.stayDays, 'Visa ngắn hạn Hàn Quốc thường cho ở tối đa 90 ngày');
    },
  };
})();
