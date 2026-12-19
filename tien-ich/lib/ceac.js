// Ánh xạ hồ sơ -> các ô trên từng trang DS-160 của CEAC.
// Mã ô được rút gọn: 'tbxAPP_SURNAME' = ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_SURNAME; '!x' = không có FormView1.
// Nếu CEAC đổi mã ô, chỉ cần sửa file này.
(() => {
  const build = (d, defs, pre = '', tag = '') => {
    const S = []; const f = k => defs[k], lab = k => tag + f(k).en;
    const on = k => DS.visible(f(k), d.__top || d, d);
    const api = {
      S,
      t(k, id, na) { // ô chữ, na = ô "Does Not Apply / Do Not Know"
        if (!on(k)) return; const v = DS.val(d, f(k));
        if (na) S.push({ op: 'chk', id: pre + na, v: !v && !DS.required(f(k), d), l: lab(k) + ' – Does Not Apply', quiet: !!v });
        if (v) S.push({ op: 'text', id: pre + id, v, l: lab(k) });
        else if (DS.required(f(k), d)) S.push({ op: 'blank', l: lab(k) });
      },
      s(k, id) { if (!on(k)) return; const v = d[k]; S.push(v ? { op: 'sel', id: pre + id, v, alt: DS.optText(f(k).opts ? {} : f(k), v), vi: DS.optText(f(k), v), l: lab(k) } : { op: 'blank', l: lab(k), opt: !DS.required(f(k), d) }); },
      r(k, id, ek, eid) {
        if (!on(k)) return; const v = d[k];
        S.push(v ? { op: 'radio', id: pre + id, v, l: lab(k) } : { op: 'blank', l: lab(k) });
        if (ek && v === 'Y') api.t(ek, eid);
      },
      d(k, dd, mm, yy) {
        if (!on(k)) return; const p = DS.ceacDate(d[k]);
        if (!d[k]) return S.push({ op: 'blank', l: lab(k), opt: !DS.required(f(k), d) });
        [['sel', dd, p.d], ['sel', mm, p.m], ['text', yy, p.y]].forEach(([op, id, v], i) => S.push(v ? { op, id: pre + id, v, l: lab(k) } : { op: 'blank', l: lab(k) + [' (day)', ' (month)', ' (year)'][i] }));
      },
      a(k, l1, l2) { if (!on(k)) return; const v = DS.val(d, f(k)); if (!v) return S.push({ op: 'blank', l: lab(k) }); const [x, y] = DS.splitAddr(v); S.push({ op: 'text', id: pre + l1, v: x, l: lab(k) }, { op: 'text', id: pre + l2, v: y, l: lab(k) + ' (Line 2)', opt: 1 }); },
      // Danh sách lặp: bấm "Add Another" cho từng dòng thêm
      list(k, dl, add, probe, fn) {
        if (!on(k)) return; const rows = d[k] || []; if (!rows.length) return S.push({ op: 'blank', l: lab(k) });
        const rd = Object.fromEntries(f(k).row.map(g => [g.k, g])), n2 = i => String(i).padStart(2, '0');
        rows.forEach((r, i) => {
          const p = `${dl}_ctl${n2(i)}_`;
          if (i) S.push({ op: 'add', id: `${dl}_ctl${n2(i - 1)}_${add}`, probe: p + probe, l: `${lab(k)} #${i + 1}` });
          fn(build(Object.assign(Object.create({ __top: d }), r), rd, p, `${f(k).en} #${i + 1}: `));
        });
        S.push({ op: 'extra', id: `${dl}_ctl${n2(rows.length)}_${probe}`, l: lab(k), n: rows.length });
      },
      push: x => S.push(x),
    };
    // Dòng con ghi chung vào danh sách cha
    const list = api.list; api.list = (k, dl, add, probe, fn) => list(k, dl, add, probe, c => { fn(c); S.push(...c.S); });
    return api;
  };

  const spouseBase = b => {
    b.s('spNat', 'ddlSpouseNatDropDownList');
  };
  DS.PAGES = [
    { id: 'start', name: 'Trang bắt đầu', probe: '!ucLocation_ddlLocation', fn: b => b.s('location', '!ucLocation_ddlLocation') },
    { id: 'p1', name: 'Personal Information 1', probe: 'tbxAPP_SURNAME', fn: b => {
      b.t('surname', 'tbxAPP_SURNAME'); b.t('given', 'tbxAPP_GIVEN_NAME'); b.t('native', 'tbxAPP_FULL_NAME_NATIVE', 'cbexAPP_FULL_NAME_NATIVE_NA');
      b.r('othNames', 'rblOtherNames'); b.list('aliases', 'DListAlias', 'InsertButtonAlias', 'tbxSURNAME', r => { r.t('surname', 'tbxSURNAME'); r.t('given', 'tbxGIVEN_NAME'); });
      b.r('telecode', 'rblTelecodeQuestion'); b.s('sex', 'ddlAPP_GENDER'); b.s('marital', 'ddlAPP_MARITAL_STATUS');
      b.d('dob', 'ddlDOBDay', 'ddlDOBMonth', 'tbxDOBYear'); b.t('pobCity', 'tbxAPP_POB_CITY'); b.t('pobState', 'tbxAPP_POB_ST_PROVINCE', 'cbexAPP_POB_ST_PROVINCE_NA'); b.s('pobCountry', 'ddlAPP_POB_CNTRY');
    } },
    { id: 'p2', name: 'Personal Information 2', probe: 'ddlAPP_NATL', fn: (b, d) => {
      b.s('nat', 'ddlAPP_NATL'); b.r('othNat', 'rblAPP_OTH_NATL_IND');
      b.list('othNats', 'dtlOTHER_NATL', 'InsertButtonOTHER_NATL', 'ddlOTHER_NATL', r => { r.s('c', 'ddlOTHER_NATL'); r.r('hasPpt', 'rblOTHER_PPT_IND'); r.t('ppt', 'tbxOTHER_PPT_NUM'); });
      b.r('permRes', 'rblPermResOtherCntryInd'); b.list('permResList', 'dtlOthPermResCntry', 'InsertButtonOTHER_PERM_RES', 'ddlOthPermResCntry', r => r.s('c', 'ddlOthPermResCntry'));
      b.t('nid', 'tbxAPP_NATIONAL_ID', 'cbexAPP_NATIONAL_ID_NA');
      const ssn = String(d.ssn || '').replace(/\D/g, '');
      b.push({ op: 'chk', id: 'cbexAPP_SSN_NA', v: !ssn, l: 'U.S. Social Security Number – Does Not Apply', quiet: !!ssn });
      if (ssn.length === 9) [['tbxAPP_SSN1', 0, 3], ['tbxAPP_SSN2', 3, 5], ['tbxAPP_SSN3', 5, 9]].forEach(([id, x, y]) => b.push({ op: 'text', id, v: ssn.slice(x, y), l: 'U.S. Social Security Number' }));
      b.t('tax', 'tbxAPP_TAX_ID', 'cbexAPP_TAX_ID_NA');
    } },
    { id: 'travel', name: 'Travel Information', probe: 'dlPrincipalAppTravel_ctl00_ddlPurposeOfTrip', fn: (b, d) => {
      const L = 'Purpose of Trip to the U.S.';
      if (d.purpose) b.push({ op: 'sel', id: 'dlPrincipalAppTravel_ctl00_ddlPurposeOfTrip', v: 'B', l: L }); b.s('purpose', 'dlPrincipalAppTravel_ctl00_ddlOtherPurpose');
      b.r('plans', 'rblSpecificTravel');
      b.d('arrDate', 'ddlARRIVAL_US_DTEDay', 'ddlARRIVAL_US_DTEMonth', 'tbxARRIVAL_US_DTEYear'); b.t('arrFlight', 'tbxArriveFlight'); b.t('arrCity', 'tbxArriveCity');
      b.d('depDate', 'ddlDEPARTURE_US_DTEDay', 'ddlDEPARTURE_US_DTEMonth', 'tbxDEPARTURE_US_DTEYear'); b.t('depFlight', 'tbxDepartFlight'); b.t('depCity', 'tbxDepartCity');
      b.list('places', 'dtlTravelLoc', 'InsertButtonTravelLoc', 'tbxSPECTRAVEL_LOCATION', r => r.t('v', 'tbxSPECTRAVEL_LOCATION'));
      b.d('intDate', 'ddlTRAVEL_DTEDay', 'ddlTRAVEL_DTEMonth', 'tbxTRAVEL_DTEYear'); b.s('losUnit', 'ddlTRAVEL_LOS_CD'); if (d.losUnit !== 'H') b.t('los', 'tbxTRAVEL_LOS');
      b.a('stayAddr', 'tbxStreetAddress1', 'tbxStreetAddress2'); b.t('stayCity', 'tbxCity'); b.s('stayState', 'ddlTravelState'); b.t('stayZip', 'tbZIPCode');
      b.s('payer', 'ddlWhoIsPaying'); b.t('payerSurname', 'tbxPayerSurname'); b.t('payerGiven', 'tbxPayerGivenName'); b.t('payerCo', 'tbxPayingCompany'); b.t('payerPhone', 'tbxPayerPhone');
      b.t('payerEmail', 'tbxPAYER_EMAIL_ADDR', 'cbxDNAPAYER_EMAIL_ADDR_NA'); b.s('payerRel', 'ddlPayerRelationship'); b.t('payerCoRel', 'tbxCompanyRelation'); b.r('payerSame', 'rblPayerAddrSameAsInd');
      b.a('payerAddr', 'tbxPayerStreetAddress1', 'tbxPayerStreetAddress2'); b.t('payerCity', 'tbxPayerCity'); b.t('payerState', 'tbxPayerStateProvince', 'cbxDNAPayerStateProvince'); b.t('payerZip', 'tbxPayerPostalZIPCode', 'cbxDNAPayerPostalZIPCode'); b.s('payerCountry', 'ddlPayerCountry');
    } },
    { id: 'comp', name: 'Travel Companions', probe: 'rblOtherPersonsTravelingWithYou_0', fn: b => {
      b.r('hasComp', 'rblOtherPersonsTravelingWithYou'); b.r('group', 'rblGroupTravel'); b.t('groupName', 'tbxGroupName');
      b.list('comps', 'dlTravelCompanions', 'InsertButtonPrincipalPOT', 'tbxSurname', r => { r.t('surname', 'tbxSurname'); r.t('given', 'tbxGivenName'); r.s('rel', 'ddlTCRelationship'); });
    } },
    { id: 'prev', name: 'Previous U.S. Travel', probe: 'rblPREV_US_TRAVEL_IND_0', fn: b => {
      b.r('beenUS', 'rblPREV_US_TRAVEL_IND');
      b.list('visits', 'dtlPREV_US_VISIT', 'InsertButtonPREV_US_VISIT', 'tbxPREV_US_VISIT_DTEYear', r => { r.d('date', 'ddlPREV_US_VISIT_DTEDay', 'ddlPREV_US_VISIT_DTEMonth', 'tbxPREV_US_VISIT_DTEYear'); r.s('unit', 'ddlPREV_US_VISIT_LOS_CD'); r.t('los', 'tbxPREV_US_VISIT_LOS'); });
      b.r('usLic', 'rblPREV_US_DRIVER_LIC_IND'); b.list('lics', 'dtlUS_DRIVER_LICENSE', 'InsertButtonUS_DRIVER_LICENSE', 'ddlUS_DRIVER_LICENSE_STATE', r => { r.t('num', 'tbxUS_DRIVER_LICENSE', 'cbxUS_DRIVER_LICENSE_NA'); r.s('state', 'ddlUS_DRIVER_LICENSE_STATE'); });
      b.r('hadVisa', 'rblPREV_VISA_IND'); b.d('visaDate', 'ddlPREV_VISA_ISSUED_DTEDay', 'ddlPREV_VISA_ISSUED_DTEMonth', 'tbxPREV_VISA_ISSUED_DTEYear'); b.t('visaNum', 'tbxPREV_VISA_FOIL_NUMBER', 'cbxPREV_VISA_FOIL_NUMBER_NA');
      b.r('sameType', 'rblPREV_VISA_SAME_TYPE_IND'); b.r('sameCountry', 'rblPREV_VISA_SAME_CNTRY_IND'); b.r('tenPrint', 'rblPREV_VISA_TEN_PRINT_IND');
      b.r('visaLost', 'rblPREV_VISA_LOST_IND'); b.t('visaLostYear', 'tbxPREV_VISA_LOST_YEAR'); b.t('visaLostExpl', 'tbxPREV_VISA_LOST_EXPL'); b.r('visaCancel', 'rblPREV_VISA_CANCELLED_IND', 'visaCancelExpl', 'tbxPREV_VISA_CANCELLED_EXPL');
      b.r('refused', 'rblPREV_VISA_REFUSED_IND', 'refusedExpl', 'tbxPREV_VISA_REFUSED_EXPL'); b.r('petition', 'rblIV_PETITION_IND', 'petitionExpl', 'tbxIV_PETITION_EXPL');
    } },
    { id: 'contact', name: 'Address and Phone', probe: 'tbxAPP_ADDR_LN1', fn: (b, d) => {
      const A = (p, P, c) => { b.a(p + 'Addr', `tbx${P}_ADDR_LN1`, `tbx${P}_ADDR_LN2`); b.t(p + 'City', `tbx${P}_ADDR_CITY`); b.t(p + 'State', `tbx${P}_ADDR_STATE`, `cbex${P}_ADDR_STATE_NA`); b.t(p + 'Zip', `tbx${P}_ADDR_POSTAL_CD`, `cbex${P}_ADDR_POSTAL_CD_NA`); b.s(p + 'Country', c); };
      A('home', 'APP', 'ddlCountry'); b.r('mailSame', 'rblMailingAddrSame'); A('mail', 'MAILING', 'ddlMailCountry');
      b.t('phone', 'tbxAPP_HOME_TEL'); b.t('phone2', 'tbxAPP_MOBILE_TEL', 'cbexAPP_MOBILE_TEL_NA'); b.t('phoneWork', 'tbxAPP_BUS_TEL', 'cbexAPP_BUS_TEL_NA');
      b.r('othPhone', 'rblAddPhone'); b.list('othPhones', 'dtlAddPhone', 'InsertButtonADDL_PHONE', 'tbxAddPhoneInfo', r => r.t('v', 'tbxAddPhoneInfo'));
      b.t('email', 'tbxAPP_EMAIL_ADDR'); b.r('othEmail', 'rblAddEmail'); b.list('othEmails', 'dtlAddEmail', 'InsertButtonADDL_EMAIL', 'tbxAddEmailInfo', r => r.t('v', 'tbxAddEmailInfo'));
      if (d.hasSocial === 'N') b.push({ op: 'sel', id: 'dtlSocial_ctl00_ddlSocialMedia', v: 'NONE', l: 'Social Media Provider/Platform' }); else if (!d.hasSocial) b.push({ op: 'blank', l: 'Social Media' });
      b.list('socials', 'dtlSocial', 'InsertButtonSOCIAL_MEDIA_INFO', 'ddlSocialMedia', r => { r.s('p', 'ddlSocialMedia'); r.t('h', 'tbxSocialMediaIdent'); });
      b.r('othSocial', 'rblAddSocial'); b.list('othSocials', 'dtlAddSocial', 'InsertButtonADDL_SOCIAL_MEDIA', 'tbxAddSocialPlat', r => { r.t('p', 'tbxAddSocialPlat'); r.t('h', 'tbxAddSocialHand'); });
    } },
    { id: 'ppt', name: 'Passport Information', probe: 'ddlPPT_TYPE', fn: b => {
      b.s('pptType', 'ddlPPT_TYPE'); b.t('pptNum', 'tbxPPT_NUM'); b.t('pptBook', 'tbxPPT_BOOK_NUM', 'cbexPPT_BOOK_NUM_NA'); b.s('pptCountry', 'ddlPPT_ISSUED_CNTRY'); b.t('pptCity', 'tbxPPT_ISSUED_IN_CITY'); b.t('pptState', 'tbxPPT_ISSUED_IN_STATE'); b.s('pptInCountry', 'ddlPPT_ISSUED_IN_CNTRY');
      b.d('pptIssue', 'ddlPPT_ISSUED_DTEDay', 'ddlPPT_ISSUED_DTEMonth', 'tbxPPT_ISSUEDYear'); b.d('pptExp', 'ddlPPT_EXPIRE_DTEDay', 'ddlPPT_EXPIRE_DTEMonth', 'tbxPPT_EXPIREYear');
      b.r('lostPpt', 'rblLOST_PPT_IND'); b.list('lostPpts', 'dtlLostPPT', 'InsertButtonLostPPT', 'ddlLOST_PPT_NATL', r => { r.t('num', 'tbxLOST_PPT_NUM', 'cbxLOST_PPT_NUM_UNKN_IND'); r.s('c', 'ddlLOST_PPT_NATL'); r.t('expl', 'tbxLOST_PPT_EXPL'); });
    } },
    { id: 'usc', name: 'U.S. Contact', probe: 'tbxUS_POC_ADDR_LN1', fn: (b, d) => {
      const none = !d.pocSurname && !d.pocGiven;
      b.push({ op: 'chk', id: 'cbxUS_POC_NAME_NA', v: none && !!d.pocOrg, l: 'Contact Person – Do Not Know', quiet: !none }); b.t('pocSurname', 'tbxUS_POC_SURNAME'); b.t('pocGiven', 'tbxUS_POC_GIVEN_NAME');
      b.push({ op: 'chk', id: 'cbxUS_POC_ORG_NA_IND', v: !d.pocOrg && !none, l: 'Organization Name – Do Not Know', quiet: !!d.pocOrg }); b.t('pocOrg', 'tbxUS_POC_ORGANIZATION');
      b.s('pocRel', 'ddlUS_POC_REL_TO_APP'); b.a('pocAddr', 'tbxUS_POC_ADDR_LN1', 'tbxUS_POC_ADDR_LN2'); b.t('pocCity', 'tbxUS_POC_ADDR_CITY'); b.s('pocState', 'ddlUS_POC_ADDR_STATE'); b.t('pocZip', 'tbxUS_POC_ADDR_POSTAL_CD'); b.t('pocPhone', 'tbxUS_POC_HOME_TEL'); b.t('pocEmail', 'tbxUS_POC_EMAIL_ADDR', 'cbexUS_POC_EMAIL_ADDR_NA');
    } },
    { id: 'fam', name: 'Family: Relatives', probe: 'tbxFATHER_SURNAME', fn: (b, d) => {
      [['f', 'FATHER', 'Fathers', 'Father'], ['m', 'MOTHER', 'Mothers', 'Mother']].forEach(([p, U, W, E]) => {
        b.t(p + 'Surname', `tbx${U}_SURNAME`); b.t(p + 'Given', `tbx${U}_GIVEN_NAME`);
        b.push({ op: 'chk', id: `cbx${U}_DOB_UNK_IND`, v: !!d[p + 'DobUnk'], l: `${E}’s Date of Birth – Do Not Know`, quiet: !d[p + 'DobUnk'] });
        b.d(p + 'Dob', `ddl${W}DOBDay`, `ddl${W}DOBMonth`, `tbx${W}DOBYear`); b.r(p + 'US', `rbl${U}_LIVE_IN_US_IND`); b.s(p + 'Status', `ddl${U}_US_STATUS`);
      });
      b.r('immRel', 'rblUS_IMMED_RELATIVE_IND'); b.list('immRels', 'dlUSRelatives', 'InsertButtonUSRelative', 'tbxUS_REL_SURNAME', r => { r.t('surname', 'tbxUS_REL_SURNAME'); r.t('given', 'tbxUS_REL_GIVEN_NAME'); r.s('type', 'ddlUS_REL_TYPE'); r.s('status', 'ddlUS_REL_STATUS'); });
      b.r('othRel', 'rblUS_OTHER_RELATIVE_IND');
    } },
    { id: 'spouse', name: 'Family: Spouse', probe: 'tbxSpouseSurname', fn: b => {
      b.t('spSurname', 'tbxSpouseSurname'); b.t('spGiven', 'tbxSpouseGivenName'); b.d('spDob', 'ddlDOBDay', 'ddlDOBMonth', 'tbxDOBYear'); spouseBase(b); b.t('spPobCity', 'tbxSpousePOBCity', 'cbexSPOUSE_POB_CITY_NA'); b.s('spPobCountry', 'ddlSpousePOBCountry');
      b.s('spAddrType', 'ddlSpouseAddressType'); b.a('spAddr', 'tbxSPOUSE_ADDR_LN1', 'tbxSPOUSE_ADDR_LN2'); b.t('spCity', 'tbxSPOUSE_ADDR_CITY'); b.t('spState', 'tbxSPOUSE_ADDR_STATE', 'cbexSPOUSE_ADDR_STATE_NA'); b.t('spZip', 'tbxSPOUSE_ADDR_POSTAL_CD', 'cbexSPOUSE_ADDR_POSTAL_CD_NA'); b.s('spCountry', 'ddlSPOUSE_ADDR_CNTRY');
    } },
    { id: 'exes', name: 'Family: Former Spouse', probe: 'tbxNumberOfPrevSpouses', fn: (b, d) => {
      if (d.exes?.length) b.push({ op: 'text', id: 'tbxNumberOfPrevSpouses', v: String(d.exes.length), l: 'Number of Former Spouses' });
      b.list('exes', 'DListSpouse', 'InsertButtonSpouse', 'tbxSURNAME', r => { r.t('surname', 'tbxSURNAME'); r.t('given', 'tbxGIVEN_NAME'); r.d('dob', 'ddlDOBDay', 'ddlDOBMonth', 'tbxDOBYear'); r.s('nat', 'ddlSpouseNatDropDownList'); r.t('pobCity', 'tbxSpousePOBCity', 'cbxSPOUSE_POB_CITY_NA'); r.s('pobCountry', 'ddlSpousePOBCountry'); r.d('from', 'ddlDomDay', 'ddlDomMonth', 'txtDomYear'); r.d('to', 'ddlDomEndDay', 'ddlDomEndMonth', 'txtDomEndYear'); r.t('how', 'tbxHowMarriageEnded'); r.s('endCountry', 'ddlMarriageEnded_CNTRY'); });
    } },
    { id: 'deceased', name: 'Family: Deceased Spouse', probe: 'tbxSURNAME', fn: b => {
      b.t('spSurname', 'tbxSURNAME'); b.t('spGiven', 'tbxGIVEN_NAME'); b.d('spDob', 'ddlDOBDay', 'ddlDOBMonth', 'tbxDOBYear'); spouseBase(b); b.t('spPobCity', 'tbxSpousePOBCity', 'cbxSPOUSE_POB_CITY_NA'); b.s('spPobCountry', 'ddlSpousePOBCountry');
    } },
    { id: 'work', name: 'Present Work/Education', probe: 'ddlPresentOccupation', fn: b => {
      b.s('occ', 'ddlPresentOccupation'); b.t('occExpl', 'tbxExplainOtherPresentOccupation');
      b.t('emp', 'tbxEmpSchName'); b.a('empAddr', 'tbxEmpSchAddr1', 'tbxEmpSchAddr2'); b.t('empCity', 'tbxEmpSchCity'); b.t('empState', 'tbxWORK_EDUC_ADDR_STATE', 'cbxWORK_EDUC_ADDR_STATE_NA'); b.t('empZip', 'tbxWORK_EDUC_ADDR_POSTAL_CD', 'cbxWORK_EDUC_ADDR_POSTAL_CD_NA'); b.t('empPhone', 'tbxWORK_EDUC_TEL'); b.s('empCountry', 'ddlEmpSchCountry');
      b.d('empStart', 'ddlEmpDateFromDay', 'ddlEmpDateFromMonth', 'tbxEmpDateFromYear'); b.t('salary', 'tbxCURR_MONTHLY_SALARY', 'cbxCURR_MONTHLY_SALARY_NA'); b.t('duties', 'tbxDescribeDuties');
    } },
    { id: 'hist', name: 'Previous Work/Education', probe: 'rblPreviouslyEmployed_0', fn: b => {
      b.r('prevEmp', 'rblPreviouslyEmployed'); b.list('prevEmps', 'dtlPrevEmpl', 'InsertButtonPrevEmpl', 'tbEmployerName', r => {
        r.t('name', 'tbEmployerName'); r.a('aAddr', 'tbEmployerStreetAddress1', 'tbEmployerStreetAddress2'); r.t('aCity', 'tbEmployerCity'); r.t('aState', 'tbxPREV_EMPL_ADDR_STATE', 'cbxPREV_EMPL_ADDR_STATE_NA'); r.t('aZip', 'tbxPREV_EMPL_ADDR_POSTAL_CD', 'cbxPREV_EMPL_ADDR_POSTAL_CD_NA'); r.s('c', 'DropDownList2'); r.t('phone', 'tbEmployerPhone'); r.t('title', 'tbJobTitle'); r.t('supS', 'tbSupervisorSurname', 'cbxSupervisorSurname_NA'); r.t('supG', 'tbSupervisorGivenName', 'cbxSupervisorGivenName_NA'); r.d('from', 'ddlEmpDateFromDay', 'ddlEmpDateFromMonth', 'tbxEmpDateFromYear'); r.d('to', 'ddlEmpDateToDay', 'ddlEmpDateToMonth', 'tbxEmpDateToYear'); r.t('duties', 'tbDescribeDuties');
      });
      b.r('educ', 'rblOtherEduc'); b.list('educs', 'dtlPrevEduc', 'InsertButtonPrevEduc', 'tbxSchoolName', r => {
        r.t('name', 'tbxSchoolName'); r.a('aAddr', 'tbxSchoolAddr1', 'tbxSchoolAddr2'); r.t('aCity', 'tbxSchoolCity'); r.t('aState', 'tbxEDUC_INST_ADDR_STATE', 'cbxEDUC_INST_ADDR_STATE_NA'); r.t('aZip', 'tbxEDUC_INST_POSTAL_CD', 'cbxEDUC_INST_POSTAL_CD_NA'); r.s('c', 'ddlSchoolCountry'); r.t('course', 'tbxSchoolCourseOfStudy'); r.d('from', 'ddlSchoolFromDay', 'ddlSchoolFromMonth', 'tbxSchoolFromYear'); r.d('to', 'ddlSchoolToDay', 'ddlSchoolToMonth', 'tbxSchoolToYear');
      });
    } },
    { id: 'add', name: 'Additional Work/Education', probe: 'rblCLAN_TRIBE_IND_0', fn: b => {
      b.r('clan', 'rblCLAN_TRIBE_IND', 'clanName', 'tbxCLAN_TRIBE_NAME'); b.list('langs', 'dtlLANGUAGES', 'InsertButtonLANGUAGE', 'tbxLANGUAGE_NAME', r => r.t('v', 'tbxLANGUAGE_NAME'));
      b.r('traveled', 'rblCOUNTRIES_VISITED_IND'); b.list('countries', 'dtlCountriesVisited', 'InsertButtonCountriesVisited', 'ddlCOUNTRIES_VISITED', r => r.s('c', 'ddlCOUNTRIES_VISITED'));
      b.r('org', 'rblORGANIZATION_IND'); b.list('orgs', 'dtlORGANIZATIONS', 'InsertButtonORGANIZATION', 'tbxORGANIZATION_NAME', r => r.t('v', 'tbxORGANIZATION_NAME'));
      b.r('skills', 'rblSPECIALIZED_SKILLS_IND', 'skillsExpl', 'tbxSPECIALIZED_SKILLS_EXPL'); b.r('mil', 'rblMILITARY_SERVICE_IND');
      b.list('mils', 'dtlMILITARY_SERVICE', 'InsertButtonMILITARY_SERVICE', 'ddlMILITARY_SVC_CNTRY', r => { r.s('c', 'ddlMILITARY_SVC_CNTRY'); r.t('branch', 'tbxMILITARY_SVC_BRANCH'); r.t('rank', 'tbxMILITARY_SVC_RANK'); r.t('spec', 'tbxMILITARY_SVC_SPECIALTY'); r.d('from', 'ddlMILITARY_SVC_FROMDay', 'ddlMILITARY_SVC_FROMMonth', 'tbxMILITARY_SVC_FROMYear'); r.d('to', 'ddlMILITARY_SVC_TODay', 'ddlMILITARY_SVC_TOMonth', 'tbxMILITARY_SVC_TOYear'); });
      b.r('insurgent', 'rblINSURGENT_ORG_IND', 'insurgentExpl', 'tbxINSURGENT_ORG_EXPL');
    } },
    ...[1, 2, 3, 4, 5].map(n => { const q = DS.SECURITY.filter(x => x[3] === n); return { id: 'sec' + n, name: `Security and Background: Part ${n}`, probe: q[0][1] + '_0', fn: b => q.forEach(([k, r, e]) => b.r(k, r, k + 'Expl', e)) }; }),
  ];
  DS.steps = (pageId, d) => { const b = build(d, DS.FIELD); DS.PAGES.find(p => p.id === pageId).fn(b, d); return b.S; };
  // Các mã chưa đối chiếu được với bản chụp trang thật
  DS.UNVERIFIED = ['rblUS_OTHER_RELATIVE_IND', 'tbxExplainOtherPresentOccupation', 'dtlAddPhone_'];
})();
