// Bộ câu hỏi visa du lịch Úc (Visitor visa subclass 600, Tourist stream) cho form khách khai.
// Theo các trang của đơn online trên ImmiAccount và mẫu đơn giấy 1419.
// Các khóa trùng với form DS-160 (surname, given, dob, sex, nid, pptNum...) để dùng chung chức năng đọc căn cước / hộ chiếu.
(() => {
  const F = (k, t, vi, en, o) => Object.assign({ k, t, vi, en }, o);
  const Y = k => d => d[k] === 'Y';
  const REQ = { req: 1 };
  const country = (k, vi, en, o) => F(k, 'country', vi, en, o);
  const yn = (k, vi, en, o) => F(k, 'yn', vi, en, Object.assign({ req: 1 }, o));
  const expl = (k, o) => F(k + 'Expl', 'area', 'Ghi rõ chi tiết', 'Give details', Object.assign({ show: Y(k), req: 1 }, o));
  const REL = [['S', 'Vợ/chồng'], ['DF', 'Sống chung như vợ chồng'], ['FI', 'Hôn phu/hôn thê'], ['C', 'Con'], ['P', 'Cha/mẹ'], ['B', 'Anh/chị/em'], ['R', 'Họ hàng khác'], ['F', 'Bạn bè'], ['O', 'Khác']];
  const AUST = [['C', 'Công dân Úc'], ['PR', 'Thường trú nhân Úc'], ['NZ', 'Công dân New Zealand'], ['T', 'Visa tạm trú (du học, làm việc...)'], ['O', 'Khác / không biết']];
  const fullName = (k = 'name') => F(k, 'name', 'Họ và tên', 'Full name', { req: 1, max: 80 });

  // Câu hỏi lý lịch (Character) – mẫu 1419 câu 38, ImmiAccount trang Character declarations
  DS.CHARACTER = [
    ['chCharged', 'Has the applicant ever been charged with any offence that is currently awaiting legal action?', 'Bạn có đang bị buộc tội mà vụ việc chưa được xét xử xong không?'],
    ['chConvicted', 'Has the applicant ever been convicted of an offence in any country (including any conviction which is now removed from official records)?', 'Bạn đã từng bị kết án ở bất kỳ nước nào chưa (kể cả án đã được xóa)?'],
    ['chWarrant', 'Has the applicant ever been the subject of an arrest warrant or Interpol notice?', 'Bạn đã từng bị lệnh bắt hoặc bị Interpol truy nã chưa?'],
    ['chChildSex', 'Has the applicant ever been found guilty of a sexual offence involving a child (including where no conviction was recorded)?', 'Bạn đã từng bị kết tội xâm hại tình dục trẻ em chưa (kể cả không ghi án)?'],
    ['chSexReg', 'Has the applicant ever been named on a sex offender register?', 'Bạn có tên trong danh sách tội phạm tình dục không?'],
    ['chInsanity', 'Has the applicant ever been acquitted of an offence on the grounds of unsoundness of mind or insanity?', 'Bạn đã từng được tha tội vì lý do tâm thần chưa?'],
    ['chUnfit', 'Has the applicant ever been found by a court not fit to plead?', 'Bạn đã từng bị tòa án xác định không đủ năng lực ra tòa chưa?'],
    ['chSecurity', 'Has the applicant ever been directly or indirectly involved in, or associated with, activities which would represent a risk to national security in Australia or any other country?', 'Bạn đã từng trực tiếp hay gián tiếp liên quan đến hoạt động đe dọa an ninh quốc gia của Úc hoặc nước khác chưa?'],
    ['chWarCrime', 'Has the applicant ever been charged with, or indicted for genocide, war crimes, crimes against humanity, torture, slavery, or any other crime that is otherwise of a serious international concern?', 'Bạn đã từng bị buộc tội diệt chủng, tội ác chiến tranh, tội ác chống loài người, tra tấn, nô lệ hay tội ác quốc tế nghiêm trọng khác chưa?'],
    ['chCrimeAssoc', 'Has the applicant ever been associated with a person, group or organisation that has been or is involved in criminal conduct?', 'Bạn đã từng liên quan đến cá nhân, nhóm hay tổ chức phạm tội chưa?'],
    ['chViolence', 'Has the applicant ever been associated with an organisation engaged in violence or engaged in acts of violence (including war, insurgency, freedom fighting, terrorism, protest)?', 'Bạn đã từng liên quan đến tổ chức bạo lực, hoặc tham gia hành vi bạo lực (chiến tranh, nổi dậy, khủng bố, biểu tình bạo lực...) chưa?'],
    ['chMilitary', 'Has the applicant ever served in a military force, police force, state sponsored / private militia or intelligence agency (including secret police)?', 'Bạn đã từng phục vụ trong quân đội, công an, dân quân hoặc cơ quan tình báo chưa?', 'Tính cả nghĩa vụ quân sự và công an nghĩa vụ. Nếu có, ghi đơn vị, cấp bậc, thời gian.'],
    ['chTraining', 'Has the applicant ever undergone any military/paramilitary training, been trained in weapons/explosives or in the manufacture of chemical/biological products?', 'Bạn đã từng được huấn luyện quân sự / bán quân sự, huấn luyện vũ khí, chất nổ, hoặc sản xuất chất hóa học / sinh học chưa?', 'Tính cả học quân sự ở trường (giáo dục quốc phòng) nếu bạn muốn khai thận trọng; hỏi người làm hồ sơ nếu không chắc.'],
    ['chSmuggling', 'Has the applicant ever been involved in people smuggling or people trafficking offences?', 'Bạn đã từng liên quan đến tội đưa người trái phép hoặc buôn người chưa?'],
    ['chRemoved', 'Has the applicant ever been removed, deported or excluded from any country (including Australia)?', 'Bạn đã từng bị trục xuất hoặc bị cấm vào nước nào chưa (kể cả Úc)?'],
    ['chOverstay', 'Has the applicant ever overstayed their visa in any country (including Australia)?', 'Bạn đã từng ở quá hạn visa ở nước nào chưa (kể cả Úc)?'],
    ['chDebt', 'Has the applicant ever had any outstanding debts to the Australian Government or any public authority in Australia?', 'Bạn có đang nợ Chính phủ Úc hoặc cơ quan nhà nước nào của Úc không?'],
  ];

  DS.SECTIONS = [
    { id: 'start', vi: 'Chuyến đi', f: [
      F('arrDate', 'date', 'Ngày dự định đến Úc', 'Proposed arrival date', REQ),
      F('depDate', 'date', 'Ngày dự định rời Úc', 'Proposed departure date', REQ),
      F('stayLen', 'sel', 'Bạn muốn xin ở lại Úc tối đa bao lâu?', 'Length of stay', { req: 1, opts: [['3', 'Tối đa 3 tháng'], ['6', 'Tối đa 6 tháng'], ['12', 'Tối đa 12 tháng']] }),
      yn('multi', 'Bạn có muốn nhập cảnh Úc nhiều lần không?', 'Do you intend to enter Australia on more than one occasion?'),
      F('purpose', 'area', 'Bạn đến Úc để làm gì?', 'Why do you want to visit Australia?', { req: 1, hint: 'Ví dụ: du lịch Sydney, Melbourne 10 ngày cùng gia đình; thăm con đang du học ở Brisbane...' }),
      F('sigDates', 'list', 'Ngày quan trọng trong chuyến đi (nếu có)', 'Significant dates', { hint: 'Ví dụ: lễ tốt nghiệp của con, đám cưới, sự kiện có ngày cụ thể. Không có thì bỏ qua.', row: [F('date', 'date', 'Ngày', 'Date', REQ), F('v', 'text', 'Sự kiện', 'Event', { req: 1, max: 100 })] }),
      yn('group', 'Bạn có đi theo đoàn / tour không?', 'Is the applicant travelling as part of a group?'),
      F('groupName', 'text', 'Tên đoàn / công ty du lịch', 'Group name', { show: Y('group'), req: 1, max: 100 }),
      yn('sideTrip', 'Trong chuyến này có đi từ Úc sang nước khác rồi quay lại Úc không?', 'Are you likely to travel from Australia to another country and then return to Australia?'),
      expl('sideTrip', { vi: 'Đi nước nào, khoảng ngày nào?' }),
      yn('study', 'Bạn có định học khóa học nào ở Úc không?', 'Do you intend to study while in Australia?', { hint: 'Visa du lịch chỉ cho học khóa ngắn tối đa 3 tháng' }),
      F('studyCourse', 'text', 'Tên khóa học', 'Course name', { show: Y('study'), req: 1, max: 100 }),
      F('studyInst', 'text', 'Tên trường', 'Institution', { show: Y('study'), req: 1, max: 100 }),
      F('studyLen', 'text', 'Thời gian học', 'Duration', { show: Y('study'), req: 1, max: 40 }),
    ] },
    { id: 'personal', vi: 'Thông tin cá nhân', f: [
      F('surname', 'name', 'Họ', 'Family name', { req: 1, max: 50, hint: 'Đúng như hộ chiếu' }),
      F('given', 'name', 'Tên đệm và tên', 'Given names', { req: 1, max: 50, hint: 'Đúng như hộ chiếu' }),
      F('sex', 'sel', 'Giới tính', 'Sex', { req: 1, opts: [['M', 'Nam'], ['F', 'Nữ']] }),
      F('dob', 'date', 'Ngày sinh', 'Date of birth', REQ),
      F('pobCity', 'text', 'Nơi sinh (tỉnh / thành phố)', 'Town / City of birth', { req: 1, max: 50, hint: 'Theo hộ chiếu, ví dụ: HA NOI' }),
      country('pobCountry', 'Nước nơi sinh', 'Country of birth', REQ),
      F('marital', 'sel', 'Tình trạng hôn nhân', 'Relationship status', { req: 1, opts: [['M', 'Đã kết hôn'], ['DF', 'Sống chung như vợ chồng (chưa đăng ký)'], ['E', 'Đã đính hôn'], ['D', 'Đã ly hôn'], ['L', 'Ly thân'], ['W', 'Góa'], ['N', 'Chưa kết hôn']] }),
      yn('othNames', 'Bạn từng dùng tên khác không (tên khai sinh khác, tên cũ, bí danh...)?', 'Has the applicant been known by any other names?'),
      F('aliases', 'list', 'Tên khác', 'Other names', { show: Y('othNames'), req: 1, row: [F('surname', 'name', 'Họ', 'Family name', { req: 1, max: 50 }), F('given', 'name', 'Tên', 'Given names', { req: 1, max: 50 })] }),
    ] },
    { id: 'ppt', vi: 'Hộ chiếu và giấy tờ', f: [
      F('pptNum', 'raw', 'Số hộ chiếu', 'Passport number', { req: 1, max: 20 }),
      country('pptCountry', 'Nước cấp hộ chiếu', 'Country of passport', REQ),
      country('nat', 'Quốc tịch', 'Nationality of passport holder', REQ),
      F('pptIssue', 'date', 'Ngày cấp', 'Date of issue', REQ),
      F('pptExp', 'date', 'Ngày hết hạn', 'Date of expiry', REQ),
      F('pptPlace', 'text', 'Nơi cấp', 'Place of issue / issuing authority', { req: 1, max: 60, hint: 'Ví dụ: CUC QUAN LY XUAT NHAP CANH' }),
      F('nid', 'raw', 'Số CCCD / căn cước', 'National identity card number', { req: 1, max: 20, hint: '12 số' }),
      yn('othNat', 'Bạn có quốc tịch nước khác không?', 'Is the applicant a citizen of any other country?'),
      F('othNats', 'list', 'Quốc tịch khác', 'Other citizenships', { show: Y('othNat'), req: 1, row: [country('c', 'Nước', 'Country', REQ)] }),
      yn('othPpt', 'Bạn có hộ chiếu khác còn hạn không?', 'Does the applicant have other current passports?'),
      F('othPpts', 'list', 'Hộ chiếu khác', 'Other passports', { show: Y('othPpt'), req: 1, row: [F('num', 'raw', 'Số hộ chiếu', 'Passport number', { req: 1, max: 20 }), country('c', 'Nước cấp', 'Country of passport', REQ)] }),
      yn('auVisaNow', 'Bạn có đang giữ visa Úc còn hạn không?', 'Does the applicant currently hold an Australian visa?'),
    ] },
    { id: 'contact', vi: 'Địa chỉ và liên lạc', f: [
      country('curCountry', 'Bạn đang ở nước nào?', 'Current location', REQ),
      F('curStatus', 'sel', 'Tư cách của bạn ở nước đó', 'Legal status in current location', { req: 1, opts: [['C', 'Công dân'], ['PR', 'Thường trú nhân'], ['V', 'Khách du lịch'], ['ST', 'Du học sinh'], ['W', 'Visa lao động'], ['O', 'Khác']] }),
      F('homeAddr', 'text', 'Địa chỉ nhà (số nhà, đường, phường/xã, quận/huyện)', 'Residential address', { req: 1, max: 150, hint: 'Địa chỉ đang ở, không dùng hộp thư bưu điện' }),
      F('homeCity', 'text', 'Tỉnh / Thành phố', 'Town / City', { req: 1, max: 50 }),
      F('homeZip', 'raw', 'Mã bưu chính (nếu biết)', 'Postcode', { max: 10 }),
      country('homeCountry', 'Nước', 'Country', REQ),
      yn('mailSame', 'Địa chỉ nhận thư giống địa chỉ nhà?', 'Is the postal address the same as the residential address?'),
      F('mailAddr', 'text', 'Địa chỉ nhận thư', 'Postal address', { show: d => d.mailSame === 'N', req: 1, max: 200 }),
      F('phone', 'phone', 'Số di động', 'Mobile phone', REQ),
      F('phoneHome', 'phone', 'Số điện thoại nhà (nếu có)', 'Home phone'),
      F('phoneWork', 'phone', 'Số điện thoại cơ quan (nếu có)', 'Business phone'),
      F('email', 'email', 'Email', 'Email address', { req: 1, hint: 'Bộ Di trú Úc gửi thư và kết quả qua email này' }),
    ] },
    { id: 'family', vi: 'Gia đình và người quen ở Úc', f: [
      yn('comp', 'Có người nhà đi cùng bạn sang Úc không?', 'Are you travelling to Australia with any family members?'),
      F('comps', 'list', 'Người nhà đi cùng', 'Family members travelling with you', { show: Y('comp'), req: 1, hint: 'Mỗi người cần một bộ hồ sơ riêng', row: [fullName(), F('rel', 'sel', 'Quan hệ với bạn', 'Relationship', { req: 1, opts: REL }), F('dob', 'date', 'Ngày sinh', 'Date of birth', REQ)] }),
      yn('nonTravel', 'Bạn có vợ/chồng, con, hoặc hôn phu/hôn thê KHÔNG đi cùng không?', 'Does the applicant have any members of their family unit not travelling to Australia?', { hint: 'Tính cả con trên 18 tuổi' }),
      F('nonTravels', 'list', 'Người nhà không đi cùng', 'Non-accompanying family members', { show: Y('nonTravel'), req: 1, row: [fullName(), F('sex', 'sel', 'Giới tính', 'Sex', { req: 1, opts: [['M', 'Nam'], ['F', 'Nữ']] }), F('dob', 'date', 'Ngày sinh', 'Date of birth', REQ), F('rel', 'sel', 'Quan hệ với bạn', 'Relationship', { req: 1, opts: REL }), country('c', 'Quốc tịch', 'Citizenship', REQ), F('addr', 'text', 'Địa chỉ trong thời gian bạn ở Úc', 'Address while you are in Australia', { req: 1, max: 150 })] }),
      yn('rela', 'Bạn có người thân ở Úc không?', 'Do you have any relatives in Australia?'),
      F('relas', 'list', 'Người thân ở Úc', 'Relatives in Australia', { show: Y('rela'), req: 1, row: [fullName(), F('dob', 'date', 'Ngày sinh', 'Date of birth'), F('rel', 'sel', 'Quan hệ với bạn', 'Relationship', { req: 1, opts: REL }), F('addr', 'text', 'Địa chỉ ở Úc', 'Address in Australia', { req: 1, max: 150 }), F('st', 'sel', 'Tình trạng ở Úc', 'Status in Australia', { req: 1, opts: AUST })] }),
      yn('friend', 'Bạn có bạn bè hoặc người quen ở Úc không?', 'Do you have any friends or contacts in Australia?'),
      F('friends', 'list', 'Bạn bè / người quen ở Úc', 'Friends or contacts in Australia', { show: Y('friend'), req: 1, row: [fullName(), F('dob', 'date', 'Ngày sinh', 'Date of birth'), F('rel', 'text', 'Quen thế nào', 'Relationship', { req: 1, max: 60 }), F('addr', 'text', 'Địa chỉ ở Úc', 'Address in Australia', { req: 1, max: 150 }), F('st', 'sel', 'Tình trạng ở Úc', 'Status in Australia', { req: 1, opts: AUST })] }),
    ] },
    { id: 'work', vi: 'Công việc', f: [
      F('empStatus', 'sel', 'Hiện bạn đang', 'Current employment status', { req: 1, opts: [['E', 'Đi làm (làm thuê)'], ['S', 'Tự kinh doanh / chủ doanh nghiệp'], ['R', 'Đã nghỉ hưu'], ['ST', 'Đi học'], ['U', 'Không có việc làm'], ['O', 'Khác (nội trợ...)']] }),
      F('empName', 'text', 'Tên công ty / cơ sở kinh doanh', 'Employer / business name', { show: d => ['E', 'S'].includes(d.empStatus), req: 1, max: 100 }),
      F('empAddr', 'text', 'Địa chỉ công ty', 'Employer address', { show: d => ['E', 'S'].includes(d.empStatus), req: 1, max: 150 }),
      F('empPhone', 'phone', 'Điện thoại công ty', 'Employer phone', { show: d => ['E', 'S'].includes(d.empStatus), req: 1 }),
      F('empPos', 'text', 'Chức vụ', 'Position / title', { show: d => ['E', 'S'].includes(d.empStatus), req: 1, max: 60 }),
      F('empStart', 'date', 'Bắt đầu làm từ', 'Start date', { show: d => ['E', 'S'].includes(d.empStatus), req: 1 }),
      F('retYear', 'num', 'Năm nghỉ hưu', 'Year of retirement', { show: d => d.empStatus === 'R', req: 1, max: 4 }),
      F('stuCourse', 'text', 'Ngành / khóa học', 'Course', { show: d => d.empStatus === 'ST', req: 1, max: 100 }),
      F('stuInst', 'text', 'Tên trường', 'Institution', { show: d => d.empStatus === 'ST', req: 1, max: 100 }),
      F('stuStart', 'date', 'Học từ', 'Start date', { show: d => d.empStatus === 'ST', req: 1 }),
      F('empExpl', 'area', 'Mô tả thêm', 'Give details', { show: d => ['U', 'O'].includes(d.empStatus), req: 1, hint: 'Không có việc làm: ghi lý do và công việc gần nhất. Khác: ghi rõ (ví dụ nội trợ, chồng/vợ chu cấp).' }),
    ] },
    { id: 'money', vi: 'Tài chính', f: [
      F('fund', 'area', 'Bạn chi trả chuyến đi bằng cách nào?', 'How will you support yourself financially during your stay?', { req: 1, hint: 'Ví dụ: tiền tiết kiệm cá nhân 500 triệu, lương 30 triệu/tháng; hoặc con ở Úc chi trả.' }),
      yn('sponsor', 'Có ai khác hỗ trợ chi phí, chỗ ở hoặc mặt khác cho chuyến đi không?', 'Will someone else support your visit?'),
      F('sponsors', 'list', 'Người hỗ trợ', 'Supporting persons', { show: Y('sponsor'), req: 1, row: [fullName(), F('dob', 'date', 'Ngày sinh', 'Date of birth'), F('rel', 'sel', 'Quan hệ với bạn', 'Relationship', { req: 1, opts: REL }), F('addr', 'text', 'Địa chỉ', 'Address', { req: 1, max: 150 }), F('type', 'sel', 'Hỗ trợ gì', 'Type of support', { req: 1, opts: [['F', 'Tài chính'], ['A', 'Chỗ ở'], ['FA', 'Tài chính và chỗ ở'], ['O', 'Khác']] })] }),
    ] },
    { id: 'health', vi: 'Sức khỏe', note: 'Trả lời đúng sự thật. Nếu có, Bộ Di trú Úc có thể yêu cầu khám sức khỏe.', f: [
      yn('hOutside', 'Trong 5 năm qua, bạn có ở nước ngoài (ngoài Việt Nam) liên tục trên 3 tháng không?', 'In the last five years, has the applicant visited or lived outside their country of passport, for more than 3 consecutive months? (excluding time in Australia)'),
      F('hOutsides', 'list', 'Các nước đã ở trên 3 tháng', 'Countries', { show: Y('hOutside'), req: 1, row: [country('c', 'Nước', 'Country', REQ), F('from', 'date', 'Từ ngày', 'From', REQ), F('to', 'date', 'Đến ngày', 'To', REQ)] }),
      yn('hHospital', 'Bạn có định vào bệnh viện hay cơ sở y tế (kể cả viện dưỡng lão) khi ở Úc không?', 'Does the applicant intend to enter a hospital or a health care facility (including nursing homes) while in Australia?'), expl('hHospital'),
      yn('hHealthJob', 'Bạn có định làm hoặc học để làm bác sĩ, nha sĩ, y tá, hộ sinh, nhân viên cấp cứu ở Úc không?', 'Does the applicant intend to work as, or study to be, a doctor, dentist, nurse or paramedic during their stay in Australia?'), expl('hHealthJob'),
      yn('hTB', 'Bạn đã từng hoặc đang bị lao, tiếp xúc gần người bị lao, hoặc chụp X-quang phổi có bất thường chưa?', 'Has the applicant ever had, or currently have, tuberculosis; been in close contact with a family member that has active tuberculosis; or ever had a chest x-ray which showed an abnormality?'), expl('hTB'),
      yn('hCost', 'Khi ở Úc, bạn có dự kiến phải chi trả chi phí y tế hoặc điều trị cho bệnh (máu, ung thư, tim, viêm gan B/C, HIV, thận, tâm thần, đang mang thai, bệnh hô hấp phải nhập viện / thở oxy...) không?', 'During their proposed visit to Australia, does the applicant expect to incur medical costs, or require treatment or medical follow up for: blood disorder; cancer; heart disease; hepatitis B or C and/or liver disease; HIV infection, including AIDS; kidney disease, including dialysis; mental illness; pregnancy; respiratory disease that has required hospital admission or oxygen therapy; other?'), expl('hCost'),
      yn('hAssist', 'Bạn có cần hỗ trợ đi lại hoặc chăm sóc vì bệnh không?', 'Does the applicant require assistance with mobility or care due to a medical condition?'), expl('hAssist'),
      yn('hExam', 'Trong 12 tháng qua, bạn đã khám sức khỏe cho hồ sơ visa Úc chưa?', 'Has the applicant undertaken a health examination for an Australian visa in the last 12 months?'),
      F('hExamExpl', 'area', 'Ghi rõ (kèm mã HAP ID nếu có)', 'Give details, including HAP ID if available', { show: Y('hExam'), req: 1 }),
    ] },
    { id: 'char', vi: 'Lý lịch', note: 'Đây là lời khai có giá trị pháp lý. Đọc từng câu và tự trả lời; không có câu nào được chọn sẵn.',
      f: DS.CHARACTER.flatMap(([k, en, vi, hint]) => [yn(k, vi, en, hint ? { hint } : {}), expl(k)]) },
    { id: 'hist', vi: 'Lịch sử visa', f: [
      yn('beenAU', 'Bạn từng đến Úc chưa?', 'Has the applicant previously travelled to Australia?'),
      F('auVisits', 'list', 'Các lần đến Úc', 'Previous travel to Australia', { show: Y('beenAU'), req: 1, row: [F('date', 'date', 'Ngày đến', 'Date of arrival', REQ), F('len', 'text', 'Ở bao lâu', 'Length of stay', { req: 1, max: 30 }), F('visa', 'text', 'Loại visa (nếu nhớ)', 'Visa type', { max: 40 })] }),
      yn('auApplied', 'Bạn từng nộp đơn xin visa Úc chưa (kể cả bị từ chối)?', 'Has the applicant previously applied for an Australian visa?'),
      F('auGrant', 'raw', 'Số visa / mã hồ sơ gần nhất (nếu nhớ)', 'Grant number / Transaction reference number', { show: Y('auApplied'), max: 20 }),
      yn('auBreach', 'Bạn đã từng ở Úc mà vi phạm điều kiện visa hoặc ở quá hạn chưa?', 'Has the applicant ever been in Australia and not complied with visa conditions or departed Australia outside their authorised period of stay?'), expl('auBreach'),
      yn('refused', 'Bạn đã từng bị từ chối visa hoặc bị hủy visa ở Úc hay nước nào khác chưa?', 'Has the applicant ever had an application for entry to or further stay in Australia or any other country refused, or had a visa cancelled?', { hint: 'Khai đúng cả những lần trượt visa Mỹ, Canada, Hàn... trước đây.' }), expl('refused'),
      yn('traveled', '10 năm qua bạn đã đi những nước nào khác chưa?', 'Has the applicant travelled to any other countries in the last 10 years?', { hint: 'Giúp chứng minh lịch sử du lịch tốt' }),
      F('countries', 'list', 'Các nước đã đến', 'Countries visited', { show: Y('traveled'), req: 1, row: [country('c', 'Nước', 'Country', REQ), F('year', 'num', 'Năm', 'Year', { max: 4 })] }),
    ] },
  ];

  DS.FIELD = {};
  DS.SECTIONS.forEach(s => s.f.forEach(f => { DS.FIELD[f.k] = f; f.sec = s.id; }));

  DS.FORM = {
    id: 'uc600', name: 'visa Úc', title: 'Visa Úc · Subclass 600', heading: 'THÔNG TIN KHAI VISA ÚC (SUBCLASS 600)',
    mark: 'AU600-JSON-v1', file: 'VisaUc', key: 'uc600-khach', share: 'Thông tin visa Úc',
    scan: { id: ['personal', 'ppt', 'contact'], trip: [], visa: [] }, trip: { arr: 'arrDate', dep: 'depDate', where: 'Úc' },
    check(d, add, D, now) {
      const F = DS.FIELD;
      if (D('arrDate') && D('arrDate') < now) add('err', F.arrDate, 'Ngày đến Úc đã qua');
      if (D('arrDate') && D('depDate') && D('depDate') < D('arrDate')) add('err', F.depDate, 'Ngày rời Úc phải sau ngày đến');
      if (D('arrDate') && D('depDate') && d.stayLen) { const m = (D('depDate') - D('arrDate')) / 864e5 / 30.4; if (m > +d.stayLen) add('warn', F.stayLen, `Chuyến đi dài khoảng ${Math.ceil(m)} tháng, dài hơn thời gian xin ở lại`); }
      if (D('empStart') && D('empStart') > now) add('err', F.empStart, 'Ngày bắt đầu làm việc nằm ở tương lai');
      if (d.marital && ['M', 'DF', 'E'].includes(d.marital) && d.nonTravel === 'N' && d.comp !== 'Y') add('warn', F.nonTravel, 'Đang khai có vợ/chồng nhưng không có ai đi cùng hay ở lại. Kiểm tra lại câu này');
    },
  };
})();
