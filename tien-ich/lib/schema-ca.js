// Bộ câu hỏi visa du lịch Canada (Visitor visa / TRV) cho form khách khai.
// Theo đơn IMM 5257 (Application for Visitor Visa) và IMM 5645 (Family Information) trên cổng IRCC.
// Các khóa trùng với form DS-160 (surname, given, dob, sex, nid, pptNum...) để dùng chung chức năng đọc căn cước / hộ chiếu.
(() => {
  const F = (k, t, vi, en, o) => Object.assign({ k, t, vi, en }, o);
  const Y = k => d => d[k] === 'Y';
  const REQ = { req: 1 };
  const country = (k, vi, en, o) => F(k, 'country', vi, en, o);
  const yn = (k, vi, en, o) => F(k, 'yn', vi, en, Object.assign({ req: 1 }, o));
  const expl = (k, o) => F(k + 'Expl', 'area', 'Ghi rõ chi tiết (lúc nào, ở đâu, lý do)', 'Provide details', Object.assign({ show: Y(k), req: 1 }, o));
  const partner = d => ['M', 'C'].includes(d.marital);
  const working = d => ['E', 'S'].includes(d.occ);
  // Thông tin một người thân theo IMM 5645: họ tên, ngày sinh, nơi sinh, nghề nghiệp, địa chỉ, có đi cùng không.
  const rel = (p, vi, o = {}) => [
    F(p + 'Name', 'name', `Họ tên ${vi}`, 'Full name', Object.assign({ req: 1, max: 80 }, o)),
    F(p + 'Dob', 'date', `Ngày sinh ${vi}`, 'Date of birth', Object.assign({ req: 1 }, o)),
    F(p + 'Pob', 'text', `Nơi sinh ${vi} (tỉnh, nước)`, 'Country/place of birth', Object.assign({ req: 1, max: 60 }, o)),
    yn(p + 'Dead', `${vi[0].toUpperCase() + vi.slice(1)} đã mất chưa?`, 'Deceased?', o),
    F(p + 'Occ', 'text', `Nghề nghiệp ${vi}`, 'Present occupation', Object.assign({ req: 1, max: 60 }, o, { show: d => (!o.show || o.show(d)) && d[p + 'Dead'] !== 'Y' })),
    F(p + 'Addr', 'text', `Địa chỉ hiện tại của ${vi}`, 'Present address', Object.assign({ req: 1, max: 150, hint: 'Ở cùng bạn thì ghi "Cùng địa chỉ"' }, o, { show: d => (!o.show || o.show(d)) && d[p + 'Dead'] !== 'Y' })),
    yn(p + 'Come', `${vi[0].toUpperCase() + vi.slice(1)} có đi Canada cùng bạn không?`, 'Accompanying you to Canada?', Object.assign({}, o, { show: d => (!o.show || o.show(d)) && d[p + 'Dead'] !== 'Y' })),
  ];
  const person = [F('name', 'name', 'Họ tên', 'Full name', { req: 1, max: 80 }), F('rel', 'text', 'Quan hệ', 'Relationship', { req: 1, max: 30 }), F('dob', 'date', 'Ngày sinh', 'Date of birth', REQ), F('pob', 'text', 'Nơi sinh', 'Place of birth', { req: 1, max: 60 }), F('occ', 'text', 'Nghề nghiệp', 'Occupation', { req: 1, max: 60 }), F('addr', 'text', 'Địa chỉ', 'Address', { req: 1, max: 150 }), F('come', 'sel', 'Đi cùng?', 'Accompanying?', { req: 1, opts: [['Y', 'Có'], ['N', 'Không']] })];

  DS.SECTIONS = [
    { id: 'start', vi: 'Chuyến đi', f: [
      F('purpose', 'sel', 'Mục đích chuyến đi', 'Purpose of my visit', { req: 1, opts: [['T', 'Du lịch'], ['F', 'Thăm gia đình / bạn bè'], ['B', 'Công tác'], ['O', 'Khác']] }),
      F('purposeMore', 'area', 'Mô tả chuyến đi', 'Details of visit', { req: 1, hint: 'Ví dụ: du lịch Toronto, Niagara, Vancouver 14 ngày cùng vợ.' }),
      F('arrDate', 'date', 'Ngày dự định đến Canada', 'From (date)', REQ),
      F('depDate', 'date', 'Ngày dự định rời Canada', 'To (date)', REQ),
      F('funds', 'num', 'Số tiền bạn có cho chuyến đi (CAD)', 'Funds available for my stay (CAD)', { req: 1, max: 8, hint: 'Đô Canada. Ví dụ: 8000' }),
      F('stays', 'list', 'Người / nơi bạn sẽ đến thăm hoặc ở tại Canada', 'Whom will I visit / where will I stay', { req: 1, row: [F('name', 'text', 'Tên người / khách sạn', 'Name', { req: 1, max: 100 }), F('rel', 'text', 'Quan hệ với bạn', 'Relationship to me', { req: 1, max: 40, hint: 'Khách sạn thì ghi "Hotel"' }), F('addr', 'text', 'Địa chỉ tại Canada', 'Address in Canada', { req: 1, max: 150 })] }),
    ] },
    { id: 'personal', vi: 'Thông tin cá nhân', f: [
      F('surname', 'name', 'Họ', 'Family name', { req: 1, max: 50, hint: 'Đúng như hộ chiếu' }),
      F('given', 'name', 'Tên đệm và tên', 'Given name(s)', { req: 1, max: 50, hint: 'Đúng như hộ chiếu' }),
      yn('othNames', 'Bạn từng dùng tên khác không (tên cũ, tên khai sinh khác...)?', 'Have you ever used any other name?'),
      F('aliases', 'list', 'Tên khác', 'Other names', { show: Y('othNames'), req: 1, row: [F('surname', 'name', 'Họ', 'Family name', { req: 1, max: 50 }), F('given', 'name', 'Tên', 'Given name(s)', { req: 1, max: 50 })] }),
      F('sex', 'sel', 'Giới tính', 'Sex', { req: 1, opts: [['M', 'Nam'], ['F', 'Nữ']] }),
      F('dob', 'date', 'Ngày sinh', 'Date of birth', REQ),
      F('pobCity', 'text', 'Nơi sinh (tỉnh / thành phố)', 'Place of birth: City/Town', { req: 1, max: 50 }),
      country('pobCountry', 'Nước nơi sinh', 'Country of birth', REQ),
      country('nat', 'Quốc tịch', 'Citizenship', REQ),
      F('resStatus', 'sel', 'Bạn đang sống ở đâu, với tư cách gì?', 'Current country of residence – status', { req: 1, opts: [['C', 'Sống ở Việt Nam, là công dân'], ['O', 'Sống ở nước khác']] }),
      country('resCountry', 'Nước đang sống', 'Country', { show: d => d.resStatus === 'O', req: 1 }),
      F('resType', 'sel', 'Tư cách cư trú ở nước đó', 'Status', { show: d => d.resStatus === 'O', req: 1, opts: [['P', 'Thường trú'], ['W', 'Lao động'], ['S', 'Du học'], ['V', 'Du lịch'], ['O', 'Khác']] }),
      yn('prevRes', 'Trong 5 năm qua bạn có sống ở nước nào khác quá 6 tháng không?', 'Previous countries of residence in the past five years (more than six months)?'),
      F('prevResList', 'list', 'Nước đã sống', 'Previous countries of residence', { show: Y('prevRes'), req: 1, row: [country('c', 'Nước', 'Country', REQ), F('status', 'text', 'Tư cách', 'Status', { req: 1, max: 30, hint: 'Du học, lao động...' }), F('from', 'date', 'Từ', 'From', REQ), F('to', 'date', 'Đến', 'To', REQ)] }),
      F('marital', 'sel', 'Tình trạng hôn nhân', 'Current marital status', { req: 1, opts: [['M', 'Đã kết hôn'], ['C', 'Sống chung như vợ chồng (từ 1 năm)'], ['D', 'Đã ly hôn'], ['P', 'Ly thân'], ['W', 'Góa'], ['S', 'Độc thân']] }),
      F('marDate', 'date', 'Ngày cưới / bắt đầu sống chung', 'Date of marriage or common-law', { show: partner, req: 1 }),
      yn('prevMar', 'Trước đây bạn đã từng kết hôn hoặc sống chung với người khác chưa?', 'Have you previously been married or in a common-law relationship?'),
      F('prevMarName', 'name', 'Họ tên người đó', 'Name of previous spouse', { show: Y('prevMar'), req: 1, max: 80 }),
      F('prevMarDob', 'date', 'Ngày sinh người đó', 'Date of birth', { show: Y('prevMar'), req: 1 }),
      F('prevMarFrom', 'date', 'Từ ngày', 'From', { show: Y('prevMar'), req: 1 }),
      F('prevMarTo', 'date', 'Đến ngày', 'To', { show: Y('prevMar'), req: 1 }),
    ] },
    { id: 'ppt', vi: 'Hộ chiếu và ngôn ngữ', f: [
      F('pptNum', 'raw', 'Số hộ chiếu', 'Passport number', { req: 1, max: 20 }),
      country('pptCountry', 'Nước cấp', 'Country or territory of issue', REQ),
      F('pptIssue', 'date', 'Ngày cấp', 'Issue date', REQ),
      F('pptExp', 'date', 'Ngày hết hạn', 'Expiry date', REQ),
      F('nid', 'raw', 'Số CCCD / căn cước', 'National identity document number', { req: 1, max: 20, hint: '12 số' }),
      F('nidExp', 'date', 'Ngày hết hạn CCCD', 'Expiry date', { hint: 'Ghi trên CCCD. Không có thì bỏ trống' }),
      yn('usCard', 'Bạn có thẻ xanh Mỹ (thường trú Mỹ) không?', 'Are you a lawful permanent resident of the United States with a valid Green Card?'),
      F('lang', 'text', 'Tiếng mẹ đẻ', 'Native language / mother tongue', { req: 1, max: 30, hint: 'Ví dụ: Vietnamese' }),
      F('langBest', 'sel', 'Bạn giao tiếp được tiếng nào hơn?', 'Are you able to communicate in English and/or French?', { req: 1, opts: [['E', 'Tiếng Anh'], ['F', 'Tiếng Pháp'], ['B', 'Cả hai'], ['N', 'Không cả hai']] }),
    ] },
    { id: 'contact', vi: 'Địa chỉ và liên lạc', f: [
      F('homeAddr', 'text', 'Địa chỉ nhà', 'Current mailing / residential address', { req: 1, max: 150 }),
      F('homeCity', 'text', 'Tỉnh / Thành phố', 'City/Town', { req: 1, max: 50 }),
      country('homeCountry', 'Nước', 'Country', REQ),
      F('phone', 'phone', 'Số điện thoại', 'Telephone no.', REQ),
      F('email', 'email', 'Email', 'E-mail address', REQ),
    ] },
    { id: 'work', vi: 'Học vấn và công việc', f: [
      yn('postSec', 'Bạn đã học đại học, cao đẳng hoặc trường nghề sau cấp 3 chưa?', 'Have you had any post-secondary education (including university, college or apprenticeship training)?'),
      F('eduList', 'list', 'Quá trình học sau cấp 3', 'Education', { show: Y('postSec'), req: 1, row: [F('from', 'date', 'Từ', 'From', REQ), F('to', 'date', 'Đến', 'To', REQ), F('field', 'text', 'Ngành học', 'Field of study', { req: 1, max: 60 }), F('school', 'text', 'Tên trường', 'School / facility name', { req: 1, max: 100 }), F('city', 'text', 'Tỉnh / thành phố', 'City/Town', { req: 1, max: 40 })] }),
      F('occ', 'sel', 'Công việc hiện tại', 'Current occupation', { req: 1, opts: [['E', 'Đi làm (nhân viên, công chức)'], ['S', 'Chủ doanh nghiệp / tự kinh doanh'], ['ST', 'Học sinh, sinh viên'], ['R', 'Nghỉ hưu'], ['H', 'Nội trợ'], ['U', 'Không có việc làm']] }),
      F('jobs', 'list', 'Quá trình làm việc 10 năm qua (bắt đầu từ việc hiện tại)', 'Employment – past 10 years', { req: 1, hint: 'Ghi cả thời gian đi học, nghỉ hưu, không đi làm để không bị trống năm nào', row: [F('from', 'date', 'Từ', 'From', REQ), F('to', 'date', 'Đến', 'To', { hint: 'Đang làm thì bỏ trống' }), F('pos', 'text', 'Chức vụ / nghề', 'Activity / occupation', { req: 1, max: 60 }), F('emp', 'text', 'Công ty / nơi làm', 'Company / employer / facility', { req: 1, max: 100 }), F('city', 'text', 'Tỉnh / thành phố', 'City/Town', { req: 1, max: 40 })] }),
      F('income', 'num', 'Thu nhập mỗi tháng (VND)', 'Monthly income', { show: working, max: 12, hint: 'Giúp người làm hồ sơ chuẩn bị chứng minh tài chính' }),
    ] },
    { id: 'family', vi: 'Gia đình', f: [
      ...rel('sp', 'vợ/chồng', { show: partner }),
      ...rel('m', 'mẹ'),
      ...rel('f', 'cha'),
      yn('kids', 'Bạn có con không (kể cả con riêng, con nuôi, con đã lớn)?', 'Do you have children?'),
      F('kidList', 'list', 'Các con', 'Children', { show: Y('kids'), req: 1, row: person }),
      yn('sibs', 'Bạn có anh chị em không (kể cả cùng cha khác mẹ, cùng mẹ khác cha)?', 'Do you have brothers or sisters?'),
      F('sibList', 'list', 'Anh chị em', 'Brothers and sisters', { show: Y('sibs'), req: 1, row: person }),
    ] },
    { id: 'bg', vi: 'Câu hỏi lý lịch', f: [
      yn('tb', 'Trong 2 năm qua bạn hoặc người nhà có bị lao phổi, hoặc tiếp xúc gần với người bị lao không?', 'Within the past two years, have you or a family member ever had tuberculosis of the lungs or been in close contact with a person with tuberculosis?'), expl('tb'),
      yn('health', 'Bạn có bệnh thể chất hoặc tâm thần cần dịch vụ y tế / xã hội khi ở Canada không?', 'Do you have any physical or mental disorder that would require social and/or health services during your stay in Canada?'), expl('health'),
      yn('overstay', 'Bạn đã từng ở quá hạn, đi học hoặc làm việc không phép ở Canada chưa?', 'Have you ever remained beyond the validity of your status, attended school without authorization or worked without authorization in Canada?'), expl('overstay'),
      yn('refused', 'Bạn đã từng bị từ chối visa, từ chối nhập cảnh, hoặc bị yêu cầu rời khỏi Canada hay nước nào khác chưa?', 'Have you ever been refused a visa or permit, denied entry or ordered to leave Canada or any other country or territory?', { hint: 'Khai cả lần trượt visa Mỹ, Úc, Anh, Hàn...' }), expl('refused'),
      yn('applied', 'Bạn đã từng nộp đơn xin vào hoặc ở lại Canada chưa?', 'Have you previously applied to enter or remain in Canada?'), expl('applied'),
      yn('crime', 'Bạn đã từng phạm tội, bị bắt, bị buộc tội hoặc bị kết án ở bất kỳ nước nào chưa?', 'Have you ever committed, been arrested for, been charged with or convicted of any criminal offence in any country or territory?'), expl('crime'),
      yn('military', 'Bạn đã từng phục vụ trong quân đội, dân quân, đơn vị phòng vệ dân sự, cơ quan tình báo hoặc công an chưa?', 'Did you serve in any military, militia, civil defence unit, or serve in a security organization or police force (including non obligatory national service, reserve or volunteer units)?', { hint: 'Đã đi nghĩa vụ quân sự cũng chọn Có. Ghi đơn vị, cấp bậc, thời gian.' }), expl('military'),
      yn('political', 'Bạn đã từng là thành viên của đảng phái chính trị hay tổ chức nào dùng hoặc cổ vũ bạo lực chưa?', 'Are you, or have you ever been a member or associated with any political party, or other group or organization which has engaged in or advocated violence as a means to achieving a political or religious objective, or which has been associated with criminal activity at any time?', { hint: 'Đảng viên thì hỏi người làm hồ sơ cách khai.' }), expl('political'),
      yn('witness', 'Bạn đã từng chứng kiến hoặc tham gia ngược đãi tù nhân, cướp bóc, xúc phạm tôn giáo chưa?', 'Have you ever witnessed or participated in the ill treatment of prisoners or civilians, looting or desecration of religious buildings?'), expl('witness'),
    ] },
  ];

  DS.FIELD = {};
  DS.SECTIONS.forEach(s => s.f.forEach(f => { DS.FIELD[f.k] = f; f.sec = s.id; }));

  DS.FORM = {
    id: 'canada', name: 'visa Canada', title: 'Visa Canada · Du lịch', heading: 'THÔNG TIN KHAI VISA CANADA (DU LỊCH)',
    mark: 'CANADA-JSON-v1', file: 'VisaCanada', key: 'canada-khach', share: 'Thông tin visa Canada',
    scan: { id: ['personal', 'ppt', 'contact'], trip: [], visa: [] },
    check(d, add, D, now) {
      const F = DS.FIELD;
      if (D('arrDate') && D('arrDate') < now) add('err', F.arrDate, 'Ngày đến Canada đã qua');
      if (D('arrDate') && D('depDate') && D('depDate') < D('arrDate')) add('err', F.depDate, 'Ngày rời phải sau ngày đến');
      if (D('arrDate') && D('depDate') && (D('depDate') - D('arrDate')) / 864e5 > 183) add('warn', F.depDate, 'Khách du lịch Canada thường được ở tối đa 6 tháng');
      if (D('pptExp') && D('depDate') && D('pptExp') < D('depDate')) add('err', F.pptExp, 'Hộ chiếu hết hạn trước ngày rời Canada');
      const dob = D('dob');
      ['f', 'm'].forEach(p => { const t = D(p + 'Dob'); if (t && dob && dob.getFullYear() - t.getFullYear() < 13) add('warn', F[p + 'Dob'], `Tuổi ${p === 'f' ? 'cha' : 'mẹ'} không hợp lý so với ngày sinh của khách`); });
    },
  };
})();
