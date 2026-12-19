// ZANDI 장부 시스템 - Utilities (js/utils.js)

/**
 * 전화번호 자동 하이픈 포맷
 * 010 → 010-0000-0000 (11자리 핸드폰)
 * 0X  → 0X-000-0000  (지역번호 10자리)
 */
function formatPhoneNumber(value) {
  const digits = value.replace(/\D/g, ''); // 숫자만 추출
  if (digits.length <= 3) return digits;
  const isMobile = digits.startsWith('010') || digits.startsWith('011') || digits.startsWith('016') || digits.startsWith('017') || digits.startsWith('018') || digits.startsWith('019');
  if (isMobile) {
    // 010-XXXX-XXXX 형식 (최대 11자리)
    const d = digits.slice(0, 11);
    if (d.length <= 7) return d.slice(0, 3) + '-' + d.slice(3);
    return d.slice(0, 3) + '-' + d.slice(3, 7) + '-' + d.slice(7);
  } else {
    // 지역번호: 앞자리가 2자리(02) 또는 3자리(055 등)
    const prefix = digits.startsWith('02') ? 2 : 3;
    const d = digits.slice(0, 10 + (prefix === 2 ? 1 : 0));
    if (d.length <= prefix + 3) return d.slice(0, prefix) + '-' + d.slice(prefix);
    if (d.length <= prefix + 7) return d.slice(0, prefix) + '-' + d.slice(prefix, prefix + 4) + '-' + d.slice(prefix + 4);
    return d.slice(0, prefix) + '-' + d.slice(prefix, prefix + 4) + '-' + d.slice(prefix + 4);
  }
}

/**
 * 금액 콤마 포맷 (입력 중 1,000 단위 콤마 표시)
 */
function formatAmountInput(value) {
  const digits = value.replace(/[^0-9]/g, '');
  if (!digits) return '';
  return Number(digits).toLocaleString('ko-KR');
}

/**
 * 금액 필드에 콤마 포맷 및 포커스 시 선택/지우기 이벤트 연결
 */
function attachAmountFormat(inputIdOrElement) {
  const el = typeof inputIdOrElement === 'string' ? document.getElementById(inputIdOrElement) : inputIdOrElement;
  if (!el) return;
  
  el.type = 'text';
  el.inputMode = 'numeric';

  el.addEventListener('focus', (e) => {
    const rawVal = e.target.value.replace(/[^0-9]/g, '');
    if (rawVal === '0' || rawVal === '') {
      e.target.value = '';
    } else {
      e.target.select();
    }
  });

  el.addEventListener('blur', (e) => {
    const rawVal = e.target.value.replace(/[^0-9]/g, '');
    if (rawVal === '') {
      e.target.value = '0';
    }
  });

  el.addEventListener('input', (e) => {
    const formatted = formatAmountInput(e.target.value);
    const originalSelectionStart = e.target.selectionStart;
    const originalLength = e.target.value.length;
    
    e.target.value = formatted;
    
    const newLength = formatted.length;
    const diff = newLength - originalLength;
    e.target.setSelectionRange(originalSelectionStart + diff, originalSelectionStart + diff);
  });
}

/**
 * HTML 특수문자 이스케이프 (상호명/메모 안전 렌더링용)
 */
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * 거래처가 '기타' 계열 거래처인지 판별 (이름에 '기타' 포함 여부)
 */
function isEtcCustomer(customerOrId) {
  let customer = customerOrId;
  if (typeof customerOrId === 'string') {
    if (typeof state === 'undefined' || !state.customers) return false;
    customer = state.customers.find(c => c.id === customerOrId);
  }
  return Boolean(customer && customer.name && customer.name.includes('기타'));
}

/**
 * DB 스키마 변경 없이 Supabase notes 컬럼에 기타거래처 상호명을 안전하게 인코딩
 */
function encodeSaleNotesForDb(subCustomerName, notes) {
  const cleanSub = (subCustomerName || '').trim().replace(/\]\]/g, ')');
  const cleanNotes = (notes || '').trim();
  if (!cleanSub) return cleanNotes;
  return cleanNotes ? `[[상호:${cleanSub}]] ${cleanNotes}` : `[[상호:${cleanSub}]]`;
}

/**
 * DB에서 읽어온 notes(및 선택적 sub_customer_name)에서 기타거래처 상호명과 순수 메모를 분리
 */
