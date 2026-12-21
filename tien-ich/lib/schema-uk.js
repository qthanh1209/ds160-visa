// Bộ câu hỏi visa du lịch Anh (Standard Visitor visa) cho form khách khai.
// Theo các phần của đơn online trên gov.uk: thông tin cá nhân, hộ chiếu, công việc và thu nhập, chuyến đi,
// gia đình, chỗ ở, lịch sử đi lại, lịch sử di trú, tiền án, an ninh.
// Các khóa trùng với form DS-160 (surname, given, dob, sex, nid, pptNum...) để dùng chung chức năng đọc căn cước / hộ chiếu.
(() => {
  const F = (k, t, vi, en, o) => Object.assign({ k, t, vi, en }, o);
  const Y = k => d => d[k] === 'Y';
  const REQ = { req: 1 };
  const country = (k, vi, en, o) => F(k, 'country', vi, en, o);
  const yn = (k, vi, en, o) => F(k, 'yn', vi, en, Object.assign({ req: 1 }, o));
  const expl = (k, o) => F(k + 'Expl', 'area', 'Ghi rõ chi tiết (lúc nào, ở đâu, lý do)', 'Give details', Object.assign({ show: Y(k), req: 1 }, o));
  const SEX = [['M', 'Nam'], ['F', 'Nữ']];
  const IMM = [['C', 'Công dân Anh'], ['S', 'Định cư (ILR / EU Settled Status)'], ['V', 'Có visa (du học, làm việc...)'], ['O', 'Khác / không biết']];
  const works = d => ['E', 'S', 'ES'].includes(d.empStatus);
  const emp = d => ['E', 'ES'].includes(d.empStatus);
  const self = d => ['S', 'ES'].includes(d.empStatus);
  const partner = d => ['M', 'P'].includes(d.marital);

  DS.UKSEC = [
    // Lịch sử di trú (Immigration history)
    ['imRefusedVisa', 'Have you ever been refused a visa for any country, including the UK?', 'Bạn đã từng bị từ chối visa của bất kỳ nước nào chưa (kể cả Anh)?', 'Khai cả những lần trượt visa Mỹ, Úc, Hàn, Nhật, châu Âu...'],
    ['imRefusedEntry', 'Have you ever been refused entry at the border of any country, including the UK?', 'Bạn đã từng bị từ chối nhập cảnh tại cửa khẩu nước nào chưa?'],
    ['imRefusedStay', 'Have you ever been refused permission to stay or remain in any country, including the UK?', 'Bạn đã từng bị từ chối gia hạn hay ở lại nước nào chưa?'],
    ['imDeported', 'Have you ever been deported, removed or otherwise required to leave any country, including the UK?', 'Bạn đã từng bị trục xuất hoặc buộc rời khỏi nước nào chưa?'],
    ['imBanned', 'Have you ever been excluded or banned from entering any country, including the UK?', 'Bạn đã từng bị cấm vào nước nào chưa?'],
    ['imBreach', 'Have you ever breached UK immigration law (e.g. stayed beyond your visa, worked without permission, used deception)?', 'Bạn đã từng vi phạm luật di trú Anh chưa (ở quá hạn, làm việc chui, khai gian dối...)?'],
    // Tiền án (Convictions and other penalties)
    ['crConvicted', 'Have you ever had a criminal conviction in the UK or any other country (including driving offences that resulted in a court conviction)?', 'Bạn đã từng bị kết án hình sự ở Anh hay nước nào chưa (kể cả vi phạm giao thông bị tòa xử)?'],
    ['crPenalty', 'Have you ever received a penalty for a driving offence (e.g. disqualification for speeding)?', 'Bạn đã từng bị phạt vì vi phạm giao thông (ví dụ bị tước bằng lái) chưa?', 'Phạt tiền vi phạm giao thông thông thường ở Việt Nam thì hỏi người làm hồ sơ có cần khai không.'],
    ['crCaution', 'Have you ever been given a caution, warning, reprimand or other penalty?', 'Bạn đã từng bị cảnh cáo, khiển trách hoặc xử phạt khác chưa?'],
    ['crCivil', 'Have you ever had a civil court judgment against you (e.g. for non-payment of debt, bankruptcy)?', 'Bạn đã từng bị tòa dân sự xử thua (ví dụ nợ không trả, phá sản) chưa?'],
    ['crCharged', 'Are you currently charged with an offence, or awaiting trial?', 'Bạn có đang bị buộc tội hoặc đang chờ xét xử không?'],
    // An ninh (War crimes, terrorism, extremism, good character)
    ['seWarCrime', 'In times of either peace or war have you ever been involved in, or suspected of involvement in, war crimes, crimes against humanity, or genocide?', 'Bạn đã từng tham gia hoặc bị nghi ngờ tham gia tội ác chiến tranh, tội ác chống loài người, diệt chủng chưa?'],
    ['seTerror', 'Have you ever been involved in, supported or encouraged terrorist activities in any country? Have you ever been a member of, or given support to, an organisation that has been concerned in terrorism?', 'Bạn đã từng tham gia, ủng hộ hoặc cổ vũ khủng bố, hay là thành viên / ủng hộ tổ chức khủng bố chưa?'],
    ['seExtreme', 'Have you ever, by any means or medium, expressed views that justify or glorify terrorist violence or that may encourage others to terrorist acts or other serious criminal acts? Have you ever been a member of, or given support to, an extremist organisation?', 'Bạn đã từng phát ngôn bênh vực, cổ vũ khủng bố hay bạo lực, hoặc là thành viên / ủng hộ tổ chức cực đoan chưa?'],
    ['seCharacter', 'Have you engaged in any other activities which might indicate that you may not be considered to be a person of good character?', 'Bạn có làm việc gì khác có thể khiến bạn bị coi là không có tư cách tốt không?'],
    ['seJobs', 'Have you ever worked for: armed forces (including national service), government, judiciary, media, security organisations (including police and private security), or public or civil administration?', 'Bạn đã từng làm việc trong: quân đội (kể cả nghĩa vụ quân sự), cơ quan nhà nước, tòa án / viện kiểm sát, báo chí truyền thông, công an / bảo vệ, hoặc hành chính công chưa?', 'Viên chức, giáo viên trường công, nhân viên ủy ban, công an, bộ đội... đều chọn Có. Nếu có, ghi cơ quan, chức vụ, thời gian.'],
  ];

  DS.SECTIONS = [
    { id: 'start', vi: 'Chuyến đi', f: [
      F('arrDate', 'date', 'Ngày dự định đến Anh', 'Date you plan to arrive in the UK', REQ),
      F('depDate', 'date', 'Ngày dự định rời Anh', 'Date you plan to leave the UK', REQ),
      F('reason', 'sel', 'Mục đích chính của chuyến đi', 'Main reason for your visit', { req: 1, opts: [['T', 'Du lịch'], ['F', 'Thăm gia đình / bạn bè'], ['B', 'Công tác, hội nghị'], ['S', 'Học ngắn hạn (dưới 6 tháng)'], ['M', 'Chữa bệnh'], ['O', 'Khác']] }),
      F('purpose', 'area', 'Mô tả chuyến đi', 'Describe the main purpose of your visit', { req: 1, hint: 'Ví dụ: du lịch London, Edinburgh 12 ngày cùng vợ; thăm con đang học ở Manchester và dự lễ tốt nghiệp ngày 15/7.' }),
      F('tripCost', 'num', 'Tổng chi phí dự kiến cho chuyến đi (VND)', 'Total cost of your visit', { req: 1, max: 12, hint: 'Gồm vé máy bay, khách sạn, ăn uống, tham quan. Chỉ ghi số, ví dụ 80000000.' }),
      yn('group', 'Bạn có đi theo đoàn / tour không?', 'Are you travelling as part of an organised group?'),
      F('groupName', 'text', 'Tên đoàn / công ty du lịch', 'Name of the group', { show: Y('group'), req: 1, max: 100 }),
      yn('withOther', 'Có ai đi cùng bạn không (ngoài vợ/chồng)?', 'Are you travelling with anyone who is not your partner?'),
      F('withOthers', 'list', 'Người đi cùng', 'People travelling with you', { show: Y('withOther'), req: 1, row: [F('name', 'name', 'Họ và tên', 'Full name', { req: 1, max: 80 }), F('rel', 'text', 'Quan hệ với bạn', 'Relationship', { req: 1, max: 40 })] }),
      yn('hasAddr', 'Bạn đã có địa chỉ ở Anh (khách sạn, nhà người thân) chưa?', 'Do you have an address in the UK where you will stay?'),
      F('stays', 'list', 'Nơi ở tại Anh', 'Address in the UK', { show: Y('hasAddr'), req: 1, row: [F('name', 'text', 'Tên khách sạn / chủ nhà', 'Name', { req: 1, max: 100 }), F('addr', 'text', 'Địa chỉ (có mã bưu chính)', 'Address and postcode', { req: 1, max: 150 }), F('from', 'date', 'Từ ngày', 'From', REQ), F('to', 'date', 'Đến ngày', 'To', REQ)] }),
      F('stayPlan', 'area', 'Bạn dự định ở đâu?', 'Where do you plan to stay?', { show: d => d.hasAddr === 'N', req: 1, hint: 'Ví dụ: sẽ đặt khách sạn ở trung tâm London sau khi có visa.' }),
    ] },
    { id: 'personal', vi: 'Thông tin cá nhân', f: [
      F('surname', 'name', 'Họ', 'Family name', { req: 1, max: 50, hint: 'Đúng như hộ chiếu' }),
      F('given', 'name', 'Tên đệm và tên', 'Given names', { req: 1, max: 50, hint: 'Đúng như hộ chiếu' }),
      yn('othNames', 'Bạn từng dùng tên khác không (tên cũ, tên khai sinh khác...)?', 'Have you ever been known by another name?'),
      F('aliases', 'list', 'Tên khác', 'Other names', { show: Y('othNames'), req: 1, row: [F('surname', 'name', 'Họ', 'Family name', { req: 1, max: 50 }), F('given', 'name', 'Tên', 'Given names', { req: 1, max: 50 })] }),
      F('sex', 'sel', 'Giới tính', 'Sex', { req: 1, opts: SEX }),
      F('dob', 'date', 'Ngày sinh', 'Date of birth', REQ),
      F('pobCity', 'text', 'Nơi sinh (tỉnh / thành phố)', 'Place of birth', { req: 1, max: 50, hint: 'Theo hộ chiếu, ví dụ: HA NOI' }),
      country('pobCountry', 'Nước nơi sinh', 'Country of birth', REQ),
      F('marital', 'sel', 'Tình trạng hôn nhân', 'Relationship status', { req: 1, opts: [['S', 'Độc thân'], ['M', 'Đã kết hôn'], ['P', 'Sống chung như vợ chồng (chưa đăng ký)'], ['D', 'Đã ly hôn'], ['L', 'Ly thân'], ['W', 'Góa']] }),
      F('lang', 'text', 'Ngôn ngữ bạn muốn dùng khi được liên hệ', 'Preferred language', { req: 1, max: 30, hint: 'Thường ghi English hoặc Vietnamese' }),
    ] },
    { id: 'ppt', vi: 'Hộ chiếu và giấy tờ', f: [
      F('pptNum', 'raw', 'Số hộ chiếu', 'Passport number', { req: 1, max: 20 }),
      country('pptCountry', 'Nước cấp hộ chiếu', 'Issuing country', REQ),
      F('pptPlace', 'text', 'Cơ quan cấp', 'Issuing authority', { req: 1, max: 60, hint: 'Ví dụ: CUC QUAN LY XUAT NHAP CANH' }),
      F('pptIssue', 'date', 'Ngày cấp', 'Issue date', REQ),
      F('pptExp', 'date', 'Ngày hết hạn', 'Expiry date', REQ),
      country('nat', 'Quốc tịch', 'Nationality', REQ),
      yn('othNat', 'Bạn có hoặc từng có quốc tịch khác không?', 'Do you have, or have you ever had, any other nationality or citizenship?'),
      F('othNats', 'list', 'Quốc tịch khác', 'Other nationalities', { show: Y('othNat'), req: 1, row: [country('c', 'Nước', 'Country', REQ), F('from', 'date', 'Từ ngày', 'From'), F('to', 'date', 'Đến ngày (bỏ trống nếu vẫn còn)', 'To')] }),
      F('nid', 'raw', 'Số CCCD / căn cước', 'National identity card number', { req: 1, max: 20, hint: '12 số' }),
      F('nidIssue', 'date', 'Ngày cấp CCCD', 'ID card issue date', REQ),
      F('nidExp', 'date', 'Ngày hết hạn CCCD (nếu có)', 'ID card expiry date'),
    ] },
    { id: 'contact', vi: 'Địa chỉ và liên lạc', f: [
      F('homeAddr', 'text', 'Địa chỉ nhà (số nhà, đường, phường/xã, quận/huyện)', 'Address', { req: 1, max: 150 }),
      F('homeCity', 'text', 'Tỉnh / Thành phố', 'Town / City', { req: 1, max: 50 }),
      F('homeZip', 'raw', 'Mã bưu chính (nếu biết)', 'Postal code', { max: 10 }),
      country('homeCountry', 'Nước', 'Country', REQ),
      F('homeSince', 'date', 'Bạn ở địa chỉ này từ khi nào?', 'How long have you lived at this address?', REQ),
      F('homeOwn', 'sel', 'Nhà này là', 'What is the ownership status of your home?', { req: 1, opts: [['O', 'Nhà của tôi'], ['R', 'Nhà thuê'], ['F', 'Nhà của gia đình / bố mẹ'], ['X', 'Khác']] }),
      yn('mailSame', 'Địa chỉ nhận thư giống địa chỉ nhà?', 'Is your correspondence address the same as your home address?'),
      F('mailAddr', 'text', 'Địa chỉ nhận thư', 'Correspondence address', { show: d => d.mailSame === 'N', req: 1, max: 200 }),
      F('phone', 'phone', 'Số di động', 'Telephone number', REQ),
      F('email', 'email', 'Email', 'Email address', { req: 1, hint: 'Bộ Nội vụ Anh gửi thông báo qua email này' }),
    ] },
    { id: 'work', vi: 'Công việc và thu nhập', f: [
      F('empStatus', 'sel', 'Hiện bạn đang', 'What is your employment status?', { req: 1, opts: [['E', 'Đi làm (làm thuê)'], ['S', 'Tự kinh doanh / chủ doanh nghiệp'], ['ES', 'Vừa đi làm vừa kinh doanh'], ['ST', 'Đi học'], ['R', 'Đã nghỉ hưu'], ['U', 'Không có việc làm'], ['H', 'Nội trợ']] }),
      F('empName', 'text', 'Tên công ty / cơ quan', 'Employer name', { show: emp, req: 1, max: 100 }),
      F('empAddr', 'text', 'Địa chỉ công ty', 'Employer address', { show: emp, req: 1, max: 150 }),
      F('empPhone', 'phone', 'Điện thoại công ty', 'Employer telephone number', { show: emp, req: 1 }),
      F('empStart', 'date', 'Bắt đầu làm từ', 'Date you started working for this employer', { show: emp, req: 1 }),
      F('empPos', 'text', 'Chức vụ', 'Job title', { show: emp, req: 1, max: 60 }),
      F('empPay', 'num', 'Lương mỗi tháng sau thuế (VND)', 'How much do you earn each month after tax?', { show: emp, req: 1, max: 12 }),
      F('empDesc', 'area', 'Mô tả công việc', 'Describe your job', { show: emp, req: 1 }),
      F('bizName', 'text', 'Tên doanh nghiệp / hộ kinh doanh', 'Business name', { show: self, req: 1, max: 100 }),
      F('bizAddr', 'text', 'Địa chỉ kinh doanh', 'Business address', { show: self, req: 1, max: 150 }),
      F('bizStart', 'date', 'Kinh doanh từ', 'Date the business started', { show: self, req: 1 }),
      F('bizDesc', 'area', 'Kinh doanh gì', 'Describe your business', { show: self, req: 1 }),
      F('bizIncome', 'num', 'Thu nhập mỗi năm sau thuế (VND)', 'Annual earnings after tax', { show: self, req: 1, max: 14 }),
      F('stuInst', 'text', 'Tên trường', 'Name of school or university', { show: d => d.empStatus === 'ST', req: 1, max: 100 }),
      F('stuCourse', 'text', 'Ngành học', 'Course', { show: d => d.empStatus === 'ST', req: 1, max: 100 }),
      F('retYear', 'num', 'Năm nghỉ hưu', 'Year you retired', { show: d => d.empStatus === 'R', req: 1, max: 4 }),
      F('pension', 'num', 'Lương hưu mỗi tháng (VND)', 'Monthly pension', { show: d => d.empStatus === 'R', max: 12 }),
      yn('othIncome', 'Bạn có thu nhập khác không (cho thuê nhà, đầu tư, gia đình chu cấp...)?', 'Do you have any other income or money?'),
      F('othIncomes', 'list', 'Thu nhập khác', 'Other income', { show: Y('othIncome'), req: 1, row: [F('src', 'sel', 'Nguồn', 'Source', { req: 1, opts: [['F', 'Gia đình / bạn bè cho'], ['P', 'Cho thuê nhà, đất'], ['I', 'Đầu tư, lãi tiết kiệm'], ['O', 'Khác']] }), F('amt', 'num', 'Số tiền mỗi năm (VND)', 'Amount per year', { req: 1, max: 14 })] }),
      F('savings', 'num', 'Tiền tiết kiệm hiện có (VND)', 'How much money do you have in savings?', { req: 1, max: 14, hint: 'Tổng số dư trong sổ tiết kiệm / tài khoản sẽ nộp kèm hồ sơ' }),
      F('spend', 'num', 'Chi tiêu mỗi tháng của bạn (VND)', 'How much of your income do you spend each month?', { req: 1, max: 12, hint: 'Gồm tiền nhà, ăn uống, đi lại, chi cho gia đình' }),
      yn('payer', 'Có người khác trả một phần hay toàn bộ chi phí chuyến đi không?', 'Is anyone paying for part or all of your visit?'),
      F('payers', 'list', 'Người chi trả', 'Who is paying', { show: Y('payer'), req: 1, row: [F('name', 'name', 'Họ tên', 'Name', { req: 1, max: 80 }), F('addr', 'text', 'Địa chỉ', 'Address', { req: 1, max: 150 }), F('amt', 'num', 'Số tiền (VND)', 'Amount', { req: 1, max: 14 }), F('why', 'text', 'Vì sao họ trả', 'Why are they paying', { req: 1, max: 150 })] }),
    ] },
    { id: 'family', vi: 'Gia đình', f: [
      F('spName', 'name', 'Họ tên vợ/chồng', 'Partner name', { show: partner, req: 1, max: 80 }),
      F('spDob', 'date', 'Ngày sinh vợ/chồng', 'Partner date of birth', { show: partner, req: 1 }),
      country('spNat', 'Quốc tịch vợ/chồng', 'Partner nationality', { show: partner, req: 1 }),
      yn('spLive', 'Vợ/chồng có sống cùng bạn không?', 'Does your partner live with you?', { show: partner }),
      yn('spTravel', 'Vợ/chồng có đi Anh cùng bạn không?', 'Is your partner travelling with you to the UK?', { show: partner }),
      F('spPpt', 'raw', 'Số hộ chiếu vợ/chồng', 'Partner passport number', { show: d => partner(d) && d.spTravel === 'Y', max: 20 }),
      F('fName', 'name', 'Họ tên cha', "Father's name", { req: 1, max: 80, hint: 'Không biết thì ghi UNKNOWN' }),
      F('fDob', 'date', 'Ngày sinh cha', "Father's date of birth", { hint: 'Không nhớ ngày thì nhập năm' }),
      country('fNat', 'Quốc tịch cha', "Father's nationality", REQ),
      F('mName', 'name', 'Họ tên mẹ', "Mother's name", { req: 1, max: 80, hint: 'Không biết thì ghi UNKNOWN' }),
      F('mDob', 'date', 'Ngày sinh mẹ', "Mother's date of birth", { hint: 'Không nhớ ngày thì nhập năm' }),
      country('mNat', 'Quốc tịch mẹ', "Mother's nationality", REQ),
      yn('kid', 'Bạn có con không?', 'Do you have any children?'),
      F('kids', 'list', 'Các con', 'Children', { show: Y('kid'), req: 1, row: [F('name', 'name', 'Họ tên', 'Name', { req: 1, max: 80 }), F('dob', 'date', 'Ngày sinh', 'Date of birth', REQ), country('nat', 'Quốc tịch', 'Nationality', REQ), yn('live', 'Sống cùng bạn?', 'Does this child live with you?'), yn('travel', 'Đi Anh cùng bạn?', 'Is this child travelling with you?')] }),
      yn('dep', 'Có ai phụ thuộc tài chính vào bạn không (con nhỏ, cha mẹ già...)?', 'Does anyone rely on you for financial support?'),
      F('depExpl', 'area', 'Những ai, quan hệ thế nào', 'Give details', { show: Y('dep'), req: 1 }),
      yn('ukFam', 'Bạn có người thân trong gia đình đang ở Anh không?', 'Do you have any family in the UK?', { hint: 'Vợ/chồng, con, cha mẹ, anh chị em, ông bà, cháu...' }),
      F('ukFams', 'list', 'Người thân ở Anh', 'Family in the UK', { show: Y('ukFam'), req: 1, row: [F('name', 'name', 'Họ tên', 'Name', { req: 1, max: 80 }), F('rel', 'text', 'Quan hệ', 'Relationship', { req: 1, max: 40 }), country('nat', 'Quốc tịch', 'Nationality', REQ), F('st', 'sel', 'Tình trạng ở Anh', 'Immigration status', { req: 1, opts: IMM }), F('ppt', 'raw', 'Số hộ chiếu / BRP (nếu biết)', 'Passport or BRP number', { max: 20 })] }),
    ] },
    { id: 'history', vi: 'Lịch sử đi lại', f: [
      yn('beenUK', 'Trong 10 năm qua bạn đã đến Anh chưa?', 'Have you been to the UK in the past 10 years?'),
      F('ukVisits', 'list', 'Các lần đến Anh (tối đa 3 lần gần nhất)', 'UK visits', { show: Y('beenUK'), req: 1, row: [F('date', 'date', 'Ngày đến', 'Date of arrival', REQ), F('len', 'text', 'Ở bao lâu', 'Length of stay', { req: 1, max: 30 }), F('why', 'text', 'Mục đích', 'Reason', { req: 1, max: 60 })] }),
      yn('beenRich', 'Trong 10 năm qua bạn đã đến Mỹ, Úc, Canada, New Zealand, Thụy Sĩ hoặc các nước châu Âu (EEA) chưa?', 'Have you visited Australia, Canada, New Zealand, the USA, Switzerland or the European Economic Area in the past 10 years?'),
      F('richVisits', 'list', 'Các lần đi (mỗi nước tối đa 2 lần gần nhất)', 'Visits', { show: Y('beenRich'), req: 1, row: [country('c', 'Nước', 'Country', REQ), F('date', 'date', 'Ngày đến', 'Date of arrival', REQ), F('len', 'text', 'Ở bao lâu', 'Length of stay', { req: 1, max: 30 }), F('why', 'text', 'Mục đích', 'Reason', { req: 1, max: 60 })] }),
      yn('beenOther', 'Trong 10 năm qua bạn đã đi nước nào khác chưa?', 'Have you been to any other countries in the past 10 years?', { hint: 'Ví dụ Thái Lan, Hàn Quốc, Nhật, Singapore...' }),
      F('otherVisits', 'list', 'Các nước khác đã đến', 'Other countries visited', { show: Y('beenOther'), req: 1, row: [country('c', 'Nước', 'Country', REQ), F('date', 'date', 'Ngày đến', 'Date of arrival', REQ), F('len', 'text', 'Ở bao lâu', 'Length of stay', { max: 30 }), F('why', 'text', 'Mục đích', 'Reason', { max: 60 })] }),
      yn('ukApplied', 'Trong 10 năm qua bạn đã từng nộp đơn xin visa Anh chưa?', 'Have you applied for a UK visa in the past 10 years?'),
      F('ukAppliedExpl', 'area', 'Năm nộp, loại visa, kết quả', 'Give details', { show: Y('ukApplied'), req: 1 }),
      yn('ukMedical', 'Bạn đã từng điều trị y tế ở Anh chưa?', 'Have you ever had medical treatment in the UK?'), expl('ukMedical'),
      yn('ukNI', 'Bạn có mã số bảo hiểm quốc gia Anh (National Insurance number) không?', 'Do you have a UK National Insurance number?'),
      F('ukNIno', 'raw', 'Số National Insurance', 'National Insurance number', { show: Y('ukNI'), req: 1, max: 12 }),
      yn('ukLicence', 'Bạn có bằng lái xe Anh không?', 'Do you have a UK driving licence?'),
      yn('ukFunds', 'Bạn đã từng nhận trợ cấp nhà nước Anh (public funds) chưa?', 'Have you ever received public funds in the UK?'), expl('ukFunds'),
    ] },
    { id: 'sec', vi: 'Di trú, tiền án, an ninh', note: 'Đây là lời khai có giá trị pháp lý. Đọc từng câu và tự trả lời; không có câu nào được chọn sẵn. Khai sai có thể bị cấm nhập cảnh Anh 10 năm.',
      f: DS.UKSEC.flatMap(([k, en, vi, hint]) => [yn(k, vi, en, hint ? { hint } : {}), expl(k)]) },
  ];

  DS.FIELD = {};
  DS.SECTIONS.forEach(s => s.f.forEach(f => { DS.FIELD[f.k] = f; f.sec = s.id; }));

  DS.FORM = {
    id: 'ukvisit', name: 'visa Anh', title: 'Visa Anh · Standard Visitor', heading: 'THÔNG TIN KHAI VISA ANH (STANDARD VISITOR)',
    mark: 'UKVISIT-JSON-v1', file: 'VisaAnh', key: 'ukvisit-khach', share: 'Thông tin visa Anh',
    scan: { id: ['personal', 'ppt', 'contact'], trip: [], visa: [] },
    check(d, add, D, now) {
      const F = DS.FIELD;
      if (D('arrDate') && D('arrDate') < now) add('err', F.arrDate, 'Ngày đến Anh đã qua');
      if (D('arrDate') && D('depDate') && D('depDate') < D('arrDate')) add('err', F.depDate, 'Ngày rời Anh phải sau ngày đến');
      if (D('arrDate') && D('depDate') && (D('depDate') - D('arrDate')) / 864e5 > 183) add('err', F.depDate, 'Visa du lịch Anh chỉ cho ở tối đa 6 tháng mỗi lần');
      ['empStart', 'bizStart', 'homeSince'].forEach(k => { if (D(k) && D(k) > now) add('err', F[k], 'Ngày này nằm ở tương lai'); });
      if (D('nidExp') && D('nidExp') < now) add('warn', F.nidExp, 'CCCD đã hết hạn');
      const dob = D('dob');
      ['f', 'm'].forEach(p => { const t = D(p + 'Dob'); if (t && dob && dob.getFullYear() - t.getFullYear() < 13) add('warn', F[p + 'Dob'], `Tuổi ${p === 'f' ? 'cha' : 'mẹ'} không hợp lý so với ngày sinh của khách`); });
      if (+d.spend && +d.empPay && +d.spend > +d.empPay * 1.5 && !+d.savings) add('warn', F.spend, 'Chi tiêu mỗi tháng cao hơn nhiều so với lương. Kiểm tra lại số liệu');
    },
  };
})();
