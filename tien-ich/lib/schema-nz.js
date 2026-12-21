// Bộ câu hỏi visa du lịch New Zealand (Visitor Visa) cho form khách khai.
// Theo các phần của đơn online Immigration New Zealand: chuyến đi, thông tin cá nhân, hộ chiếu, liên lạc,
// công việc và tài chính, người quen ở NZ, sức khỏe, lý lịch (character), lịch sử visa.
// Các khóa trùng với form DS-160 (surname, given, dob, sex, nid, pptNum...) để dùng chung chức năng đọc căn cước / hộ chiếu.
(() => {
  const F = (k, t, vi, en, o) => Object.assign({ k, t, vi, en }, o);
  const Y = k => d => d[k] === 'Y';
  const REQ = { req: 1 };
  const country = (k, vi, en, o) => F(k, 'country', vi, en, o);
  const yn = (k, vi, en, o) => F(k, 'yn', vi, en, Object.assign({ req: 1 }, o));
  const expl = (k, o) => F(k + 'Expl', 'area', 'Ghi rõ chi tiết (lúc nào, ở đâu, lý do)', 'Provide details', Object.assign({ show: Y(k), req: 1 }, o));
  const partner = d => ['M', 'P'].includes(d.marital);
  const emp = d => d.occ === 'E';
  const self = d => d.occ === 'S';

  DS.SECTIONS = [
    { id: 'start', vi: 'Chuyến đi', f: [
      F('purpose', 'sel', 'Mục đích chuyến đi', 'Main reason for your visit', { req: 1, opts: [['T', 'Du lịch'], ['F', 'Thăm gia đình / bạn bè'], ['B', 'Công tác'], ['M', 'Chữa bệnh'], ['O', 'Khác']] }),
      F('plans', 'area', 'Kế hoạch ở New Zealand', 'Tell us about your plans in New Zealand', { req: 1, hint: 'Ví dụ: du lịch Auckland, Rotorua, Queenstown 12 ngày cùng gia đình.' }),
      F('arrDate', 'date', 'Ngày dự định đến New Zealand', 'Intended date of arrival', REQ),
      F('depDate', 'date', 'Ngày dự định rời New Zealand', 'Intended date of departure', REQ),
      F('entries', 'sel', 'Bạn muốn xin visa', 'Type of visa', { req: 1, opts: [['S', 'Một lần (single entry)'], ['M', 'Nhiều lần (multiple entry)']] }),
      F('accom', 'text', 'Nơi ở tại New Zealand', 'Where will you stay?', { req: 1, max: 150, hint: 'Tên và địa chỉ khách sạn hoặc nhà người thân' }),
      yn('onward', 'Bạn đã có vé máy bay khứ hồi hoặc vé đi tiếp chưa?', 'Do you have an onward or return ticket?'),
      F('funds', 'num', 'Số tiền bạn có cho chuyến đi (NZD)', 'Funds available for your stay (NZD)', { req: 1, max: 8, hint: 'Đô New Zealand. Thường cần khoảng 1000 NZD mỗi tháng.' }),
      F('payer', 'sel', 'Ai chi trả chuyến đi?', 'Who is paying for your trip?', { req: 1, opts: [['SELF', 'Tự chi trả'], ['FAM', 'Người thân'], ['SP', 'Người bảo lãnh ở New Zealand'], ['CO', 'Công ty']] }),
      F('payerName', 'text', 'Tên người / công ty chi trả', 'Name of the person or organisation', { show: d => d.payer && d.payer !== 'SELF', req: 1, max: 100 }),
      yn('withFam', 'Có người nhà đi cùng bạn trong cùng hồ sơ không?', 'Are family members travelling with you?'),
      F('withFams', 'list', 'Người nhà đi cùng', 'Family members travelling with you', { show: Y('withFam'), req: 1, row: [F('name', 'name', 'Họ tên', 'Full name', { req: 1, max: 80 }), F('rel', 'text', 'Quan hệ', 'Relationship', { req: 1, max: 30 }), F('dob', 'date', 'Ngày sinh', 'Date of birth', REQ)] }),
    ] },
    { id: 'personal', vi: 'Thông tin cá nhân', f: [
      F('surname', 'name', 'Họ', 'Family name', { req: 1, max: 50, hint: 'Đúng như hộ chiếu' }),
      F('given', 'name', 'Tên đệm và tên', 'Given names', { req: 1, max: 50, hint: 'Đúng như hộ chiếu' }),
      yn('othNames', 'Bạn từng dùng tên khác không (tên cũ, tên khai sinh khác...)?', 'Have you ever been known by any other names?'),
      F('aliases', 'text', 'Các tên khác', 'Other names', { show: Y('othNames'), req: 1, max: 120 }),
      F('sex', 'sel', 'Giới tính', 'Gender', { req: 1, opts: [['M', 'Nam'], ['F', 'Nữ']] }),
      F('dob', 'date', 'Ngày sinh', 'Date of birth', REQ),
      F('pobCity', 'text', 'Nơi sinh (tỉnh / thành phố)', 'Town/city of birth', { req: 1, max: 50 }),
      country('pobCountry', 'Nước nơi sinh', 'Country of birth', REQ),
      country('nat', 'Quốc tịch', 'Country of citizenship', REQ),
      yn('othNat', 'Bạn có quốc tịch nước khác không?', 'Are you a citizen of any other country?'),
      country('othNatCountry', 'Nước', 'Other country of citizenship', { show: Y('othNat'), req: 1 }),
      F('nid', 'raw', 'Số CCCD / căn cước', 'National identity number', { req: 1, max: 20, hint: '12 số' }),
      F('marital', 'sel', 'Tình trạng hôn nhân', 'Relationship status', { req: 1, opts: [['M', 'Đã kết hôn'], ['P', 'Sống chung như vợ chồng'], ['D', 'Đã ly hôn'], ['W', 'Góa'], ['S', 'Độc thân']] }),
      F('spName', 'name', 'Họ tên vợ/chồng/bạn đời', 'Partner full name', { show: partner, req: 1, max: 80 }),
      F('spDob', 'date', 'Ngày sinh vợ/chồng/bạn đời', 'Partner date of birth', { show: partner, req: 1 }),
      yn('spCome', 'Vợ/chồng/bạn đời có đi cùng không?', 'Is your partner travelling with you?', { show: partner }),
    ] },
    { id: 'ppt', vi: 'Hộ chiếu', f: [
      F('pptNum', 'raw', 'Số hộ chiếu', 'Passport number', { req: 1, max: 20 }),
      country('pptCountry', 'Nước cấp', 'Country of issue', REQ),
      F('pptIssue', 'date', 'Ngày cấp', 'Date of issue', REQ),
      F('pptExp', 'date', 'Ngày hết hạn', 'Expiry date', REQ),
    ] },
    { id: 'contact', vi: 'Địa chỉ và liên lạc', f: [
      F('homeAddr', 'text', 'Địa chỉ nhà', 'Residential address', { req: 1, max: 150 }),
      F('homeCity', 'text', 'Tỉnh / Thành phố', 'Town/city', { req: 1, max: 50 }),
      country('homeCountry', 'Nước', 'Country', REQ),
      F('phone', 'phone', 'Số điện thoại', 'Phone number', REQ),
      F('email', 'email', 'Email', 'Email address', REQ),
    ] },
    { id: 'work', vi: 'Công việc và tài chính', f: [
      F('occ', 'sel', 'Công việc hiện tại', 'Current employment status', { req: 1, opts: [['E', 'Đi làm (nhân viên, công chức)'], ['S', 'Chủ doanh nghiệp / tự kinh doanh'], ['ST', 'Học sinh, sinh viên'], ['R', 'Nghỉ hưu'], ['H', 'Nội trợ'], ['U', 'Không có việc làm']] }),
      F('empName', 'text', 'Tên công ty / cơ quan', 'Employer name', { show: d => emp(d) || self(d), req: 1, max: 100 }),
      F('empPos', 'text', 'Chức vụ', 'Job title', { show: d => emp(d) || self(d), req: 1, max: 60 }),
      F('empStart', 'date', 'Bắt đầu làm từ', 'Start date', { show: d => emp(d) || self(d), req: 1 }),
      F('empAddr', 'text', 'Địa chỉ nơi làm', 'Employer address', { show: d => emp(d) || self(d), req: 1, max: 150 }),
      F('empPhone', 'phone', 'Điện thoại nơi làm', 'Employer phone', { show: d => emp(d) || self(d) }),
      F('school', 'text', 'Tên trường', 'Name of school', { show: d => d.occ === 'ST', req: 1, max: 100 }),
      F('income', 'num', 'Thu nhập mỗi tháng (VND)', 'Monthly income', { show: d => emp(d) || self(d), max: 12, hint: 'Giúp người làm hồ sơ chuẩn bị chứng minh tài chính' }),
      yn('nzContact', 'Bạn có người quen hoặc người thân ở New Zealand không?', 'Do you have any family or friends in New Zealand?'),
      F('nzContacts', 'list', 'Người quen ở New Zealand', 'Contacts in New Zealand', { show: Y('nzContact'), req: 1, row: [F('name', 'name', 'Họ tên', 'Full name', { req: 1, max: 80 }), F('rel', 'text', 'Quan hệ', 'Relationship', { req: 1, max: 30 }), F('addr', 'text', 'Địa chỉ', 'Address', { req: 1, max: 150 }), F('phone', 'phone', 'Điện thoại', 'Phone')] }),
    ] },
    { id: 'health', vi: 'Sức khỏe', f: [
      yn('hTb', 'Bạn có đang bị bệnh lao không?', 'Do you have tuberculosis (TB)?'), expl('hTb'),
      yn('hDialysis', 'Bạn có cần chạy thận nhân tạo không?', 'Do you have renal failure requiring dialysis?'), expl('hDialysis'),
      yn('hHospital', 'Bạn có cần nằm viện hoặc chăm sóc tại cơ sở y tế khi ở New Zealand không?', 'Are you likely to require hospital care or residential care during your stay?'), expl('hHospital'),
      yn('hPregnant', 'Bạn có đang mang thai không?', 'Are you pregnant?', { show: d => d.sex === 'F' }),
      F('hDue', 'date', 'Ngày dự sinh', 'Expected due date', { show: d => d.sex === 'F' && d.hPregnant === 'Y', req: 1 }),
      yn('hLong', 'Bạn dự định ở New Zealand trên 6 tháng không?', 'Do you intend to stay in New Zealand for more than 6 months?', { hint: 'Trên 6 tháng thường phải chụp X-quang phổi' }),
    ] },
    { id: 'char', vi: 'Lý lịch và lịch sử visa', f: [
      yn('cConvicted', 'Bạn đã từng bị kết án ở bất kỳ nước nào chưa (kể cả án treo, vi phạm giao thông bị tòa xử)?', 'Have you ever been convicted of any offence in any country (including traffic offences resulting in a court conviction)?'), expl('cConvicted'),
      yn('cInvest', 'Bạn có đang bị điều tra, bị buộc tội hoặc chờ xét xử không?', 'Are you currently under investigation, charged with an offence or awaiting trial?'), expl('cInvest'),
      yn('cDeported', 'Bạn đã từng bị trục xuất, buộc rời khỏi hoặc cấm vào nước nào chưa?', 'Have you ever been deported, removed, excluded or banned from any country?'), expl('cDeported'),
      yn('cRefused', 'Bạn đã từng bị từ chối visa hoặc từ chối nhập cảnh nước nào chưa?', 'Have you ever been refused a visa or entry to any country?', { hint: 'Khai cả lần trượt visa Mỹ, Úc, Anh, Hàn...' }), expl('cRefused'),
      yn('cLived', 'Từ năm 17 tuổi, bạn đã sống ở nước nào khác (ngoài Việt Nam) tổng cộng từ 5 năm trở lên chưa?', 'Since the age of 17, have you lived in any country other than your country of citizenship for 5 years or more?'), expl('cLived'),
      yn('nzBefore', 'Bạn đã từng đến New Zealand chưa?', 'Have you travelled to New Zealand before?'),
      F('nzVisits', 'list', 'Các lần đến New Zealand', 'Previous visits to New Zealand', { show: Y('nzBefore'), req: 1, row: [F('from', 'date', 'Từ ngày', 'From', REQ), F('to', 'date', 'Đến ngày', 'To', REQ), F('why', 'text', 'Mục đích', 'Purpose', { req: 1, max: 40 })] }),
      yn('trips', 'Trong 5 năm qua bạn đã đi nước ngoài chưa?', 'Have you travelled overseas in the last 5 years?', { hint: 'Đi nhiều nước (Mỹ, Úc, Nhật, châu Âu...) giúp hồ sơ dễ đậu hơn' }),
      F('tripList', 'list', 'Các chuyến đi nước ngoài', 'Overseas travel', { show: Y('trips'), req: 1, row: [country('c', 'Nước', 'Country', REQ), F('from', 'date', 'Từ ngày', 'From', REQ), F('to', 'date', 'Đến ngày', 'To', REQ)] }),
    ] },
  ];

  DS.FIELD = {};
  DS.SECTIONS.forEach(s => s.f.forEach(f => { DS.FIELD[f.k] = f; f.sec = s.id; }));

  DS.FORM = {
    id: 'nzvisit', name: 'visa New Zealand', title: 'Visa New Zealand · Visitor', heading: 'THÔNG TIN KHAI VISA NEW ZEALAND (VISITOR VISA)',
    mark: 'NZVISIT-JSON-v1', file: 'VisaNewZealand', key: 'nzvisit-khach', share: 'Thông tin visa New Zealand',
    scan: { id: ['personal', 'ppt', 'contact'], trip: [], visa: [] },
    check(d, add, D, now) {
      const F = DS.FIELD;
      if (D('arrDate') && D('arrDate') < now) add('err', F.arrDate, 'Ngày đến New Zealand đã qua');
      if (D('arrDate') && D('depDate') && D('depDate') < D('arrDate')) add('err', F.depDate, 'Ngày rời phải sau ngày đến');
      if (D('arrDate') && D('depDate') && (D('depDate') - D('arrDate')) / 864e5 > 270) add('warn', F.depDate, 'Visa du lịch New Zealand thường cho ở tối đa 9 tháng');
      if (D('pptExp') && D('depDate') && (D('pptExp') - D('depDate')) / 864e5 < 90) add('err', F.pptExp, 'Hộ chiếu phải còn hạn ít nhất 3 tháng sau ngày rời New Zealand');
      if (D('empStart') && D('empStart') > now) add('err', F.empStart, 'Ngày này nằm ở tương lai');
    },
  };
})();