function decodeSaleNotesFromDb(rawNotes, explicitSubName) {
  const raw = rawNotes || '';
  const match = raw.match(/^\[\[상호:([^\]]+)\]\]\s*([\s\S]*)$/);
  if (match) {
    return {
      subCustomerName: ((explicitSubName || '').trim() || match[1].trim()),
      notes: (match[2] || '').trim()
    };
  }
  return {
    subCustomerName: (explicitSubName || '').trim(),
    notes: raw
  };
}

/**
 * 판매 건의 표시용 거래처명 반환 (예: '기타거래처 (OO조경)')
 */
function getSaleDisplayCustomerName(sale, customer) {
  const baseName = customer ? customer.name : '삭제된 거래처';
  const sub = sale && sale.subCustomerName ? sale.subCustomerName.trim() : '';
  return sub ? `${baseName} (${sub})` : baseName;
}

/**
 * 등록된 기타거래처 상호명 고유 목록 반환 (자동완성/필터용)
 * 기본적으로 사용자가 숨김(삭제) 처리한 이름은 자동완성에서 제외됨
 */
function getEtcSubCustomerNames(customerId = '', options = {}) {
  if (typeof state === 'undefined' || !state.sales) return [];
  const includeHidden = Boolean(options && options.includeHidden);
  const hiddenSet = new Set(
    includeHidden ? [] : (Array.isArray(state.hiddenEtcSubCustomers) ? state.hiddenEtcSubCustomers : [])
  );
  const nameSet = new Set();
  state.sales.forEach(s => {
    if (customerId && s.customerId !== customerId) return;
    const sub = (s.subCustomerName || '').trim();
    if (sub && !hiddenSet.has(sub)) nameSet.add(sub);
  });
  return Array.from(nameSet).sort((a, b) => a.localeCompare(b, 'ko'));
}

/**
 * 자동완성에서 숨김(삭제) 처리된 기타거래처 상호명 목록 반환
 */
function getHiddenEtcSubCustomerNames() {
  if (typeof state === 'undefined' || !Array.isArray(state.hiddenEtcSubCustomers)) return [];
  return [...new Set(state.hiddenEtcSubCustomers.map(n => (n || '').trim()).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, 'ko'));
}

/**
 * 농자재 지출 자주 쓰는 항목(사용처) 목록 반환
 * 기본 항목 + 사용자 추가 항목 + 기존 지출 내역의 사용처를 통합하되, 숨김(삭제) 처리된 항목은 제외
 */
function getExpenseUsageSuggestions(options = {}) {
  const includeHidden = Boolean(options && options.includeHidden);
  const hiddenSet = new Set(
    includeHidden ? [] : (typeof state !== 'undefined' && Array.isArray(state.hiddenExpenseUsages) ? state.hiddenExpenseUsages : [])
  );

  // 우선순위: 1) 기본 항목 순서 유지 -> 2) 사용자 직접 추가 항목 -> 3) 기존 지출 내역 사용처(빈도 높은 순)
  const ordered = [];
  const added = new Set();
  const pushIfValid = (raw) => {
    const name = (raw || '').trim();
    if (!name || added.has(name) || hiddenSet.has(name)) return;
    added.add(name);
    ordered.push(name);
  };

  if (typeof DEFAULT_EXPENSE_USAGES !== 'undefined' && Array.isArray(DEFAULT_EXPENSE_USAGES)) {
    DEFAULT_EXPENSE_USAGES.forEach(pushIfValid);
  }
  if (typeof state !== 'undefined' && Array.isArray(state.customExpenseUsages)) {
    state.customExpenseUsages.forEach(pushIfValid);
  }
  if (typeof state !== 'undefined' && Array.isArray(state.expenses)) {
    const freqMap = new Map();
    state.expenses.forEach(e => {
      const u = (e.usage || '').trim();
      if (!u) return;
      freqMap.set(u, (freqMap.get(u) || 0) + 1);
    });
    Array.from(freqMap.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ko'))
      .forEach(([u]) => pushIfValid(u));
  }

  return ordered;
}

/**
 * 자동완성/빠른선택에서 숨김(삭제) 처리된 농자재 지출 항목 목록 반환
 */
function getHiddenExpenseUsageNames() {
  if (typeof state === 'undefined' || !Array.isArray(state.hiddenExpenseUsages)) return [];
  return [...new Set(state.hiddenExpenseUsages.map(n => (n || '').trim()).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, 'ko'));
}

