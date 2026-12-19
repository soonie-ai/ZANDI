function renderDashboard() {
  const currentYear = String(new Date().getFullYear());
  const currentMonthStr = new Date().toISOString().slice(0, 7); // "YYYY-MM"

  // 1) 올해 매출 계산
  const yearlySalesEntries = state.sales.filter(s => s.saleDate.startsWith(currentYear));
  const totalSales = yearlySalesEntries.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  const collectedSales = yearlySalesEntries.reduce((sum, item) => {
    const collected = (item.payments || []).reduce((s, p) => s + p.amount, 0);
    return sum + collected;
  }, 0);
  const uncollectedSales = totalSales - collectedSales;

  // 2) 올해 인건비 계산
  const yearlyLaborEntries = state.attendance.filter(a => a.workDate.startsWith(currentYear));
  const totalLabor = yearlyLaborEntries.reduce((sum, item) => sum + (Number(item.workType) === 0 ? item.dailyWage : item.workType * item.dailyWage), 0);
  const paidLabor = yearlyLaborEntries.filter(a => a.isPaid).reduce((sum, item) => sum + (Number(item.workType) === 0 ? item.dailyWage : item.workType * item.dailyWage), 0);
  const unpaidLabor = totalLabor - paidLabor;

  // 3) 올해 지출 계산 (expenses)
  const yearlyExpenseEntries = (state.expenses || []).filter(e => e.expenseDate.startsWith(currentYear));
  const totalExpenses = yearlyExpenseEntries.reduce((sum, item) => sum + item.amount, 0);

  // 4) 올해 예상 순이익
  const netProfit = totalSales - totalLabor - totalExpenses;

  // 5) 이번 달 순이익 계산
  const monthlySales = state.sales.filter(s => s.saleDate.startsWith(currentMonthStr)).reduce((sum, item) => sum + (item.quantity * item.price), 0);
  const monthlyLabor = state.attendance.filter(a => a.workDate.startsWith(currentMonthStr)).reduce((sum, item) => sum + (Number(item.workType) === 0 ? item.dailyWage : item.workType * item.dailyWage), 0);
  const monthlyExpenses = (state.expenses || []).filter(e => e.expenseDate.startsWith(currentMonthStr)).reduce((sum, item) => sum + item.amount, 0);
  const monthlyNetProfit = monthlySales - monthlyLabor - monthlyExpenses;

  // UI 적용
  document.getElementById('dash-total-sales').textContent = totalSales.toLocaleString() + '원';
  document.getElementById('dash-collected-sales').textContent = collectedSales.toLocaleString() + '원';
  document.getElementById('dash-uncollected-sales').textContent = uncollectedSales.toLocaleString() + '원';

  document.getElementById('dash-total-labor').textContent = totalLabor.toLocaleString() + '원';
  document.getElementById('dash-paid-labor').textContent = paidLabor.toLocaleString() + '원';
  document.getElementById('dash-unpaid-labor').textContent = unpaidLabor.toLocaleString() + '원';

  document.getElementById('dash-total-expenses').textContent = totalExpenses.toLocaleString() + '원';
  document.getElementById('dash-monthly-net-profit').textContent = monthlyNetProfit.toLocaleString() + '원';

  const netProfitEl = document.getElementById('dash-net-profit');
  netProfitEl.textContent = netProfit.toLocaleString() + '원';
  if (netProfit >= 0) {
    netProfitEl.className = 'text-3xl font-bold text-emerald-400 mt-2';
  } else {
    netProfitEl.className = 'text-3xl font-bold text-rose-400 mt-2';
  }

  renderDashCalendar();
  renderUnpaidCustomers();
  renderDashMonthlySummary();
}

function renderDashMonthlySummary() {
  const tableBody = document.getElementById('dash-monthly-summary-table');
  if (!tableBody) return;
  tableBody.innerHTML = '';

  const months = [];
  const d = new Date();
  for (let i = 0; i < 6; i++) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    months.push(`${year}-${month}`);
    d.setMonth(d.getMonth() - 1);
  }

  months.forEach(m => {
    // Sales
    const mSalesEntries = state.sales.filter(s => s.saleDate.startsWith(m));
    const totalSales = mSalesEntries.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    const collectedSales = mSalesEntries.reduce((sum, item) => sum + (item.payments || []).reduce((s, p) => s + p.amount, 0), 0);
    const uncollectedSales = totalSales - collectedSales;

    // Labor
    const mLaborEntries = state.attendance.filter(a => a.workDate.startsWith(m));
    const totalLabor = mLaborEntries.reduce((sum, item) => sum + (Number(item.workType) === 0 ? item.dailyWage : item.workType * item.dailyWage), 0);
    const paidLabor = mLaborEntries.filter(a => a.isPaid).reduce((sum, item) => sum + (Number(item.workType) === 0 ? item.dailyWage : item.workType * item.dailyWage), 0);
    const unpaidLabor = totalLabor - paidLabor;

    // Expenses
    const totalExpenses = (state.expenses || []).filter(e => e.expenseDate.startsWith(m)).reduce((sum, item) => sum + item.amount, 0);

    // Net Profit
    const netProfit = totalSales - totalLabor - totalExpenses;

    const tr = document.createElement('tr');
    tr.className = 'border-b border-gray-800 hover:bg-emerald-950/10';
    tr.innerHTML = `
      <td class="p-3 font-semibold text-white">${m.split('-')[0]}년 ${m.split('-')[1]}월</td>
      <td class="p-3 text-right">
        <span class="text-white font-medium">${totalSales.toLocaleString()}원</span>
        <span class="block text-[10px] text-slate-500">수금: ${collectedSales.toLocaleString()} / 미수: ${uncollectedSales.toLocaleString()}</span>
      </td>
      <td class="p-3 text-right">
        <span class="text-white font-medium">${totalLabor.toLocaleString()}원</span>
        <span class="block text-[10px] text-slate-500">지급: ${paidLabor.toLocaleString()} / 미지급: ${unpaidLabor.toLocaleString()}</span>
      </td>
      <td class="p-3 text-right text-rose-400 font-medium">${totalExpenses.toLocaleString()}원</td>
      <td class="p-3 text-right font-bold ${netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}">${netProfit.toLocaleString()}원</td>
    `;
    tableBody.appendChild(tr);
  });
}

function renderDashCalendar() {
  const gridContainer = document.getElementById('dash-calendar-grid');
  if (!gridContainer) return;
  gridContainer.innerHTML = '';

  document.getElementById('dash-cal-month-title').textContent = `${dashCalendarYear}년 ${dashCalendarMonth + 1}월`;

  const firstDayIndex = new Date(dashCalendarYear, dashCalendarMonth, 1).getDay();
  const numDays = new Date(dashCalendarYear, dashCalendarMonth + 1, 0).getDate();
  const prevNumDays = new Date(dashCalendarYear, dashCalendarMonth, 0).getDate();

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  // Prev month trailing
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const dayVal = prevNumDays - i;
    const cell = document.createElement('div');
    cell.className = 'calendar-day-cell other-month';
    cell.innerHTML = `<span class="text-[10px] text-gray-500 font-semibold mb-1">${dayVal}</span>`;
    gridContainer.appendChild(cell);
  }

  // Current month
  for (let day = 1; day <= numDays; day++) {
    const dateStr = `${dashCalendarYear}-${String(dashCalendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isToday = dateStr === todayStr;

    // Filter sales/deliveries on this date
    const daySales = state.sales.filter(s => s.saleDate === dateStr);
    const hasLaborer = state.attendance.some(a => a.workDate === dateStr);

    const cell = document.createElement('div');
    cell.className = `calendar-day-cell cursor-pointer ${isToday ? 'today' : ''}`;
    cell.onclick = () => openDashDayDetailsModal(dateStr);
    
    let dayNumClass = 'text-[11px] font-bold text-gray-400 mb-1';
    const cellDate = new Date(dashCalendarYear, dashCalendarMonth, day);
    const dayOfWeek = cellDate.getDay();
    if (dayOfWeek === 0) dayNumClass = 'text-[11px] font-bold text-rose-400 mb-1';
    else if (dayOfWeek === 6) dayNumClass = 'text-[11px] font-bold text-sky-400 mb-1';

    let html = `<span class="${dayNumClass}">${day}${hasLaborer ? ' <span class="text-emerald-400 text-[11px] font-extrabold ml-1" title="인부 출근일">✓</span>' : ''}</span>`;
    
    if (daySales.length > 0) {
      html += `<div class="flex flex-col gap-1 w-full mt-1 max-h-[60px] overflow-y-auto pr-0.5">`;
      daySales.forEach(sale => {
        const customer = state.customers.find(c => c.id === sale.customerId) || { name: '알수없음' };
        const displayCust = (sale.subCustomerName && sale.subCustomerName.trim())
          ? `${sale.subCustomerName.trim()}`
          : customer.name;
        const fullTitleCust = typeof getSaleDisplayCustomerName === 'function'
          ? getSaleDisplayCustomerName(sale, customer)
          : customer.name;
        const unitLabel = (sale.productType === '1818' || sale.productType === '1818t' || sale.productType === '3030' || sale.productType === '3030t' || sale.productType === '4060') ? '장' : '평';
        
        html += `
          <div class="px-1 py-0.5 rounded text-[9px] font-semibold bg-emerald-950/40 text-emerald-400 border border-emerald-500/20 truncate" title="${escapeHtml(fullTitleCust)}: ${sale.quantity}${unitLabel}">
            ${escapeHtml(displayCust)}: ${sale.quantity}${unitLabel}
          </div>
        `;
      });
      html += `</div>`;
    }

    cell.innerHTML = html;
    gridContainer.appendChild(cell);
  }

  // Next month leading
  const totalCells = firstDayIndex + numDays;
  const remainingCells = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
  for (let i = 1; i <= remainingCells; i++) {
    const cell = document.createElement('div');
    cell.className = 'calendar-day-cell other-month';
    cell.innerHTML = `<span class="text-[10px] text-gray-500 font-semibold mb-1">${i}</span>`;
    gridContainer.appendChild(cell);
  }
}

window.openDashDayDetailsModal = function(dateStr) {
  const modal = document.getElementById('dash-day-details-modal');
  if (!modal) return;

  document.getElementById('dash-modal-date-title').textContent = dateStr;
  
  // 1) 판매 내역 렌더링
  const salesList = document.getElementById('dash-modal-sales-list');
  salesList.innerHTML = '';
  const daySales = state.sales.filter(s => s.saleDate === dateStr);

  if (daySales.length === 0) {
    salesList.innerHTML = '<tr><td colspan="6" class="p-4 text-center text-gray-500 text-xs">해당 날짜의 잔디 출하 내역이 없습니다.</td></tr>';
  } else {
    daySales.forEach(sale => {
      const customer = state.customers.find(c => c.id === sale.customerId) || { name: '삭제된 거래처' };
      const total = sale.quantity * sale.price;
      const unitLabel = (sale.productType === '1818' || sale.productType === '1818t' || sale.productType === '3030' || sale.productType === '3030t' || sale.productType === '4060') ? '장' : '평';

      const subCustHtml = (sale.subCustomerName && sale.subCustomerName.trim())
        ? `<span class="block text-[11px] font-bold text-amber-300 mt-0.5">↳ ${escapeHtml(sale.subCustomerName.trim())}</span>`
        : '';

      const tr = document.createElement('tr');
      tr.className = 'border-b border-gray-800 hover:bg-emerald-950/20';
      tr.innerHTML = `
        <td class="p-2 text-white font-medium">${escapeHtml(customer.name)}${subCustHtml}</td>
        <td class="p-2 text-gray-300">${PRODUCT_TYPE_LABELS[sale.productType] || '평당'}</td>
        <td class="p-2 text-right text-gray-300">${sale.quantity.toLocaleString()} ${unitLabel}</td>
        <td class="p-2 text-right text-gray-400">${sale.price.toLocaleString()}원</td>
        <td class="p-2 text-right text-emerald-400 font-bold">${total.toLocaleString()}원</td>
        <td class="p-2 text-gray-400">${escapeHtml(sale.notes || '-')}</td>
      `;
      salesList.appendChild(tr);
    });
  }

  // 2) 인부 출근 내역 렌더링
  const attendanceList = document.getElementById('attendance-modal-list');
  attendanceList.innerHTML = '';
  const dayAttendance = state.attendance.filter(a => a.workDate === dateStr);

  if (dayAttendance.length === 0) {
    attendanceList.innerHTML = '<tr><td colspan="6" class="p-4 text-center text-gray-500 text-xs">해당 날짜의 출근 내역이 없습니다.</td></tr>';
  } else {
    dayAttendance.forEach(att => {
      const worker = state.workers.find(w => w.id === att.workerId) || { name: '삭제된 인부' };
      const payment = Number(att.workType) === 0 ? att.dailyWage : att.workType * att.dailyWage;
      const typeLabel = att.workType === 1.0 ? '하루(1.0)' : (att.workType === 0.5 ? '반나절(0.5)' : `기타${att.notes ? ` (${att.notes})` : ''}`);

      const tr = document.createElement('tr');
      tr.className = 'border-b border-gray-800 hover:bg-emerald-950/20';
      tr.innerHTML = `
        <td class="p-2 text-white font-medium">${worker.name}</td>
        <td class="p-2 text-center text-gray-300">${typeLabel}</td>
        <td class="p-2 text-right text-gray-400">${att.dailyWage.toLocaleString()}원</td>
        <td class="p-2 text-right text-emerald-400 font-bold">${payment.toLocaleString()}원</td>
        <td class="p-2 text-center">
          <span class="px-2 py-0.5 rounded text-[10px] ${att.isPaid ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'}">
            ${att.isPaid ? '지급완료' : '미지급'}
          </span>
          ${att.isPaid && att.paidDate ? `<span class="block text-[9px] text-emerald-500 mt-0.5">${att.paidDate}</span>` : ''}
        </td>
        <td class="p-2 text-center">
          <div class="flex items-center justify-center gap-1.5">
            <button onclick="openAttendanceEditModal('${att.id}'); document.getElementById('dash-day-details-modal').classList.add('hidden');" class="text-emerald-400 hover:text-emerald-300 p-1" title="수정">
              <i data-lucide="edit-2" class="w-3.5 h-3.5"></i>
            </button>
            <button onclick="deleteAttendance('${att.id}')" class="text-rose-400 hover:text-rose-300 p-1" title="삭제">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </td>
      `;
      attendanceList.appendChild(tr);
    });
  }

  if (window.lucide) window.lucide.createIcons();

  // 기본적으로 'sales' (판매 내역) 탭 활성화
  switchDayDetailsTab('sales');

  modal.classList.remove('hidden');
};

window.openAttendanceDayDetailsModal = function(dateStr) {
  // 인부출근 달력 클릭 시에도 통합 상세 모달을 열되, 'attendance' (인부 내역) 탭이 먼저 보이도록 처리
  window.openDashDayDetailsModal(dateStr);
  switchDayDetailsTab('attendance');
};

window.switchDayDetailsTab = function(tabName) {
  const tabSalesBtn = document.getElementById('tab-day-sales');
  const tabAttBtn = document.getElementById('tab-day-attendance');
  const contentSales = document.getElementById('tab-content-day-sales');
  const contentAtt = document.getElementById('tab-content-day-attendance');

  if (!tabSalesBtn || !tabAttBtn || !contentSales || !contentAtt) return;

  if (tabName === 'sales') {
    tabSalesBtn.className = 'flex-1 pb-2 text-center text-sm font-semibold border-b-2 border-zandiPrimary text-white transition-all duration-200';
    tabAttBtn.className = 'flex-1 pb-2 text-center text-sm font-semibold border-b-2 border-transparent text-slate-400 hover:text-slate-200 transition-all duration-200';
    contentSales.classList.remove('hidden');
    contentAtt.classList.add('hidden');
  } else {
    tabSalesBtn.className = 'flex-1 pb-2 text-center text-sm font-semibold border-b-2 border-transparent text-slate-400 hover:text-slate-200 transition-all duration-200';
    tabAttBtn.className = 'flex-1 pb-2 text-center text-sm font-semibold border-b-2 border-zandiPrimary text-white transition-all duration-200';
    contentSales.classList.add('hidden');
    contentAtt.classList.remove('hidden');
  }
};

// Dashboard Unpaid Customers List Rendering
function renderUnpaidCustomers() {
  const list = document.getElementById('unpaid-customers-list');
  list.innerHTML = '';

  const escapeJsArg = (str) => String(str || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");

  state.customers.forEach(customer => {
    const cSales = state.sales.filter(s => s.customerId === customer.id);
    const initialDebtVal = customer.initialDebt || 0;
    const initialCollectedVal = customer.initialDebtCollected || 0;
    const initialUncollected = Math.max(0, initialDebtVal - initialCollectedVal);

    // 기타거래처인 경우 상호명(subCustomerName)별로 미수금을 분리 집계하여 한눈에 표시
    if (typeof isEtcCustomer === 'function' && isEtcCustomer(customer)) {
      const subMap = new Map();
      cSales.forEach(s => {
        const total = s.quantity * s.price;
        const paid = (s.payments || []).reduce((sm, p) => sm + p.amount, 0);
        const unpaid = total - paid;
        if (unpaid <= 0) return;
        const key = (s.subCustomerName || '').trim() || '__UNSPECIFIED__';
        subMap.set(key, (subMap.get(key) || 0) + unpaid);
      });

      if (initialUncollected > 0) {
        subMap.set('__UNSPECIFIED__', (subMap.get('__UNSPECIFIED__') || 0) + initialUncollected);
      }

      if (subMap.size > 0) {
        // 금액 큰 순서대로 정렬하되, 미지정은 맨 아래로
        const entries = Array.from(subMap.entries()).sort((a, b) => {
          if (a[0] === '__UNSPECIFIED__') return 1;
          if (b[0] === '__UNSPECIFIED__') return -1;
          return b[1] - a[1];
        });

        entries.forEach(([subKey, subUnpaid]) => {
          const isUnspecified = subKey === '__UNSPECIFIED__';
          const labelText = isUnspecified ? '상호 미지정' : subKey;
          const modalTitle = `${customer.name} (${labelText})`;
          const tr = document.createElement('tr');
          tr.className = 'border-b border-gray-800 hover:bg-amber-950/15 transition-colors';
          tr.innerHTML = `
            <td class="p-2 text-white font-medium">
              <span class="text-[11px] text-slate-400">${escapeHtml(customer.name)}</span>
              <span class="block text-xs font-bold mt-0.5 ${isUnspecified ? 'text-slate-400 italic' : 'text-amber-300'}">↳ ${escapeHtml(labelText)}</span>
            </td>
            <td class="p-2 text-gray-500 text-xs">${escapeHtml(customer.phone || '-')}</td>
            <td class="p-2 text-right text-rose-400 font-bold">
              <span class="cursor-pointer hover:underline text-rose-300 flex items-center justify-end gap-1" onclick="openMonthlyDebtModal('${escapeJsArg(customer.id)}', '${escapeJsArg(modalTitle)}', ${subUnpaid}, '${escapeJsArg(subKey)}')">
                ${subUnpaid.toLocaleString()}원 <i data-lucide="eye" class="w-3 h-3 text-rose-400/60 inline"></i>
              </span>
            </td>
            <td class="p-2 text-center">
              <div class="flex items-center justify-center gap-1">
                <button onclick="goToSalesTabWithFilter('${escapeJsArg(customer.id)}', '${escapeJsArg(subKey)}', 'uncollected')" class="text-[10px] text-amber-300 hover:text-amber-200 bg-amber-950/30 px-1.5 py-0.5 rounded border border-amber-500/30 transition-colors" title="해당 기타거래처 미수 장부 보기">
                  장부
                </button>
                <button onclick="openMonthlyDebtModal('${escapeJsArg(customer.id)}', '${escapeJsArg(modalTitle)}', ${subUnpaid}, '${escapeJsArg(subKey)}')" class="text-[10px] text-rose-400 hover:text-rose-300 bg-rose-950/20 px-1.5 py-0.5 rounded border border-rose-500/10 transition-colors" title="월별 미수금 보기">
                  월별
                </button>
              </div>
            </td>
          `;
          list.appendChild(tr);
        });
      }
      return;
    }

    const total = cSales.reduce((sum, s) => sum + (s.quantity * s.price), 0);
    const paid = cSales.reduce((sum, s) => sum + (s.payments || []).reduce((sm, p) => sm + p.amount, 0), 0);
    const unpaid = (total - paid) + initialUncollected;

    if (unpaid > 0) {
      const tr = document.createElement('tr');
      tr.className = 'border-b border-gray-800 hover:bg-rose-950/10 transition-colors';
      tr.innerHTML = `
        <td class="p-2 text-white font-medium">${escapeHtml(customer.name)}</td>
        <td class="p-2 text-gray-400">${escapeHtml(customer.phone || '-')}</td>
        <td class="p-2 text-right text-rose-400 font-bold">
          <span class="cursor-pointer hover:underline text-rose-300 flex items-center justify-end gap-1" onclick="openMonthlyDebtModal('${escapeJsArg(customer.id)}', '${escapeJsArg(customer.name)}', ${unpaid})">
            ${unpaid.toLocaleString()}원 <i data-lucide="eye" class="w-3 h-3 text-rose-400/60 inline"></i>
          </span>
        </td>
        <td class="p-2 text-center flex items-center justify-center gap-1">
          <button onclick="goToSalesTabWithFilter('${escapeJsArg(customer.id)}')" class="text-[10px] text-zandiPrimary hover:text-emerald-400 bg-emerald-950/20 px-1.5 py-0.5 rounded border border-emerald-500/10 transition-colors" title="전체 장부 보기">
            장부
          </button>
          <button onclick="openMonthlyDebtModal('${escapeJsArg(customer.id)}', '${escapeJsArg(customer.name)}', ${unpaid})" class="text-[10px] text-rose-400 hover:text-rose-300 bg-rose-950/20 px-1.5 py-0.5 rounded border border-rose-500/10 transition-colors" title="월별 미수금 보기">
            월별
          </button>
        </td>
      `;
      list.appendChild(tr);
    }
  });

  if (list.children.length === 0) {
    list.innerHTML = '<tr><td colspan="4" class="p-4 text-center text-gray-500 text-xs">미납금이 남아있는 거래처가 없습니다. 깔끔합니다!</td></tr>';
  }
}

window.goToSalesTabWithFilter = function(custId, subCustomerKey = '', collectStatus = '') {
  const salesTab = document.querySelector('.nav-tab[data-section="sales"]');
  if (salesTab) salesTab.click();
  
  const filterSelect = document.getElementById('filter-sale-customer');
  if (filterSelect) {
    filterSelect.value = custId;
  }
  filters.customerId = custId;
  filters.subCustomerName = subCustomerKey || '';

  const statusSelect = document.getElementById('filter-sale-status');
  if (statusSelect) {
    statusSelect.value = collectStatus || '';
  }
  filters.collectStatus = collectStatus || '';

  // 기간 필터 초기화하여 누락 없이 전체 미수 확인
  const monthEl = document.getElementById('filter-sale-month');
  const startEl = document.getElementById('filter-sale-start');
  const endEl = document.getElementById('filter-sale-end');
  if (monthEl) monthEl.value = '';
  if (startEl) startEl.value = '';
  if (endEl) endEl.value = '';
  filters.month = '';
  filters.startDate = '';
  filters.endDate = '';

  renderSales();
};

// 4.2. Customers View
function renderCustomers() {
  const customerList = document.getElementById('customer-list');
  const customerDropdown = document.getElementById('sale-customer');
  const filterCustomerDropdown = document.getElementById('filter-sale-customer');
  
  const savedFilterCustValue = filterCustomerDropdown ? filterCustomerDropdown.value : '';
  
  customerList.innerHTML = '';
  customerDropdown.innerHTML = '<option value="">선택하세요</option>';
  if (filterCustomerDropdown) {
    filterCustomerDropdown.innerHTML = '<option value="">전체 거래처</option>';
  }

  const sortedCustomers = [...state.customers].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  sortedCustomers.forEach(customer => {
    const cSales = state.sales.filter(s => s.customerId === customer.id);
    const totalSales = cSales.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    const totalCollected = cSales.reduce((sum, item) => sum + (item.payments || []).reduce((s, p) => s + p.amount, 0), 0);
    
    const initialDebtVal = customer.initialDebt || 0;
    const initialCollectedVal = customer.initialDebtCollected || 0;
    const initialUncollected = Math.max(0, initialDebtVal - initialCollectedVal);
    const uncollected = (totalSales - totalCollected) + initialUncollected;

    // 미수금 있는 거래처만 보기 필터
    const onlyUncollectedEl = document.getElementById('filter-cust-uncollected-only');
    if (onlyUncollectedEl && onlyUncollectedEl.checked && uncollected <= 0) {
      return;
    }

    const prices = customer.prices || { '1818': 0, '1818t': 0, '3030': 0, '3030t': 0, '4060': 0, 'pyeong': 0, 'extra': 0 };

    let etcUnpaidSubCount = 0;
    if (typeof isEtcCustomer === 'function' && isEtcCustomer(customer)) {
      const unpaidSubSet = new Set();
      cSales.forEach(s => {
        const unpaidVal = (s.quantity * s.price) - (s.payments || []).reduce((sm, p) => sm + p.amount, 0);
        if (unpaidVal > 0) {
          unpaidSubSet.add((s.subCustomerName || '').trim() || '__UNSPECIFIED__');
        }
      });
      etcUnpaidSubCount = unpaidSubSet.size;
    }

    const tr = document.createElement('tr');
    tr.className = 'border-b border-gray-800 hover:bg-emerald-950/20 customer-row-draggable';
    tr.setAttribute('draggable', 'true');
    tr.dataset.id = customer.id;
    tr.innerHTML = `
      <td class="p-3 text-center no-print" onclick="event.stopPropagation()">
        <label class="custom-checkbox inline-block">
          <input type="checkbox" class="cust-select-check" value="${customer.id}">
          <span class="checkmark"></span>
        </label>
      </td>
      <td class="p-3 text-white font-medium">
        ${escapeHtml(customer.name)}
        ${etcUnpaidSubCount > 0 ? `<button type="button" onclick="goToSalesTabWithFilter('${customer.id}', '', 'uncollected')" class="block mt-1 text-[10px] text-amber-300 hover:text-amber-200 underline text-left">상호별 미수 ${etcUnpaidSubCount}곳 보기 →</button>` : ''}
      </td>
      <td class="p-3 text-gray-400">${customer.phone || '-'}</td>
      <td class="p-3 text-xs">
        <div class="grid grid-cols-2 gap-x-3 gap-y-0.5 text-[11px] text-gray-300">
          <span>1818: <strong class="text-emerald-400">${Number(prices['1818'] || 0).toLocaleString()}</strong></span>
          <span>1818t: <strong class="text-emerald-400">${Number(prices['1818t'] || 0).toLocaleString()}</strong></span>
          <span>3030: <strong class="text-emerald-400">${Number(prices['3030'] || 0).toLocaleString()}</strong></span>
          <span>3030t: <strong class="text-emerald-400">${Number(prices['3030t'] || 0).toLocaleString()}</strong></span>
          <span>4060: <strong class="text-emerald-400">${Number(prices['4060'] || 0).toLocaleString()}</strong></span>
          <span>평당: <strong class="text-emerald-400">${Number(prices['pyeong'] || 0).toLocaleString()}</strong></span>
          <span class="col-span-2">여유분: <strong class="text-emerald-400">${Number(prices['extra'] || 0).toLocaleString()}</strong></span>
        </div>
      </td>
      <td class="p-3 text-gray-300">${totalSales.toLocaleString()}원</td>
      <td class="p-3 text-rose-400 font-semibold">
        <div class="flex items-center justify-between gap-1.5">
          <span class="cursor-pointer hover:underline text-rose-300 flex items-center gap-1" onclick="openMonthlyDebtModal('${customer.id}', '${customer.name.replace(/'/g, "\\'")}', ${uncollected})">
            ${uncollected.toLocaleString()}원 <i data-lucide="eye" class="w-3 h-3 text-rose-400/60 inline"></i>
          </span>
          ${uncollected > 0 ? `
            <button onclick="openDebtCollectModal('${customer.id}', '${customer.name.replace(/'/g, "\\'")}', ${uncollected})" class="px-2 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all font-semibold" title="이월 미수금 일괄 수금">
              입금
            </button>
          ` : ''}
        </div>
      </td>
      <td class="p-3 text-center">
        <div class="flex items-center justify-center gap-1">
          <button onclick="openMonthlyDebtModal('${customer.id}', '${customer.name.replace(/'/g, "\\'")}', ${uncollected})" class="text-emerald-400 hover:text-emerald-300 p-1" title="월별 장부 보기">
            <i data-lucide="calendar" class="w-4 h-4"></i>
          </button>
          <button onclick="openCustomerEditModal('${customer.id}')" class="text-emerald-400 hover:text-emerald-300 p-1" title="수정">
            <i data-lucide="edit-2" class="w-4 h-4"></i>
          </button>
          <button onclick="deleteCustomer('${customer.id}')" class="text-rose-400 hover:text-rose-300 p-1" title="삭제">
            <i data-lucide="trash-2" class="w-4 h-4"></i>
          </button>
        </div>
      </td>
    `;

    // --- Drag and Drop Events (Mouse) ---
    tr.addEventListener('dragstart', (e) => {
      tr.classList.add('opacity-40');
      e.dataTransfer.setData('text/plain', customer.id);
    });

    tr.addEventListener('dragend', () => {
      tr.classList.remove('opacity-40');
      document.querySelectorAll('.customer-row-draggable').forEach(row => {
        row.classList.remove('bg-emerald-950/40');
      });
    });

    tr.addEventListener('dragover', (e) => {
      e.preventDefault();
      tr.classList.add('bg-emerald-950/40');
    });

    tr.addEventListener('dragleave', () => {
      tr.classList.remove('bg-emerald-950/40');
    });

    tr.addEventListener('drop', async (e) => {
      e.preventDefault();
      const draggedId = e.dataTransfer.getData('text/plain');
      const targetId = tr.dataset.id;
      if (draggedId && draggedId !== targetId) {
        await reorderCustomers(draggedId, targetId);
      }
    });

    // --- Drag and Drop Events (Touch for Mobile) ---
    let touchStartY = 0;
    tr.addEventListener('touchstart', (e) => {
      touchStartY = e.touches[0].clientY;
      tr.classList.add('opacity-40');
    }, { passive: true });

    tr.addEventListener('touchmove', (e) => {
      const touchY = e.touches[0].clientY;
      const element = document.elementFromPoint(e.touches[0].clientX, touchY);
      const targetTr = element ? element.closest('.customer-row-draggable') : null;
      
      document.querySelectorAll('.customer-row-draggable').forEach(row => {
        row.classList.remove('bg-emerald-950/40');
      });
      if (targetTr && targetTr !== tr) {
        targetTr.classList.add('bg-emerald-950/40');
      }
    }, { passive: true });

    tr.addEventListener('touchend', async (e) => {
      tr.classList.remove('opacity-40');
      const touchY = e.changedTouches[0].clientY;
      const element = document.elementFromPoint(e.changedTouches[0].clientX, touchY);
      const targetTr = element ? element.closest('.customer-row-draggable') : null;
      
      document.querySelectorAll('.customer-row-draggable').forEach(row => {
        row.classList.remove('bg-emerald-950/40');
      });

      if (targetTr && targetTr !== tr) {
        const draggedId = tr.dataset.id;
        const targetId = targetTr.dataset.id;
        await reorderCustomers(draggedId, targetId);
      }
    });

    customerList.appendChild(tr);

    // 대장 등록용 드롭다운 추가
    const opt = document.createElement('option');
    opt.value = customer.id;
    opt.textContent = customer.name;
    customerDropdown.appendChild(opt);

    // 필터 드롭다운 추가
    if (filterCustomerDropdown) {
      const optFilter = document.createElement('option');
      optFilter.value = customer.id;
      optFilter.textContent = customer.name;
      filterCustomerDropdown.appendChild(optFilter);
    }
  });

  if (filterCustomerDropdown) {
    filterCustomerDropdown.value = savedFilterCustValue;
  }
  
  if (window.lucide) window.lucide.createIcons();
}

// Product type name mapping helper
const PRODUCT_TYPE_LABELS = {
  'pyeong': '평당',
  '1818': '1818',
  '1818t': '1818 톤',
  '3030': '3030',
  '3030t': '3030 톤',
  '4060': '4060',
  'extra': '여유분'
};

// 4.3. Sales View
// 기타거래처 상호명 자동완성 datalist 및 관리 패널 갱신
function renderEtcSubCustomerDatalist() {
  const datalist = document.getElementById('etc-sub-customer-datalist');
  if (typeof getEtcSubCustomerNames !== 'function') return;

  const activeNames = getEtcSubCustomerNames();
  const hiddenNames = typeof getHiddenEtcSubCustomerNames === 'function' ? getHiddenEtcSubCustomerNames() : [];

  if (datalist) {
    datalist.innerHTML = '';
    activeNames.forEach(name => {
      const opt = document.createElement('option');
      opt.value = name;
      datalist.appendChild(opt);
    });
  }

  // 버튼 레이블 개수 표시 업데이트
  const btnLabel = document.getElementById('etc-sub-manager-btn-label');
  if (btnLabel) {
    btnLabel.textContent = activeNames.length > 0 ? `자동완성 관리 (${activeNames.length})` : '자동완성 관리';
  }

  // 사용 중인 자동완성 칩 렌더링 (클릭 시 입력, X 클릭 시 자동완성에서 삭제)
  const chipsContainer = document.getElementById('etc-sub-customer-chips');
  if (chipsContainer) {
    chipsContainer.innerHTML = '';
    if (activeNames.length === 0) {
      chipsContainer.innerHTML = '<span class="text-[11px] text-slate-500">자동완성에 등록된 상호명이 없습니다.</span>';
    } else {
      activeNames.forEach(name => {
        const chip = document.createElement('span');
        chip.className = 'inline-flex items-center gap-1 pl-2 pr-1 py-0.5 rounded-md bg-black/50 border border-amber-500/35 text-[11px] text-amber-100';

        const pickBtn = document.createElement('button');
        pickBtn.type = 'button';
        pickBtn.className = 'hover:text-amber-300 transition-colors font-medium';
        pickBtn.textContent = name;
        pickBtn.title = `'${name}' 입력란에 채우기`;
        pickBtn.addEventListener('click', () => {
          const input = document.getElementById('sale-sub-customer');
          if (input) {
            input.value = name;
            input.focus();
          }
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'w-4 h-4 rounded flex items-center justify-center text-slate-400 hover:text-rose-400 hover:bg-rose-500/15 transition-colors text-[11px] leading-none';
        delBtn.textContent = '✕';
        delBtn.title = `'${name}' 자동완성 목록에서 삭제`;
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          hideEtcSubCustomerName(name);
        });

        chip.appendChild(pickBtn);
        chip.appendChild(delBtn);
        chipsContainer.appendChild(chip);
      });
    }
  }

  // 삭제(숨김)된 상호명 복원 영역 렌더링
  const hiddenSection = document.getElementById('etc-hidden-sub-section');
  const hiddenChipsContainer = document.getElementById('etc-hidden-sub-chips');
  if (hiddenSection && hiddenChipsContainer) {
    if (hiddenNames.length > 0) {
      hiddenSection.classList.remove('hidden');
      hiddenChipsContainer.innerHTML = '';
      hiddenNames.forEach(name => {
        const restoreBtn = document.createElement('button');
        restoreBtn.type = 'button';
        restoreBtn.className = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900/70 border border-slate-700 text-[11px] text-slate-400 hover:text-emerald-300 hover:border-emerald-500/40 transition-colors';
        restoreBtn.textContent = `${name} ↺`;
        restoreBtn.title = `'${name}' 자동완성 목록으로 복원`;
        restoreBtn.addEventListener('click', () => {
          restoreEtcSubCustomerName(name);
        });
        hiddenChipsContainer.appendChild(restoreBtn);
      });
    } else {
      hiddenSection.classList.add('hidden');
      hiddenChipsContainer.innerHTML = '';
    }
  }
}

window.toggleEtcSubCustomerManager = function() {
  const manager = document.getElementById('etc-sub-customer-manager');
  if (!manager) return;
  manager.classList.toggle('hidden');
  renderEtcSubCustomerDatalist();
};

window.hideEtcSubCustomerName = async function(name) {
  const cleanName = (name || '').trim();
  if (!cleanName) return;
  if (!Array.isArray(state.hiddenEtcSubCustomers)) state.hiddenEtcSubCustomers = [];
  if (!state.hiddenEtcSubCustomers.includes(cleanName)) {
    state.hiddenEtcSubCustomers.push(cleanName);
    localStorage.setItem('etc_hidden_sub_customers', JSON.stringify(state.hiddenEtcSubCustomers));
    saveState();
    renderEtcSubCustomerDatalist();
    if (typeof pushSetting === 'function') {
      try {
        await pushSetting('etc_hidden_sub_customers', JSON.stringify(state.hiddenEtcSubCustomers));
      } catch (err) {
        console.warn('[hideEtcSubCustomerName] 설정 동기화 실패:', err);
      }
    }
  }
};

window.restoreEtcSubCustomerName = async function(name) {
  const cleanName = (name || '').trim();
  if (!cleanName || !Array.isArray(state.hiddenEtcSubCustomers)) return;
  const idx = state.hiddenEtcSubCustomers.indexOf(cleanName);
  if (idx !== -1) {
    state.hiddenEtcSubCustomers.splice(idx, 1);
    localStorage.setItem('etc_hidden_sub_customers', JSON.stringify(state.hiddenEtcSubCustomers));
    saveState();
    renderEtcSubCustomerDatalist();
    if (typeof pushSetting === 'function') {
      try {
        await pushSetting('etc_hidden_sub_customers', JSON.stringify(state.hiddenEtcSubCustomers));
      } catch (err) {
        console.warn('[restoreEtcSubCustomerName] 설정 동기화 실패:', err);
      }
    }
  }
};

// 기타거래처 상호별 미수금 칩 클릭 시 필터 즉시 전환
window.selectEtcSubCustomerFilter = function(subName) {
  const subSelect = document.getElementById('filter-sale-sub-customer');
  if (subSelect) {
    subSelect.value = subName || '';
  }
  filters.subCustomerName = subName || '';
  renderSales();
};

function renderSales() {
  const salesList = document.getElementById('sales-list');
  salesList.innerHTML = '';

  // 기타거래처 상호명 자동완성 목록 최신화
  renderEtcSubCustomerDatalist();

  // 기타거래처 선택 시 상호 필터 드롭다운 및 상호별 미수금 요약 바 렌더링
  const subFilterWrapper = document.getElementById('filter-sale-sub-customer-wrapper');
  const subFilterSelect = document.getElementById('filter-sale-sub-customer');
  const etcSummaryBar = document.getElementById('etc-uncollected-summary-bar');
  const etcChipsContainer = document.getElementById('etc-uncollected-chips');

  const isSelectedEtc = filters.customerId && typeof isEtcCustomer === 'function' && isEtcCustomer(filters.customerId);
  if (isSelectedEtc) {
    const etcSales = state.sales.filter(s => s.customerId === filters.customerId);
    const subStats = new Map(); // key: subName or '__UNSPECIFIED__' -> { total, uncollected, count }

    etcSales.forEach(s => {
      const key = (s.subCustomerName || '').trim() || '__UNSPECIFIED__';
      const total = s.quantity * s.price;
      const collected = (s.payments || []).reduce((sum, p) => sum + p.amount, 0);
      const uncollected = Math.max(0, total - collected);
      if (!subStats.has(key)) {
        subStats.set(key, { total: 0, uncollected: 0, count: 0 });
      }
      const stat = subStats.get(key);
      stat.total += total;
      stat.uncollected += uncollected;
      stat.count += 1;
    });

    const sortedKeys = Array.from(subStats.keys()).sort((a, b) => {
      if (a === '__UNSPECIFIED__') return 1;
      if (b === '__UNSPECIFIED__') return -1;
      const diffUnpaid = subStats.get(b).uncollected - subStats.get(a).uncollected;
      if (diffUnpaid !== 0) return diffUnpaid;
      return a.localeCompare(b, 'ko');
    });

    if (subFilterWrapper && subFilterSelect) {
      subFilterWrapper.classList.remove('hidden');
      const currentSubVal = filters.subCustomerName || '';
      subFilterSelect.innerHTML = '<option value="">전체 기타 상호</option>';
      sortedKeys.forEach(k => {
        const stat = subStats.get(k);
        const opt = document.createElement('option');
        opt.value = k;
        const label = k === '__UNSPECIFIED__' ? '(상호 미지정)' : k;
        opt.textContent = stat.uncollected > 0
          ? `${label} (미수 ${stat.uncollected.toLocaleString()}원)`
          : `${label} (${stat.count}건)`;
        subFilterSelect.appendChild(opt);
      });
      subFilterSelect.value = subStats.has(currentSubVal) ? currentSubVal : '';
      filters.subCustomerName = subFilterSelect.value;
    }

    if (etcSummaryBar && etcChipsContainer) {
      if (sortedKeys.length > 0) {
        etcSummaryBar.classList.remove('hidden');
        etcChipsContainer.innerHTML = '';
        sortedKeys.forEach(k => {
          const stat = subStats.get(k);
          const isActive = filters.subCustomerName === k;
          const label = k === '__UNSPECIFIED__' ? '상호 미지정' : k;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = isActive
            ? 'px-2.5 py-1 rounded-md text-[11px] font-bold bg-amber-400 text-black border border-amber-300 shadow-sm transition-all'
            : stat.uncollected > 0
              ? 'px-2.5 py-1 rounded-md text-[11px] font-semibold bg-rose-950/40 text-rose-200 border border-rose-500/40 hover:bg-rose-900/50 transition-all'
              : 'px-2.5 py-1 rounded-md text-[11px] font-medium bg-black/40 text-slate-300 border border-slate-700 hover:border-amber-400/50 transition-all';
          btn.innerHTML = stat.uncollected > 0
            ? `${escapeHtml(label)} <span class="${isActive ? 'text-rose-900' : 'text-rose-400'} font-extrabold ml-1">${stat.uncollected.toLocaleString()}원</span>`
            : `${escapeHtml(label)} <span class="${isActive ? 'text-emerald-950' : 'text-emerald-400'} ml-1">완납</span>`;
          btn.addEventListener('click', () => {
            selectEtcSubCustomerFilter(isActive ? '' : k);
          });
          etcChipsContainer.appendChild(btn);
        });
      } else {
        etcSummaryBar.classList.add('hidden');
      }
    }
  } else {
    if (subFilterWrapper) subFilterWrapper.classList.add('hidden');
    if (subFilterSelect) subFilterSelect.value = '';
    if (etcSummaryBar) etcSummaryBar.classList.add('hidden');
    filters.subCustomerName = '';
  }

  // YYYY-MM 형식의 모든 고유한 월 목록 추출하여 드롭다운 채우기
  const filterSaleMonthDropdown = document.getElementById('filter-sale-month');
  if (filterSaleMonthDropdown) {
    const savedVal = filterSaleMonthDropdown.value;
    const months = new Set();
    state.sales.forEach(sale => {
      if (sale.saleDate) {
        months.add(sale.saleDate.substring(0, 7)); // YYYY-MM
      }
    });
    const sortedMonths = Array.from(months).sort().reverse();
    filterSaleMonthDropdown.innerHTML = '<option value="">전체 기간</option>';
    sortedMonths.forEach(m => {
      const opt = document.createElement('option');
      opt.value = m;
      opt.textContent = `${m.split('-')[0]}년 ${m.split('-')[1]}월`;
      filterSaleMonthDropdown.appendChild(opt);
    });
    filterSaleMonthDropdown.value = savedVal;
    filters.month = filterSaleMonthDropdown.value;
  }

  // Filter Sales list
  let filteredSales = state.sales.filter(sale => {
    if (filters.customerId && sale.customerId !== filters.customerId) return false;
    if (filters.subCustomerName) {
      const subTrim = (sale.subCustomerName || '').trim();
      if (filters.subCustomerName === '__UNSPECIFIED__') {
        if (subTrim !== '') return false;
      } else if (subTrim !== filters.subCustomerName) {
        return false;
      }
    }
    if (filters.productType && sale.productType !== filters.productType) return false;
    
    // 수금 상태 필터 (uncollected: 미수/부분수금, collected: 완납)
    if (filters.collectStatus) {
      const totalAmount = sale.quantity * sale.price;
      const collectedAmount = (sale.payments || []).reduce((sum, p) => sum + p.amount, 0);
      const uncollectedAmount = totalAmount - collectedAmount;
      if (filters.collectStatus === 'uncollected' && uncollectedAmount <= 0) return false;
      if (filters.collectStatus === 'collected' && uncollectedAmount > 0) return false;
    }

    // 월별 필터가 있는 경우
    if (filters.month) {
      const saleMonth = sale.saleDate.substring(0, 7);
      if (saleMonth !== filters.month) return false;
    } else {
      // 날짜 범위 필터
      if (filters.startDate && sale.saleDate < filters.startDate) return false;
      if (filters.endDate && sale.saleDate > filters.endDate) return false;
    }
    return true;
  });

  // Calculate Filter Stats
  let filterQtyTotal = 0;
  let filterAmountTotal = 0;
  let filterUncollectedTotal = 0;

  filteredSales.sort((a,b) => new Date(b.saleDate) - new Date(a.saleDate)).forEach(sale => {
    const customer = state.customers.find(c => c.id === sale.customerId) || { name: '삭제된 거래처' };
    const total = sale.quantity * sale.price;
    const unitLabel = (sale.productType === '1818' || sale.productType === '1818t' || sale.productType === '3030' || sale.productType === '3030t' || sale.productType === '4060') ? '장' : '평';

    const collected = (sale.payments || []).reduce((sum, p) => sum + p.amount, 0);
    const uncollected = total - collected;
    const isFullyPaid = uncollected <= 0;

    filterQtyTotal += sale.quantity;
    filterAmountTotal += total;
    filterUncollectedTotal += Math.max(0, uncollected);

    const tr = document.createElement('tr');
    tr.id = `sale-row-${sale.id}`;
    tr.className = 'border-b border-gray-800 hover:bg-emerald-950/20';
    const hasNotes = sale.notes && sale.notes.trim() !== '';
    const noteButton = hasNotes 
      ? `<button onclick="openSaleNoteModal('${sale.notes.replace(/'/g, "\\'").replace(/"/g, '\\"')}')" class="text-amber-400 hover:text-amber-300 p-1 flex items-center justify-center mx-auto" title="메모 보기">
           <i data-lucide="message-square" class="w-5 h-5"></i>
         </button>`
      : `<span class="text-slate-600 flex items-center justify-center">-</span>`;

    const subNameTrim = (sale.subCustomerName || '').trim();
    const isEtc = typeof isEtcCustomer === 'function' && isEtcCustomer(customer);
    const customerCellHtml = subNameTrim
      ? `${escapeHtml(customer.name)}<span class="block text-[11px] font-bold text-amber-300 mt-0.5">↳ ${escapeHtml(subNameTrim)}</span>`
      : (isEtc
        ? `${escapeHtml(customer.name)}<span class="block text-[10px] text-slate-500 italic mt-0.5">(상호 미지정)</span>`
        : escapeHtml(customer.name));

    tr.innerHTML = `
      <td class="p-3 text-center pl-2">
        <label class="custom-checkbox inline-block">
          <input type="checkbox" class="sale-select-row-check" data-sale-id="${sale.id}" onchange="toggleSaleSelectRow(this)">
          <span class="checkmark"></span>
        </label>
      </td>
      <td class="p-3 text-gray-400">${sale.saleDate}</td>
      <td class="p-3 text-white font-medium whitespace-nowrap">${customerCellHtml}</td>
      <td class="p-3 text-gray-300 font-semibold">${PRODUCT_TYPE_LABELS[sale.productType] || '평당'}</td>
      <td class="p-3 text-right text-gray-300">${sale.quantity.toLocaleString()} ${unitLabel}</td>
      <td class="p-3 text-right text-gray-400">${sale.price.toLocaleString()}원</td>
      <td class="p-3 text-right text-emerald-400 font-bold">${total.toLocaleString()}원</td>
      <td class="p-3 text-center">
        <div onclick="openPaymentModal('${sale.id}')" class="cursor-pointer group flex flex-col items-center justify-center p-1.5 rounded hover:bg-emerald-950/45 border border-transparent hover:border-zandiBorder transition-all duration-300">
          <span class="px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wide ${
            isFullyPaid 
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' 
              : collected > 0 
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse'
                : 'bg-rose-500/20 text-rose-300 border border-rose-500/40 font-extrabold animate-pulse'
          }">
            ${isFullyPaid ? '수금완료' : collected > 0 ? '부분수금' : '미수금'}
          </span>
          ${isFullyPaid 
            ? `<span class="text-xs text-white font-bold mt-1.5">${collected.toLocaleString()}원</span>
               ${sale.payments && sale.payments.length > 0 ? `<span class="text-[9px] text-emerald-500 font-semibold mt-0.5">수금일: ${sale.payments[sale.payments.length - 1].date}</span>` : ''}` 
            : collected > 0 
              ? `<span class="text-xs text-rose-400 font-extrabold mt-1.5">${uncollected.toLocaleString()}원 미납</span>
                 ${sale.payments && sale.payments.length > 0 ? `<span class="text-[9px] text-amber-500 font-semibold mt-0.5">최근수금: ${sale.payments[sale.payments.length - 1].date}</span>` : ''}`
              : `<span class="text-xs text-rose-400 font-extrabold mt-1.5">${uncollected.toLocaleString()}원 / 미수</span>`
          }
        </div>
      </td>
      <td class="p-3 text-center">${noteButton}</td>
      <td class="p-3 text-center">
        <div class="flex items-center justify-center gap-2">
          <button onclick="openSaleEditModal('${sale.id}')" class="text-emerald-400 hover:text-emerald-300 p-1" title="수정">
            <i data-lucide="edit-2" class="w-4 h-4"></i>
          </button>
          <button onclick="deleteSale('${sale.id}')" class="text-rose-400 hover:text-rose-300 p-1" title="삭제">
            <i data-lucide="trash-2" class="w-4 h-4"></i>
          </button>
        </div>
      </td>
    `;
    salesList.appendChild(tr);
  });

  // Render Stats Elements
  document.getElementById('filter-total-count').textContent = filteredSales.length + '건';
  document.getElementById('filter-total-qty').textContent = filterQtyTotal.toLocaleString();
  document.getElementById('filter-total-amount').textContent = filterAmountTotal.toLocaleString() + '원';
  const filterUncollectedEl = document.getElementById('filter-total-uncollected');
  if (filterUncollectedEl) {
    filterUncollectedEl.textContent = filterUncollectedTotal.toLocaleString() + '원';
  }
  
  // 전체선택 체크박스 및 선택 집계 초기화
  const allCheckHeader = document.getElementById('sales-select-all-check');
  if (allCheckHeader) allCheckHeader.checked = false;
  updateSalesSelectedSummary();

  if (window.lucide) window.lucide.createIcons();
}

// 선택된 항목들의 건수, 총거래액, 미수금, 수금완료액 실시간 계산 및 UI 업데이트
window.updateSalesSelectedSummary = function() {
  const checkedBoxes = document.querySelectorAll('.sale-select-row-check:checked');
  const summaryBar = document.getElementById('sales-selected-summary-bar');
  if (!summaryBar) return;

  if (checkedBoxes.length === 0) {
    summaryBar.classList.add('hidden');
    return;
  }

  summaryBar.classList.remove('hidden');

  let selectedTotalAmount = 0;
  let selectedCollectedAmount = 0;
  let selectedUncollectedAmount = 0;

  checkedBoxes.forEach(cb => {
    const saleId = cb.getAttribute('data-sale-id');
    const sale = state.sales.find(s => s.id === saleId);
    if (sale) {
      const total = sale.quantity * sale.price;
      const collected = (sale.payments || []).reduce((sum, p) => sum + p.amount, 0);
      const uncollected = Math.max(0, total - collected);

      selectedTotalAmount += total;
      selectedCollectedAmount += collected;
      selectedUncollectedAmount += uncollected;
    }
  });

  const countEl = document.getElementById('selected-sales-count');
  const totalEl = document.getElementById('selected-sales-total-amount');
  const uncollectedEl = document.getElementById('selected-sales-uncollected-amount');
  const collectedEl = document.getElementById('selected-sales-collected-amount');

  if (countEl) countEl.textContent = checkedBoxes.length.toLocaleString();
  if (totalEl) totalEl.textContent = selectedTotalAmount.toLocaleString() + '원';
  if (uncollectedEl) uncollectedEl.textContent = selectedUncollectedAmount.toLocaleString() + '원';
  if (collectedEl) collectedEl.textContent = selectedCollectedAmount.toLocaleString() + '원';
};

window.toggleSaleSelectRow = function(checkbox) {
  const allChecks = document.querySelectorAll('.sale-select-row-check');
  const checkedCount = document.querySelectorAll('.sale-select-row-check:checked').length;
  const allCheckHeader = document.getElementById('sales-select-all-check');
  if (allCheckHeader) {
    allCheckHeader.checked = (allChecks.length > 0 && allChecks.length === checkedCount);
  }
  updateSalesSelectedSummary();
};

window.toggleAllSalesSelects = function(headerCheckbox) {
  const isChecked = headerCheckbox.checked;
  const rowCheckboxes = document.querySelectorAll('.sale-select-row-check');
  rowCheckboxes.forEach(cb => {
    cb.checked = isChecked;
  });
  updateSalesSelectedSummary();
};

window.clearAllSalesSelects = function() {
  const rowCheckboxes = document.querySelectorAll('.sale-select-row-check');
  rowCheckboxes.forEach(cb => {
    cb.checked = false;
  });
  const allCheckHeader = document.getElementById('sales-select-all-check');
  if (allCheckHeader) allCheckHeader.checked = false;
  updateSalesSelectedSummary();
};

window.bulkCollectSales = async function() {
  const checkedBoxes = document.querySelectorAll('.sale-select-row-check:checked');
  if (checkedBoxes.length === 0) {
    alert('완납 처리할 거래 내역을 하나 이상 선택해주세요.');
    return;
  }
  
  if (!confirm(`선택한 ${checkedBoxes.length}건의 거래를 일괄 완납 처리하시겠습니까?`)) {
    return;
  }
  
  let updatedCount = 0;
  for (const box of checkedBoxes) {
    const saleId = box.dataset.saleId;
    const sale = state.sales.find(s => s.id === saleId);
    if (sale) {
      const total = sale.quantity * sale.price;
      const collected = (sale.payments || []).reduce((sum, p) => sum + p.amount, 0);
      const uncollected = total - collected;
      
      if (uncollected > 0) {
        if (!sale.payments) sale.payments = [];
        sale.payments.push({
          id: 'pay-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5),
          date: new Date().toISOString().split('T')[0],
          amount: uncollected
        });
        sale.isCollected = true;
        await pushSale(sale);
        updatedCount++;
      }
    }
  }
  
  if (updatedCount > 0) {
    saveState();
    renderAll();
    alert(`${updatedCount}건의 미수금이 완납 처리되었습니다.`);
  } else {
    alert('선택한 항목들이 이미 완납 상태이거나 처리할 항목이 없습니다.');
  }
  
  const allCheckHeader = document.getElementById('sales-select-all-check');
  if (allCheckHeader) allCheckHeader.checked = false;
};

// 4.4. Workers / Attendance View
function renderAttendance() {
  // Ensure virtual/temp workers exist in local state
  if (!state.workers.some(w => w.id === 'worker-temp-male')) {
    state.workers.push({ id: 'worker-temp-male', name: '남자용역', baseDailyWage: 150000, halfDailyWage: 80000 });
  }
  if (!state.workers.some(w => w.id === 'worker-temp-female')) {
    state.workers.push({ id: 'worker-temp-female', name: '여자용역', baseDailyWage: 120000, halfDailyWage: 60000 });
  }

  const workerList = document.getElementById('worker-list');
  const workersChecklistContainer = document.getElementById('att-workers-list-container');
  const filterWorkerDropdown = document.getElementById('filter-att-worker');
  const filterMonthDropdown = document.getElementById('filter-att-month');
  
  const savedFilterWorkerValue = filterWorkerDropdown ? filterWorkerDropdown.value : '';

  // 동적 연월 필터 옵션 채우기
  if (filterMonthDropdown) {
    const currentMonth = new Date().toISOString().slice(0, 7); // "YYYY-MM"
    const monthsSet = new Set();
    state.attendance.forEach(att => {
      if (att.workDate) {
        monthsSet.add(att.workDate.slice(0, 7));
      }
    });
    monthsSet.add(currentMonth);

    const sortedMonths = Array.from(monthsSet).sort().reverse();
    // 기존에 선택된 값 또는 기본 설정된 연월값 매핑
    const prevVal = filterMonthDropdown.value || attFilters.month || currentMonth;

    filterMonthDropdown.innerHTML = '<option value="">전체 기간</option>';
    sortedMonths.forEach(m => {
      const opt = document.createElement('option');
      opt.value = m;
      const [year, month] = m.split('-');
      opt.textContent = `${year}년 ${month}월`;
      filterMonthDropdown.appendChild(opt);
    });

    filterMonthDropdown.value = prevVal;
    attFilters.month = filterMonthDropdown.value;
  }

  workerList.innerHTML = '';
  if (workersChecklistContainer) {
    workersChecklistContainer.innerHTML = '';
  }
  if (filterWorkerDropdown) {
    filterWorkerDropdown.innerHTML = '<option value="">전체 인부</option>';
  }

  state.workers.forEach(worker => {
    const isTempWorker = worker.id === 'worker-temp-male' || worker.id === 'worker-temp-female';
    const wAtt = state.attendance.filter(a => a.workerId === worker.id);
    const totalDays = wAtt.reduce((sum, item) => sum + Number(item.workType), 0);
    const unpaidWage = wAtt.filter(a => !a.isPaid).reduce((sum, item) => sum + (Number(item.workType) === 0 ? item.dailyWage : item.workType * item.dailyWage), 0);

    if (!isTempWorker) {
      const unpaidAtts = wAtt.filter(a => !a.isPaid);
      const unpaidFullCount = unpaidAtts.filter(a => Number(a.workType) === 1.0).length;
      const unpaidHalfCount = unpaidAtts.filter(a => Number(a.workType) === 0.5).length;
      const unpaidOtherCount = unpaidAtts.filter(a => Number(a.workType) === 0.0).length;

      let unpaidDetailBadge = '';
      if (unpaidAtts.length > 0) {
        let parts = [];
        if (unpaidFullCount > 0) parts.push(`하루 ${unpaidFullCount}`);
        if (unpaidHalfCount > 0) parts.push(`반나절 ${unpaidHalfCount}`);
        if (unpaidOtherCount > 0) parts.push(`기타 ${unpaidOtherCount}`);
        unpaidDetailBadge = `
          <button type="button" onclick="openWorkerUnpaidModal('${worker.id}')" class="inline-flex items-center gap-1 ml-1.5 px-2 py-0.5 rounded-full bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 text-[10px] font-semibold transition-colors cursor-pointer" title="미지급 상세 내역(날짜/근무형태) 확인">
            <i data-lucide="calendar-clock" class="w-3 h-3 text-rose-400"></i>
            <span>${parts.join(', ')}</span>
          </button>
        `;
      }

      const tr = document.createElement('tr');
      tr.className = 'border-b border-gray-800 hover:bg-emerald-950/20';
      tr.innerHTML = `
        <td class="p-3 text-white font-medium">${worker.name}</td>
        <td class="p-3 text-emerald-400 font-bold">
          ${worker.baseDailyWage.toLocaleString()}원 / ${(worker.halfDailyWage || Math.round(worker.baseDailyWage * 0.5)).toLocaleString()}원
        </td>
        <td class="p-3 text-gray-300">${totalDays}일</td>
        <td class="p-3">
          <div class="flex items-center flex-wrap gap-1">
            <span class="text-rose-400 font-semibold">${unpaidWage.toLocaleString()}원</span>
            ${unpaidDetailBadge}
          </div>
        </td>
        <td class="p-3 text-center">
          <div class="flex items-center justify-center gap-2">
            <button onclick="openWorkerEditModal('${worker.id}')" class="text-emerald-400 hover:text-emerald-300 p-1" title="수정">
              <i data-lucide="edit-3" class="w-4 h-4"></i>
            </button>
            <button onclick="deleteWorker('${worker.id}')" class="text-rose-400 hover:text-rose-300 p-1" title="삭제">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
        </td>
      `;
      workerList.appendChild(tr);
    }

    // checklist checkbox row render
    if (workersChecklistContainer && !isTempWorker) {
      const div = document.createElement('div');
      div.className = 'flex flex-col gap-2 bg-black/20 p-2.5 rounded-lg border border-zandiBorder/40 text-xs';
      div.innerHTML = `
        <div class="flex items-center justify-between w-full">
          <label class="custom-checkbox">
            <input type="checkbox" class="att-worker-check" value="${worker.id}">
            <span class="checkmark"></span>
            <span class="text-xs text-white font-semibold truncate" title="${worker.name}">${worker.name}</span>
          </label>
        </div>
        <div class="flex items-center gap-2 flex-wrap justify-between sm:justify-start">
          <select class="att-worker-type bg-black/40 border border-zandiBorder text-white text-[11px] rounded p-1 flex-1 sm:flex-none">
            <option value="1.0">하루 (1.0)</option>
            <option value="0.5">반나절 (0.5)</option>
            <option value="0.0">기타</option>
          </select>
          <div class="flex items-center gap-0.5">
            <input type="text" inputmode="numeric" class="att-worker-wage bg-black/40 border border-zandiBorder text-emerald-400 text-[11px] rounded p-1 w-20 text-right font-bold" value="${formatAmountInput(String(worker.baseDailyWage))}" placeholder="금액">
            <span class="text-[9px] text-slate-500">원</span>
          </div>
          <div class="att-worker-notes-container hidden flex items-center gap-0.5">
            <input type="text" class="att-worker-notes bg-black/40 border border-zandiBorder text-slate-200 text-[11px] rounded p-1 w-24" placeholder="비고(이유)">
          </div>
          <label class="custom-checkbox flex-shrink-0">
            <input type="checkbox" class="att-worker-paid">
            <span class="checkmark"></span>
            <span class="text-[11px] text-slate-400">지급</span>
          </label>
        </div>
      `;
      workersChecklistContainer.appendChild(div);

      const select = div.querySelector('.att-worker-type');
      const wageInput = div.querySelector('.att-worker-wage');
      
      // 일당 인풋 금액 포매터 연결
      attachAmountFormat(wageInput);

      // 드롭다운 변경 시 입력 칸의 기본값 자동 변경
      if (select && wageInput) {
        select.addEventListener('change', () => {
          const val = Number(select.value);
          const notesContainer = div.querySelector('.att-worker-notes-container');
          if (val === 1.0) {
            wageInput.value = formatAmountInput(String(worker.baseDailyWage));
            if (notesContainer) notesContainer.classList.add('hidden');
          } else if (val === 0.5) {
            wageInput.value = formatAmountInput(String(worker.halfDailyWage || Math.round(worker.baseDailyWage * 0.5)));
            if (notesContainer) notesContainer.classList.add('hidden');
          } else if (val === 0.0) {
            wageInput.value = '';
            if (notesContainer) {
              notesContainer.classList.remove('hidden');
              notesContainer.classList.add('flex');
            }
            wageInput.focus();
          }
        });
      }
    }

    if (filterWorkerDropdown) {
      const optFilter = document.createElement('option');
      optFilter.value = worker.id;
      optFilter.textContent = worker.name;
      filterWorkerDropdown.appendChild(optFilter);
    }
  });

  if (filterWorkerDropdown) {
    filterWorkerDropdown.value = savedFilterWorkerValue;
  }

  // Render Attendance Matrix List with Filters
  renderAttendanceMatrix();

  // Filter attendance entries for stats
  let filteredAttendance = state.attendance.filter(att => {
    if (attFilters.month && !att.workDate.startsWith(attFilters.month)) return false;
    if (attFilters.workerId && att.workerId !== attFilters.workerId) return false;
    if (attFilters.workType && att.workType !== Number(attFilters.workType)) return false;
    if (attFilters.startDate && att.workDate < attFilters.startDate) return false;
    if (attFilters.endDate && att.workDate > attFilters.endDate) return false;
    if (attFilters.isPaid) {
      if (attFilters.isPaid === 'paid' && !att.isPaid) return false;
      if (attFilters.isPaid === 'unpaid' && att.isPaid) return false;
    }
    return true;
  });

  let attFullCount = filteredAttendance.filter(item => Number(item.workType) === 1.0).length;
  let attHalfCount = filteredAttendance.filter(item => Number(item.workType) === 0.5).length;
  let attDaysSum = filteredAttendance.reduce((sum, item) => sum + Number(item.workType), 0);
  let attWageSum = filteredAttendance.reduce((sum, item) => sum + (Number(item.workType) === 0 ? item.dailyWage : item.workType * item.dailyWage), 0);

  // Render Filter Sum Stats for Attendance
  document.getElementById('filter-att-count').textContent = filteredAttendance.length + '건';
  const filterFullEl = document.getElementById('filter-att-full-count');
  const filterHalfEl = document.getElementById('filter-att-half-count');
  if (filterFullEl) filterFullEl.textContent = attFullCount + '회';
  if (filterHalfEl) filterHalfEl.textContent = attHalfCount + '회';
  document.getElementById('filter-att-days').textContent = attDaysSum + '일';
  document.getElementById('filter-att-amount').textContent = attWageSum.toLocaleString() + '원';

  if (window.lucide) window.lucide.createIcons();

  renderAttendanceCalendar();
}

function renderAttendanceCalendar() {
  const gridContainer = document.getElementById('attendance-calendar-grid');
  if (!gridContainer) return;
  gridContainer.innerHTML = '';

  document.getElementById('cal-month-title').textContent = `${calendarYear}년 ${calendarMonth + 1}월`;

  const firstDayIndex = new Date(calendarYear, calendarMonth, 1).getDay();
  const numDays = new Date(calendarYear, calendarMonth + 1, 0).getDate();
  const prevNumDays = new Date(calendarYear, calendarMonth, 0).getDate();

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  // Prev month trailing
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const dayVal = prevNumDays - i;
    const cell = document.createElement('div');
    cell.className = 'calendar-day-cell other-month';
    cell.innerHTML = `<span class="text-[10px] text-gray-500 font-semibold mb-1">${dayVal}</span>`;
    gridContainer.appendChild(cell);
  }

  // Current month
  for (let day = 1; day <= numDays; day++) {
    const dateStr = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isToday = dateStr === todayStr;

    // Filter attendance entries for this date
    const dayAttendance = state.attendance.filter(att => {
      if (att.workDate !== dateStr) return false;
      if (attFilters.workerId && att.workerId !== attFilters.workerId) return false;
      if (attFilters.workType && att.workType !== Number(attFilters.workType)) return false;
      return true;
    });

    const cell = document.createElement('div');
    cell.className = `calendar-day-cell cursor-pointer ${isToday ? 'today' : ''}`;
    cell.onclick = () => openAttendanceDayDetailsModal(dateStr);
    
    let dayNumClass = 'text-[11px] font-bold text-gray-400 mb-1';
    const cellDate = new Date(calendarYear, calendarMonth, day);
    const dayOfWeek = cellDate.getDay();
    if (dayOfWeek === 0) dayNumClass = 'text-[11px] font-bold text-rose-400 mb-1';
    else if (dayOfWeek === 6) dayNumClass = 'text-[11px] font-bold text-sky-400 mb-1';

    let html = `<span class="${dayNumClass}">${day}</span>`;
    
    if (dayAttendance.length > 0) {
      html += `<div class="flex flex-col gap-1 w-full mt-1 max-h-[60px] overflow-y-auto pr-0.5">`;
      dayAttendance.forEach(att => {
        const worker = state.workers.find(w => w.id === att.workerId) || { name: '알수없음' };
        const badgeClass = att.workType === 1.0 
          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
          : att.workType === 0.5 
            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
            : 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
        
        const typeLabelShort = att.workType === 1.0 ? '1.0' : (att.workType === 0.5 ? '0.5' : '기타');
        const typeTitle = att.workType === 1.0 ? '하루(1.0)' : (att.workType === 0.5 ? '반나절(0.5)' : `기타${att.notes ? ` (${att.notes})` : ''}`);

        html += `
          <div class="px-1.5 py-0.5 rounded text-[9px] font-semibold truncate ${badgeClass} flex justify-between items-center" title="${worker.name}: ${typeTitle}">
            <span class="truncate">${worker.name}</span>
            <span>${typeLabelShort}</span>
          </div>
        `;
      });
      html += `</div>`;
    }

    cell.innerHTML = html;
    gridContainer.appendChild(cell);
  }

  // Next month leading
  const totalCells = firstDayIndex + numDays;
  const remainingCells = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
  for (let i = 1; i <= remainingCells; i++) {
    const cell = document.createElement('div');
    cell.className = 'calendar-day-cell other-month';
    cell.innerHTML = `<span class="text-[10px] text-gray-500 font-semibold mb-1">${i}</span>`;
    gridContainer.appendChild(cell);
  }
}
function renderAttendanceMatrix() {
  const container = document.getElementById('attendance-table-container');
  if (!container) return;

  if (state.workers.length === 0) {
    container.innerHTML = '<p class="text-xs text-gray-500 text-center py-4">등록된 인부가 없습니다. 먼저 인부를 등록해주세요.</p>';
    return;
  }

  // 필터링 적용된 출근 내역 데이터 추출
  let filteredAttendance = state.attendance.filter(att => {
    if (attFilters.month && !att.workDate.startsWith(attFilters.month)) return false;
    if (attFilters.startDate && att.workDate < attFilters.startDate) return false;
    if (attFilters.endDate && att.workDate > attFilters.endDate) return false;
    if (attFilters.workerId && att.workerId !== attFilters.workerId) return false;
    if (attFilters.workType && att.workType !== Number(attFilters.workType)) return false;
    if (attFilters.isPaid) {
      if (attFilters.isPaid === 'paid' && !att.isPaid) return false;
      if (attFilters.isPaid === 'unpaid' && att.isPaid) return false;
    }
    return true;
  });

  // 날짜 내림차순 정렬
  filteredAttendance.sort((a, b) => {
    const dateDiff = new Date(b.workDate) - new Date(a.workDate);
    if (dateDiff !== 0) return dateDiff;
    const workerA = state.workers.find(w => w.id === a.workerId) || { name: '' };
    const workerB = state.workers.find(w => w.id === b.workerId) || { name: '' };
    return workerA.name.localeCompare(workerB.name);
  });

  let html = `
    <table class="w-full text-left text-sm min-w-[650px]">
      <thead>
        <tr class="text-xs text-zandiTextMuted border-b border-zandiBorder/40">
          <th class="pb-2 pl-3 w-10">
            <label class="custom-checkbox">
              <input type="checkbox" id="att-select-all-check">
              <span class="checkmark"></span>
            </label>
          </th>
          <th class="pb-2">일자</th>
          <th class="pb-2">인부명</th>
          <th class="pb-2 text-center">근무형태</th>
          <th class="pb-2 text-right">기준일당</th>
          <th class="pb-2 text-right">정산금액</th>
          <th class="pb-2 text-center">지급여부</th>
          <th class="pb-2 text-center">작업</th>
        </tr>
      </thead>
      <tbody>
  `;

  if (filteredAttendance.length === 0) {
    html += `<tr><td colspan="8" class="p-4 text-center text-gray-500 text-xs">출근 기록이 없습니다.</td></tr>`;
  } else {
    filteredAttendance.forEach(att => {
      const worker = state.workers.find(w => w.id === att.workerId) || { name: '알수없음', baseDailyWage: 0 };
      const payment = Number(att.workType) === 0 ? att.dailyWage : att.workType * att.dailyWage;
      const typeLabel = att.workType === 1.0 ? '하루(1.0)' : (att.workType === 0.5 ? '반나절(0.5)' : `기타${att.notes ? ` (${att.notes})` : ''}`);
      
      const isPaidClass = att.isPaid 
        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20';

      html += `
        <tr class="border-b border-gray-800 hover:bg-emerald-950/10">
          <td class="p-3 pl-3">
            <label class="custom-checkbox">
              <input type="checkbox" class="att-select-check" value="${att.id}" ${att.isPaid ? 'disabled' : ''}>
              <span class="checkmark"></span>
            </label>
          </td>
          <td class="p-3 text-gray-400 font-medium">${att.workDate}</td>
          <td class="p-3 text-white font-medium">${worker.name}</td>
          <td class="p-3 text-center text-gray-300">
            ${typeLabel}
          </td>
          <td class="p-3 text-right text-gray-300">${(Number(att.workType) === 0 ? '-' : `${att.dailyWage.toLocaleString()}원`)}</td>
          <td class="p-3 text-right text-emerald-400 font-bold">${payment.toLocaleString()}원</td>
          <td class="p-3 text-center">
            <span class="cursor-pointer inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${isPaidClass}" onclick="toggleAttendancePayment('${att.id}')" title="지급 여부 토글">
              ${att.isPaid ? '지급완료' : '미지급'}
            </span>
            ${att.isPaid && att.paidDate ? `<span class="block text-[9px] text-emerald-500 font-semibold mt-0.5">${att.paidDate}</span>` : ''}
          </td>
          <td class="p-3 text-center">
            <div class="flex items-center justify-center gap-2">
              <button onclick="openAttendanceEditModal('${att.id}')" class="text-emerald-400 hover:text-emerald-300 p-1" title="수정">
                <i data-lucide="edit-2" class="w-4 h-4"></i>
              </button>
              <button onclick="deleteAttendance('${att.id}')" class="text-rose-400 hover:text-rose-300 p-1" title="삭제">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    });
  }

  html += `
      </tbody>
    </table>
  `;

  container.innerHTML = html;
  if (window.lucide) window.lucide.createIcons();

  // 체크박스 이벤트 바인딩 및 실시간 합계 초기화
  const checkboxes = container.querySelectorAll('.att-select-check');
  checkboxes.forEach(cb => {
    cb.addEventListener('change', updateCheckedAttendanceStats);
  });

  const selectAllCheck = container.querySelector('#att-select-all-check');
  if (selectAllCheck) {
    selectAllCheck.addEventListener('change', (e) => {
      toggleAllAttSelects(e.target);
    });
  }

  updateCheckedAttendanceStats();
}

window.toggleAllAttSelects = function(master) {
  const checkboxes = document.querySelectorAll('.att-select-check:not(:disabled)');
  checkboxes.forEach(cb => {
    cb.checked = master.checked;
  });
  updateCheckedAttendanceStats();
};

function updateCheckedAttendanceStats() {
  const checkedBoxes = document.querySelectorAll('.att-select-check:checked');
  const count = checkedBoxes.length;
  let fullCount = 0;
  let halfCount = 0;
  let days = 0;
  let amount = 0;

  checkedBoxes.forEach(cb => {
    const att = state.attendance.find(a => a.id === cb.value);
    if (att) {
      const workTypeVal = Number(att.workType);
      if (workTypeVal === 1.0) fullCount++;
      else if (workTypeVal === 0.5) halfCount++;
      days += workTypeVal;
      amount += (workTypeVal === 0 ? att.dailyWage : workTypeVal * att.dailyWage);
    }
  });

  const countEl = document.getElementById('checked-att-count');
  const fullEl = document.getElementById('checked-att-full-count');
  const halfEl = document.getElementById('checked-att-half-count');
  const daysEl = document.getElementById('checked-att-days');
  const amountEl = document.getElementById('checked-att-amount');

  if (countEl) countEl.textContent = count + '건';
  if (fullEl) fullEl.textContent = fullCount + '회';
  if (halfEl) halfEl.textContent = halfCount + '회';
  if (daysEl) daysEl.textContent = days + '일';
  if (amountEl) amountEl.textContent = amount.toLocaleString() + '원';
}
window.updateCheckedAttendanceStats = updateCheckedAttendanceStats;



// 4.5. Land Rent View
function renderRent() {
  const rentList = document.getElementById('rent-list');
  if (!rentList) return;

  const currentYear = new Date().getFullYear();
  const yearPrev = currentYear - 1;
  const yearCurr = currentYear;
  const yearNext = currentYear + 1;

  const rentSearch = document.getElementById('filter-rent-search')?.value.trim().toLowerCase() || '';
  const rentSearchField = document.getElementById('filter-rent-field')?.value || 'all';
  const selectedFilterYear = document.getElementById('filter-rent-year-select')?.value || String(yearCurr);
  const filterPaidVal = document.getElementById('filter-rent-paid-select')?.value || '';
  const currentVillage = rentFilters.village || '1';

  // 1) 동네 이름 로컬 캐싱 기반 UI 갱신
  const villageTitleEl = document.getElementById('current-rent-village-title');
  if (villageTitleEl) {
    villageTitleEl.textContent = rentVillageNames[currentVillage];
  }

  const tabs = document.querySelectorAll('.rent-village-tab');
  tabs.forEach(tab => {
    const v = tab.dataset.village;
    tab.textContent = rentVillageNames[v] || `${v}동네`;
    if (v === currentVillage) {
      tab.className = 'rent-village-tab px-4 py-2 text-xs font-bold rounded-lg border bg-zandiPrimary text-black border-zandiPrimary flex-shrink-0';
    } else {
      tab.className = 'rent-village-tab px-4 py-2 text-xs font-bold rounded-lg border bg-black/40 text-slate-400 border-zandiBorder/30 hover:text-white flex-shrink-0';
    }
  });

  // Filter rents (동네 & 검색어 & 지급여부)
  let filteredRents = state.rents.filter(rent => {
    // 동네 필터 (기존에 동네 구분이 없던 임대 항목은 '1'동네로 간주)
    const rentVillage = rent.village || '1';
    if (rentVillage !== currentVillage) return false;

    // 항목별 검색 필터
    if (rentSearch) {
      const fieldsToSearch = rentSearchField === 'all'
        ? ['ownerName', 'phone', 'address', 'bankAccount', 'notes']
        : [rentSearchField];
      const matched = fieldsToSearch.some(field => {
        const val = (rent[field] || '').toString().toLowerCase();
        return val.includes(rentSearch);
      });
      if (!matched) return false;
    }

    if (filterPaidVal !== '') {
      const isPaid = !!(rent.yearlyPayments && rent.yearlyPayments[selectedFilterYear]);
      const expected = filterPaidVal === 'true';
      if (isPaid !== expected) return false;
    }
    return true;
  });

  // Calculate Metrics based on the selected filter year AND active village
  const totalAmount = state.rents
    .filter(r => (r.village || '1') === currentVillage)
    .reduce((sum, r) => sum + Number(r.amount), 0);
    
  const paidAmount = state.rents
    .filter(r => (r.village || '1') === currentVillage && r.yearlyPayments && r.yearlyPayments[selectedFilterYear])
    .reduce((sum, r) => sum + Number(r.amount), 0);
    
  const unpaidAmount = totalAmount - paidAmount;

  document.getElementById('rent-total-amount').textContent = totalAmount.toLocaleString() + '원';
  document.getElementById('rent-paid-amount').textContent = paidAmount.toLocaleString() + '원';
  document.getElementById('rent-unpaid-amount').textContent = unpaidAmount.toLocaleString() + '원';

  // 현재 화면 목록 기준 평수 및 임대료 총합 계산
  const currentListTotalAmount = filteredRents.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
  const currentListTotalArea = filteredRents.reduce((sum, r) => sum + (Number(r.area) || 0), 0);

  const topCountEl = document.getElementById('rent-top-count');
  if (topCountEl) topCountEl.textContent = filteredRents.length.toLocaleString() + '명';

  const topAreaEl = document.getElementById('rent-top-area');
  if (topAreaEl) topAreaEl.textContent = currentListTotalArea.toLocaleString() + '평';

  const topAmountEl = document.getElementById('rent-top-total-amount');
  if (topAmountEl) topAmountEl.textContent = currentListTotalAmount.toLocaleString() + '원';

  // Render Table
  rentList.innerHTML = '';
  if (filteredRents.length === 0) {
    rentList.innerHTML = '<tr><td colspan="12" class="p-6 text-center text-gray-500 text-xs">선택한 동네에 등록된 토지 임대 내역이 없습니다.</td></tr>';
  } else {
    filteredRents.forEach(rent => {
      const payPrev = !!(rent.yearlyPayments && rent.yearlyPayments[String(yearPrev)]);
      const payCurr = !!(rent.yearlyPayments && rent.yearlyPayments[String(yearCurr)]);
      const payNext = !!(rent.yearlyPayments && rent.yearlyPayments[String(yearNext)]);

      const tr = document.createElement('tr');
      tr.id = `rent-row-${rent.id}`;
      tr.className = 'border-b border-gray-800 hover:bg-emerald-950/20 text-xs';
      tr.innerHTML = `
        <td class="p-3 text-center no-print w-12">
          <label class="custom-checkbox inline-block">
            <input type="checkbox" class="rent-print-row-check" checked data-rent-id="${rent.id}" onchange="toggleRentPrintRow(this)">
            <span class="checkmark"></span>
          </label>
        </td>
        <td class="p-3 text-center col-pay-date">
          <div class="print-pay-box">
            <span class="print-empty-box"></span>
          </div>
        </td>
        <td class="p-3 text-white font-medium pl-2 col-owner">${rent.ownerName || '-'}</td>
        <td class="p-3 text-gray-300 col-phone">${rent.phone || '-'}</td>
        <td class="p-3 text-gray-300 col-address truncate" title="${rent.address || ''}">${rent.address || '-'}</td>
        <td class="p-3 text-center text-gray-300 col-area">${rent.area ? rent.area + '평' : '-'}</td>
        <td class="p-3 text-right text-emerald-400 font-bold col-amount">${Number(rent.amount).toLocaleString()}원</td>
        <td class="p-3 text-gray-300 col-account truncate" title="${rent.bankAccount || ''}">${rent.bankAccount || '-'}</td>
        <td class="p-3 text-gray-300 col-memo">${rent.notes || ''}</td>
        <td class="p-3 text-gray-400 max-w-[120px] truncate print-hide" title="${rent.notes || ''}">${rent.notes || '-'}</td>
        <td class="p-3 text-center no-print">
          <div class="flex items-center justify-center gap-1.5">
            <button onclick="openRentEditModal('${rent.id}')" class="text-emerald-400 hover:text-emerald-300 p-1">
              <i data-lucide="edit-2" class="w-3.5 h-3.5"></i>
            </button>
            <button onclick="deleteRent('${rent.id}')" class="text-rose-400 hover:text-rose-300 p-1">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </td>
      `;
      rentList.appendChild(tr);
    });
  }

  if (window.lucide) window.lucide.createIcons();
}

// Rent Actions
async function addRent(ownerName, phone, address, area, amount, bankAccount, yearlyPayments, paymentDate, notes) {
  const id = 'rent-' + Date.now();
  const currentVillage = rentFilters.village || '1';
  const newRent = {
    id,
    ownerName,
    phone,
    address,
    area: Number(area) || 0,
    amount: Number(amount) || 0,
    bankAccount,
    yearlyPayments: yearlyPayments || {},
    paymentDate,
    notes,
    village: currentVillage
  };
  state.rents.push(newRent);
  saveState();
  renderAll();
  try {
    await pushRent(newRent);
    if (supabaseClient) {
      showToast('임대료 계약이 저장되었습니다.', 'success');
    }
  } catch (e) {
    console.error('[addRent] Supabase 저장 실패, 로컬 데이터는 유지됩니다:', e);
  }
}


window.toggleRentPrintRow = function(checkbox) {
  const rentId = checkbox.dataset.rentId;
  const row = document.getElementById(`rent-row-${rentId}`);
  if (row) {
    if (checkbox.checked) {
      row.classList.remove('print-exclude');
    } else {
      row.classList.add('print-exclude');
    }
  }
  
  // 전체 선택 체크박스 상태 업데이트
  const allChecks = document.querySelectorAll('.rent-print-row-check');
  const checkedCount = document.querySelectorAll('.rent-print-row-check:checked').length;
  const allCheckHeader = document.getElementById('rent-print-all-check');
  if (allCheckHeader) {
    allCheckHeader.checked = (allChecks.length === checkedCount);
  }
};

window.toggleAllRentPrintChecks = function(headerCheckbox) {
  const isChecked = headerCheckbox.checked;
  const rowCheckboxes = document.querySelectorAll('.rent-print-row-check');
  rowCheckboxes.forEach(cb => {
    cb.checked = isChecked;
    const rentId = cb.dataset.rentId;
    const row = document.getElementById(`rent-row-${rentId}`);
    if (row) {
      if (isChecked) {
        row.classList.remove('print-exclude');
      } else {
        row.classList.add('print-exclude');
      }
    }
  });
};

window.deleteRent = async function(id) {
  if (confirm('이 임대 계약 내역을 삭제하시겠습니까?')) {
    const originalRents = [...state.rents];
    state.rents = state.rents.filter(r => r.id !== id);
    saveState();
    renderAll();
    
    try {
      await removeRentSupabase(id);
      showToast('임대 내역이 성공적으로 삭제되었습니다.');
    } catch (e) {
      showToast('서버 저장 실패: 삭제 처리를 롤백합니다.');
      state.rents = originalRents;
      saveState();
      renderAll();
    }
  }
};

window.toggleRentYear = async function(id, year) {
  const rent = state.rents.find(r => r.id === id);
  if (rent) {
    if (!rent.yearlyPayments) rent.yearlyPayments = {};
    rent.yearlyPayments[year] = !rent.yearlyPayments[year];
    if (rent.yearlyPayments[year]) {
      rent.paymentDate = new Date().toISOString().split('T')[0];
    }
    saveState();
    renderAll();
    try {
      await pushRent(rent);
    } catch (e) {
      console.error('[toggleRentYear] Supabase 저장 실패:', e);
    }
  }
};


window.openRentEditModal = function(id) {
  const rent = state.rents.find(r => r.id === id);
  if (!rent) return;
  
  const currentYear = new Date().getFullYear();
  const yearPrev = currentYear - 1;
  const yearCurr = currentYear;
  const yearNext = currentYear + 1;

  document.getElementById('edit-rent-id').value = rent.id;
  document.getElementById('edit-rent-owner-name').value = rent.ownerName || '';
  document.getElementById('edit-rent-phone').value = rent.phone || '';
  document.getElementById('edit-rent-address').value = rent.address || '';
  document.getElementById('edit-rent-area').value = rent.area || '';
  // 금액: 콤마 포맷으로 표시
  document.getElementById('edit-rent-amount').value = rent.amount ? Number(rent.amount).toLocaleString('ko-KR') : '';
  document.getElementById('edit-rent-bank-account').value = rent.bankAccount || '';
  
  document.getElementById('edit-rent-year-prev').checked = !!(rent.yearlyPayments && rent.yearlyPayments[String(yearPrev)]);
  document.getElementById('edit-rent-year-curr').checked = !!(rent.yearlyPayments && rent.yearlyPayments[String(yearCurr)]);
  document.getElementById('edit-rent-year-next').checked = !!(rent.yearlyPayments && rent.yearlyPayments[String(yearNext)]);
  
  document.getElementById('edit-rent-pay-date').value = rent.paymentDate || '';
  document.getElementById('edit-rent-notes').value = rent.notes || '';
  
  document.getElementById('rent-edit-modal').classList.remove('hidden');
};

// 4.6. 농자재 지출 관리 (Expenses) — 항목 관리 + 항목별 합계 칩 + 기간/검색 필터
function renderExpenseUsageUI() {
  if (typeof getExpenseUsageSuggestions !== 'function') return;
  const suggestions = getExpenseUsageSuggestions();
  const hiddenUsages = typeof getHiddenExpenseUsageNames === 'function' ? getHiddenExpenseUsageNames() : [];

  // 1) datalist 갱신 (등록 및 수정 모달 공용)
  const datalist = document.getElementById('expense-usage-datalist');
  if (datalist) {
    datalist.innerHTML = '';
    suggestions.forEach(name => {
      const opt = document.createElement('option');
      opt.value = name;
      datalist.appendChild(opt);
    });
  }

  // 2) 버튼 레이블 개수 표시
  const btnLabel = document.getElementById('expense-usage-manager-btn-label');
  if (btnLabel) {
    btnLabel.textContent = suggestions.length > 0 ? `항목 관리 (${suggestions.length})` : '항목 관리';
  }

  // 3) 지출 등록 폼 원클릭 빠른 선택 칩
  const quickChips = document.getElementById('expense-usage-quick-chips');
  if (quickChips) {
    quickChips.innerHTML = '';
    suggestions.forEach(name => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'px-2 py-0.5 rounded-md text-[11px] font-medium bg-black/45 text-emerald-200 border border-emerald-500/30 hover:bg-emerald-500/20 hover:border-emerald-400 transition-all';
      btn.textContent = name;
      btn.title = `'${name}' 바로 입력`;
      btn.addEventListener('click', () => {
        const usageInput = document.getElementById('expense-usage');
        const amountInput = document.getElementById('expense-amount');
        if (usageInput) usageInput.value = name;
        if (amountInput) amountInput.focus();
      });
      quickChips.appendChild(btn);
    });
  }

  // 4) 항목 관리 패널 내 삭제(숨김) 칩
  const manageChips = document.getElementById('expense-usage-manage-chips');
  if (manageChips) {
    manageChips.innerHTML = '';
    if (suggestions.length === 0) {
      manageChips.innerHTML = '<span class="text-[11px] text-slate-500">표시할 항목이 없습니다. 위에서 새 항목을 추가해 주세요.</span>';
    } else {
      suggestions.forEach(name => {
        const chip = document.createElement('span');
        chip.className = 'inline-flex items-center gap-1 pl-2 pr-1 py-0.5 rounded-md bg-black/50 border border-emerald-500/35 text-[11px] text-emerald-100';

        const labelSpan = document.createElement('span');
        labelSpan.textContent = name;

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'w-4 h-4 rounded flex items-center justify-center text-slate-400 hover:text-rose-400 hover:bg-rose-500/15 transition-colors text-[11px] leading-none';
        delBtn.textContent = '✕';
        delBtn.title = `'${name}' 추천 목록에서 삭제`;
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          hideExpenseUsageName(name);
        });

        chip.appendChild(labelSpan);
        chip.appendChild(delBtn);
        manageChips.appendChild(chip);
      });
    }
  }

  // 5) 삭제(숨김)된 항목 복원 영역
  const hiddenSection = document.getElementById('expense-hidden-usage-section');
  const hiddenChips = document.getElementById('expense-hidden-usage-chips');
  if (hiddenSection && hiddenChips) {
    if (hiddenUsages.length > 0) {
      hiddenSection.classList.remove('hidden');
      hiddenChips.innerHTML = '';
      hiddenUsages.forEach(name => {
        const restoreBtn = document.createElement('button');
        restoreBtn.type = 'button';
        restoreBtn.className = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900/70 border border-slate-700 text-[11px] text-slate-400 hover:text-emerald-300 hover:border-emerald-500/40 transition-colors';
        restoreBtn.textContent = `${name} ↺`;
        restoreBtn.title = `'${name}' 다시 복원`;
        restoreBtn.addEventListener('click', () => {
          restoreExpenseUsageName(name);
        });
        hiddenChips.appendChild(restoreBtn);
      });
    } else {
      hiddenSection.classList.add('hidden');
      hiddenChips.innerHTML = '';
    }
  }
}

window.toggleExpenseUsageManager = function() {
  const panel = document.getElementById('expense-usage-manager');
  if (!panel) return;
  panel.classList.toggle('hidden');
  renderExpenseUsageUI();
};

window.addCustomExpenseUsage = async function() {
  const input = document.getElementById('new-expense-usage-input');
  if (!input) return;
  const cleanName = input.value.trim();
  if (!cleanName) return;

  if (!Array.isArray(state.customExpenseUsages)) state.customExpenseUsages = [];
  if (!Array.isArray(state.hiddenExpenseUsages)) state.hiddenExpenseUsages = [];

  // 숨김 목록에 있었다면 해제
  const hiddenIdx = state.hiddenExpenseUsages.indexOf(cleanName);
  if (hiddenIdx !== -1) {
    state.hiddenExpenseUsages.splice(hiddenIdx, 1);
    localStorage.setItem('expense_hidden_usages', JSON.stringify(state.hiddenExpenseUsages));
    if (typeof pushSetting === 'function') {
      try { await pushSetting('expense_hidden_usages', JSON.stringify(state.hiddenExpenseUsages)); } catch (e) {}
    }
  }

  // 기본 항목에도 없고 커스텀에도 없으면 추가
  const isDefault = typeof DEFAULT_EXPENSE_USAGES !== 'undefined' && DEFAULT_EXPENSE_USAGES.includes(cleanName);
  if (!isDefault && !state.customExpenseUsages.includes(cleanName)) {
    state.customExpenseUsages.push(cleanName);
    localStorage.setItem('expense_custom_usages', JSON.stringify(state.customExpenseUsages));
    if (typeof pushSetting === 'function') {
      try { await pushSetting('expense_custom_usages', JSON.stringify(state.customExpenseUsages)); } catch (e) {}
    }
  }

  input.value = '';
  saveState();
  renderExpenseUsageUI();
  if (typeof showToast === 'function') showToast(`'${cleanName}' 항목이 추가되었습니다.`, 'success');
};

window.hideExpenseUsageName = async function(name) {
  const cleanName = (name || '').trim();
  if (!cleanName) return;
  if (!Array.isArray(state.hiddenExpenseUsages)) state.hiddenExpenseUsages = [];
  if (!state.hiddenExpenseUsages.includes(cleanName)) {
    state.hiddenExpenseUsages.push(cleanName);
    localStorage.setItem('expense_hidden_usages', JSON.stringify(state.hiddenExpenseUsages));
    saveState();
    renderExpenseUsageUI();
    if (typeof pushSetting === 'function') {
      try { await pushSetting('expense_hidden_usages', JSON.stringify(state.hiddenExpenseUsages)); } catch (e) {}
    }
  }
};

window.restoreExpenseUsageName = async function(name) {
  const cleanName = (name || '').trim();
  if (!cleanName || !Array.isArray(state.hiddenExpenseUsages)) return;
  const idx = state.hiddenExpenseUsages.indexOf(cleanName);
  if (idx !== -1) {
    state.hiddenExpenseUsages.splice(idx, 1);
    localStorage.setItem('expense_hidden_usages', JSON.stringify(state.hiddenExpenseUsages));
    saveState();
    renderExpenseUsageUI();
    if (typeof pushSetting === 'function') {
      try { await pushSetting('expense_hidden_usages', JSON.stringify(state.hiddenExpenseUsages)); } catch (e) {}
    }
  }
};

window.toggleExpenseUsageFilter = function(usageName) {
  const clean = (usageName || '').trim();
  if (!clean) {
    expenseFilters.selectedUsages = [];
  } else if (expenseFilters.multiSelect) {
    const idx = expenseFilters.selectedUsages.indexOf(clean);
    if (idx !== -1) {
      expenseFilters.selectedUsages.splice(idx, 1);
    } else {
      expenseFilters.selectedUsages.push(clean);
    }
  } else {
    // 단일 선택 모드: 이미 선택된 항목을 다시 누르면 해제, 아니면 즉시 전환
    if (expenseFilters.selectedUsages.length === 1 && expenseFilters.selectedUsages[0] === clean) {
      expenseFilters.selectedUsages = [];
    } else {
      expenseFilters.selectedUsages = [clean];
    }
  }
  renderExpenses();
};

window.clearExpenseUsageSelection = function() {
  expenseFilters.selectedUsages = [];
  renderExpenses();
};

window.resetExpenseFilters = function() {
  expenseFilters.selectedUsages = [];
  expenseFilters.month = '';
  expenseFilters.startDate = '';
  expenseFilters.endDate = '';
  expenseFilters.search = '';

  const monthEl = document.getElementById('filter-expense-month');
  const startEl = document.getElementById('filter-expense-start');
  const endEl = document.getElementById('filter-expense-end');
  const searchEl = document.getElementById('filter-expense-search');
  if (monthEl) monthEl.value = '';
  if (startEl) startEl.value = '';
  if (endEl) endEl.value = '';
  if (searchEl) searchEl.value = '';

  renderExpenses();
};

function renderExpenses() {
  const expenseList = document.getElementById('expense-list');
  if (!expenseList) return;

  // 자주 쓰는 항목 칩 및 datalist 갱신
  renderExpenseUsageUI();

  const expenses = state.expenses || [];

  // 월별 조회 드롭다운 동적 채우기
  const monthSelect = document.getElementById('filter-expense-month');
  if (monthSelect) {
    const savedVal = expenseFilters.month || monthSelect.value || '';
    const months = new Set();
    expenses.forEach(e => {
      if (e.expenseDate && e.expenseDate.length >= 7) {
        months.add(e.expenseDate.substring(0, 7));
      }
    });
    const sortedMonths = Array.from(months).sort().reverse();
    monthSelect.innerHTML = '<option value="">전체 기간</option>';
    sortedMonths.forEach(m => {
      const opt = document.createElement('option');
      opt.value = m;
      opt.textContent = `${m.split('-')[0]}년 ${m.split('-')[1]}월`;
      monthSelect.appendChild(opt);
    });
    monthSelect.value = months.has(savedVal) ? savedVal : '';
    expenseFilters.month = monthSelect.value;
  }

  // 1단계 필터: 기간 + 키워드 검색 (항목별 집계 칩의 기준 데이터)
  const searchKw = (expenseFilters.search || '').trim().toLowerCase();
  const baseFiltered = expenses.filter(exp => {
    const dateStr = exp.expenseDate || '';
    if (expenseFilters.month) {
      if (!dateStr.startsWith(expenseFilters.month)) return false;
    } else {
      if (expenseFilters.startDate && dateStr < expenseFilters.startDate) return false;
      if (expenseFilters.endDate && dateStr > expenseFilters.endDate) return false;
    }
    if (searchKw) {
      const usageLow = (exp.usage || '').toLowerCase();
      const notesLow = (exp.notes || '').toLowerCase();
      if (!usageLow.includes(searchKw) && !notesLow.includes(searchKw)) return false;
    }
    return true;
  });

  const baseTotalAmount = baseFiltered.reduce((sum, e) => sum + Number(e.amount || 0), 0);

  // 항목(사용처)별 합계/건수 집계
  const usageStats = new Map();
  baseFiltered.forEach(exp => {
    const key = (exp.usage || '').trim() || '(미입력)';
    if (!usageStats.has(key)) {
      usageStats.set(key, { count: 0, amount: 0 });
    }
    const st = usageStats.get(key);
    st.count += 1;
    st.amount += Number(exp.amount || 0);
  });

  // 현재 기준 데이터에 없는 선택 항목은 자동 정리
  expenseFilters.selectedUsages = (expenseFilters.selectedUsages || []).filter(u => usageStats.has(u));

  // 항목별 지출 합계 칩 바 렌더링
  const categoryChipsEl = document.getElementById('expense-category-chips');
  if (categoryChipsEl) {
    categoryChipsEl.innerHTML = '';

    // '전체' 칩
    const isAllActive = expenseFilters.selectedUsages.length === 0;
    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = isAllActive
      ? 'px-2.5 py-1 rounded-md text-[11px] font-bold bg-zandiPrimary text-black border border-emerald-300 shadow-sm transition-all'
      : 'px-2.5 py-1 rounded-md text-[11px] font-medium bg-black/40 text-slate-300 border border-slate-700 hover:border-emerald-400/50 transition-all';
    allBtn.innerHTML = `전체 <span class="opacity-80 ml-0.5">(${baseFiltered.length}건)</span> <strong class="ml-1">${baseTotalAmount.toLocaleString()}원</strong>`;
    allBtn.addEventListener('click', () => clearExpenseUsageSelection());
    categoryChipsEl.appendChild(allBtn);

    // 금액 큰 순 -> 건수 많은 순 -> 가나다순 정렬
    const sortedUsages = Array.from(usageStats.entries()).sort((a, b) => {
      if (b[1].amount !== a[1].amount) return b[1].amount - a[1].amount;
      if (b[1].count !== a[1].count) return b[1].count - a[1].count;
      return a[0].localeCompare(b[0], 'ko');
    });

    sortedUsages.forEach(([usageName, st]) => {
      const isSelected = expenseFilters.selectedUsages.includes(usageName);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = isSelected
        ? 'px-2.5 py-1 rounded-md text-[11px] font-bold bg-emerald-400 text-black border border-emerald-200 shadow-sm transition-all'
        : 'px-2.5 py-1 rounded-md text-[11px] font-medium bg-black/40 text-slate-200 border border-zandiBorder/60 hover:border-emerald-400/60 hover:bg-emerald-950/30 transition-all';
      btn.innerHTML = `${escapeHtml(usageName)} <span class="${isSelected ? 'text-emerald-950' : 'text-slate-400'} ml-0.5">${st.count}건</span> <strong class="${isSelected ? 'text-black' : 'text-emerald-400'} ml-1">${st.amount.toLocaleString()}원</strong>`;
      btn.addEventListener('click', () => toggleExpenseUsageFilter(usageName));
      categoryChipsEl.appendChild(btn);
    });
  }

  // 2단계 필터: 선택된 항목(들) 적용
  const finalExpenses = expenseFilters.selectedUsages.length > 0
    ? baseFiltered.filter(exp => expenseFilters.selectedUsages.includes((exp.usage || '').trim() || '(미입력)'))
    : baseFiltered;

  // 날짜 내림차순 정렬
  const sortedExpenses = [...finalExpenses].sort((a, b) => {
    return new Date(b.expenseDate) - new Date(a.expenseDate);
  });

  const totalCount = sortedExpenses.length;
  const totalAmount = sortedExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const totalCountEl = document.getElementById('expense-total-count');
  const totalAmountEl = document.getElementById('expense-total-amount');
  const filterBadgeEl = document.getElementById('expense-filter-badge');
  const totalShareEl = document.getElementById('expense-total-share');
  const subtitleEl = document.getElementById('expense-table-subtitle');

  if (totalCountEl) totalCountEl.textContent = totalCount.toLocaleString();
  if (totalAmountEl) totalAmountEl.textContent = totalAmount.toLocaleString();

  // 조회 조건 뱃지 & 비중 계산
  const badgeParts = [];
  if (expenseFilters.selectedUsages.length > 0) {
    badgeParts.push(expenseFilters.selectedUsages.join(' + '));
  }
  if (expenseFilters.month) {
    badgeParts.push(`${expenseFilters.month.split('-')[0]}년 ${expenseFilters.month.split('-')[1]}월`);
  } else if (expenseFilters.startDate || expenseFilters.endDate) {
    badgeParts.push(`${expenseFilters.startDate || '처음'} ~ ${expenseFilters.endDate || '현재'}`);
  }
  if (searchKw) {
    badgeParts.push(`검색: "${expenseFilters.search.trim()}"`);
  }
  const badgeText = badgeParts.length > 0 ? badgeParts.join(' · ') : '전체 기간';
  if (filterBadgeEl) filterBadgeEl.textContent = badgeText;

  if (totalShareEl) {
    const sharePct = baseTotalAmount > 0 ? ((totalAmount / baseTotalAmount) * 100).toFixed(1) : '0.0';
    totalShareEl.textContent = expenseFilters.selectedUsages.length > 0
      ? `기간 내 전체(${baseTotalAmount.toLocaleString()}원) 중 ${sharePct}%`
      : `기간 내 전체 합계`;
  }
  if (subtitleEl) {
    subtitleEl.textContent = badgeParts.length > 0 ? `[${badgeText}] 기준 ${totalCount}건 · ${totalAmount.toLocaleString()}원` : `총 ${totalCount}건`;
  }

  expenseList.innerHTML = '';
  if (sortedExpenses.length === 0) {
    expenseList.innerHTML = '<tr><td colspan="5" class="p-6 text-center text-gray-500 text-xs">조건에 맞는 농자재 지출 내역이 없습니다.</td></tr>';
  } else {
    sortedExpenses.forEach(exp => {
      const usageClean = (exp.usage || '').trim() || '-';
      const tr = document.createElement('tr');
      tr.id = `expense-row-${exp.id}`;
      tr.className = 'border-b border-gray-800 hover:bg-emerald-950/20 text-xs';
      tr.innerHTML = `
        <td class="p-3 text-gray-300 whitespace-nowrap">${escapeHtml(exp.expenseDate || '-')}</td>
        <td class="p-3 pl-2">
          <button type="button" class="expense-usage-row-badge px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-200 border border-emerald-500/30 hover:bg-emerald-500/25 font-semibold transition-colors" title="클릭 시 '${escapeHtml(usageClean)}' 내역만 보기">
            ${escapeHtml(usageClean)}
          </button>
        </td>
        <td class="p-3 text-right text-emerald-400 font-bold whitespace-nowrap">${Number(exp.amount || 0).toLocaleString()}원</td>
        <td class="p-3 text-gray-400 max-w-[180px] truncate" title="${escapeHtml(exp.notes || '')}">${escapeHtml(exp.notes || '-')}</td>
        <td class="p-3 text-center no-print">
          <div class="flex items-center justify-center gap-1.5">
            <button onclick="openExpenseEditModal('${exp.id}')" class="text-emerald-400 hover:text-emerald-300 p-1" title="수정">
              <i data-lucide="edit-2" class="w-3.5 h-3.5"></i>
            </button>
            <button onclick="deleteExpense('${exp.id}')" class="text-rose-400 hover:text-rose-300 p-1" title="삭제">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </td>
      `;
      const badgeBtn = tr.querySelector('.expense-usage-row-badge');
      if (badgeBtn && usageClean !== '-') {
        badgeBtn.addEventListener('click', () => toggleExpenseUsageFilter(usageClean));
      }
      expenseList.appendChild(tr);
    });
  }

  if (window.lucide) window.lucide.createIcons();
}

// Expense Actions
async function addExpense(usage, amount, notes, date) {
  const id = 'exp-' + Date.now();
  const newExpense = {
    id,
    expenseDate: date,
    usage,
    amount: Number(amount) || 0,
    notes
  };
  state.expenses.push(newExpense);
  saveState();
  renderAll();

  try {
    await pushExpense(newExpense);
    if (supabaseClient) {
      showToast('지출 내역이 저장되었습니다.', 'success');
    }
  } catch (e) {
    console.error('[addExpense] Supabase 저장 실패, 로컬 데이터는 유지됩니다:', e);
    showToast('서버 저장 실패: 데이터베이스 권한 또는 컬럼 오류 (로컬에 임시 보존됨)', 'warning');
  }
}

window.deleteExpense = async function(id) {
  if (confirm('이 지출 내역을 삭제하시겠습니까?')) {
    state.expenses = state.expenses.filter(e => e.id !== id);
    saveState();
    renderAll();

    try {
      await removeExpenseSupabase(id);
      showToast('지출 내역이 성공적으로 삭제되었습니다.');
    } catch (e) {
      console.warn('[deleteExpense] Supabase 지출 삭제 실패, 로컬 데이터만 삭제됩니다:', e);
      showToast('서버 저장 실패 (로컬 데이터만 삭제됨)', 'info');
    }
  }
};

window.openExpenseEditModal = function(id) {
  const exp = state.expenses.find(e => e.id === id);
  if (!exp) return;

  document.getElementById('edit-expense-id').value = exp.id;
  document.getElementById('edit-expense-date').value = exp.expenseDate || '';
  document.getElementById('edit-expense-usage').value = exp.usage || '';
  document.getElementById('edit-expense-amount').value = exp.amount ? Number(exp.amount).toLocaleString('ko-KR') : '';
  document.getElementById('edit-expense-notes').value = exp.notes || '';

  document.getElementById('expense-edit-modal').classList.remove('hidden');
};

window.addExpense = addExpense;
window.renderExpenses = renderExpenses;

// 4.7. 월별 인건비 지급 내역 집계
function renderMonthlyLaborReport() {
  const monthSelect = document.getElementById('filter-monthly-labor-month');
  const laborList = document.getElementById('monthly-labor-list');
  if (!monthSelect || !laborList) return;

  const currentMonth = new Date().toISOString().slice(0, 7); // "YYYY-MM"
  const monthsSet = new Set([currentMonth]);
  (state.attendance || []).forEach(att => {
    if (att.workDate) {
      monthsSet.add(att.workDate.slice(0, 7));
    }
  });

  const sortedMonths = Array.from(monthsSet).sort().reverse();
  const prevVal = monthSelect.value;
  
  const currentOptions = Array.from(monthSelect.options).map(o => o.value);
  const isDifferent = currentOptions.length !== sortedMonths.length || currentOptions.some((v, i) => v !== sortedMonths[i]);
  
  if (isDifferent) {
    monthSelect.innerHTML = '';
    sortedMonths.forEach(m => {
      const opt = document.createElement('option');
      opt.value = m;
      const [year, month] = m.split('-');
      opt.textContent = `${year}년 ${month}월`;
      monthSelect.appendChild(opt);
    });
    if (prevVal && sortedMonths.includes(prevVal)) {
      monthSelect.value = prevVal;
    } else {
      monthSelect.value = sortedMonths[0] || currentMonth;
    }
  }

  const selectedMonth = monthSelect.value; // YYYY-MM

  const monthlyAtts = (state.attendance || []).filter(att => att.workDate && att.workDate.startsWith(selectedMonth));

  const workerAgg = {};
  monthlyAtts.forEach(att => {
    if (!workerAgg[att.workerId]) {
      const worker = state.workers.find(w => w.id === att.workerId) || { name: '알수없음' };
      workerAgg[att.workerId] = {
        name: worker.name,
        fullDays: 0,
        halfDays: 0,
        totalDays: 0,
        totalWage: 0,
        paidAmount: 0,
        unpaidAmount: 0
      };
    }
    const agg = workerAgg[att.workerId];
    const workTypeVal = Number(att.workType);
    if (workTypeVal === 1.0) {
      agg.fullDays += 1;
    } else if (workTypeVal === 0.5) {
      agg.halfDays += 1;
    }
    const amount = workTypeVal === 0 ? Number(att.dailyWage) : workTypeVal * Number(att.dailyWage);
    agg.totalDays += workTypeVal;
    agg.totalWage += amount;
    if (att.isPaid) {
      agg.paidAmount += amount;
    } else {
      agg.unpaidAmount += amount;
    }
  });

  laborList.innerHTML = '';
  let grandFull = 0;
  let grandHalf = 0;
  let grandDays = 0;
  let grandWage = 0;
  let grandPaid = 0;
  let grandUnpaid = 0;

  const aggList = Object.values(workerAgg).sort((a, b) => b.totalWage - a.totalWage);

  if (aggList.length === 0) {
    laborList.innerHTML = '<tr><td colspan="7" class="p-6 text-center text-gray-500 text-xs">선택한 월에 해당하는 인건비 지급 내역이 없습니다.</td></tr>';
  } else {
    aggList.forEach(agg => {
      grandFull += agg.fullDays;
      grandHalf += agg.halfDays;
      grandDays += agg.totalDays;
      grandWage += agg.totalWage;
      grandPaid += agg.paidAmount;
      grandUnpaid += agg.unpaidAmount;

      const tr = document.createElement('tr');
      tr.className = 'border-b border-gray-800 hover:bg-emerald-950/10 text-xs';
      tr.innerHTML = `
        <td class="p-3 pl-2 text-white font-medium">${agg.name}</td>
        <td class="p-3 text-center text-emerald-400 font-medium">${agg.fullDays}회</td>
        <td class="p-3 text-center text-amber-400 font-medium">${agg.halfDays}회</td>
        <td class="p-3 text-center text-gray-300 font-semibold">${agg.totalDays.toFixed(1)}일</td>
        <td class="p-3 text-right text-emerald-400 font-bold">${agg.totalWage.toLocaleString()}원</td>
        <td class="p-3 text-right text-emerald-500">${agg.paidAmount.toLocaleString()}원</td>
        <td class="p-3 text-right text-rose-400">${agg.unpaidAmount.toLocaleString()}원</td>
      `;
      laborList.appendChild(tr);
    });
  }

  const totalFullEl = document.getElementById('monthly-labor-total-full');
  const totalHalfEl = document.getElementById('monthly-labor-total-half');
  const totalDaysEl = document.getElementById('monthly-labor-total-days');
  const totalWageEl = document.getElementById('monthly-labor-total-wage');
  const totalPaidEl = document.getElementById('monthly-labor-total-paid');
  const totalUnpaidEl = document.getElementById('monthly-labor-total-unpaid');

  if (totalFullEl) totalFullEl.textContent = `${grandFull}회`;
  if (totalHalfEl) totalHalfEl.textContent = `${grandHalf}회`;
  if (totalDaysEl) totalDaysEl.textContent = `${grandDays.toFixed(1)}일`;
  if (totalWageEl) totalWageEl.textContent = `${grandWage.toLocaleString()}원`;
  if (totalPaidEl) totalPaidEl.textContent = `${grandPaid.toLocaleString()}원`;
  if (totalUnpaidEl) totalUnpaidEl.textContent = `${grandUnpaid.toLocaleString()}원`;
}

window.renderMonthlyLaborReport = renderMonthlyLaborReport;

window.openMonthlyLaborModal = function() {
  const modal = document.getElementById('monthly-labor-modal');
  if (modal) {
    modal.classList.remove('hidden');
    renderMonthlyLaborReport();
  }
};

window.closeMonthlyLaborModal = function() {
  const modal = document.getElementById('monthly-labor-modal');
  if (modal) modal.classList.add('hidden');
};

window.openSaleNoteModal = function(notes) {
  const modal = document.getElementById('sale-note-modal');
  const content = document.getElementById('sale-note-modal-content');
  if (modal && content) {
    content.textContent = notes;
    modal.classList.remove('hidden');
  }
};

window.closeSaleNoteModal = function() {
  const modal = document.getElementById('sale-note-modal');
  if (modal) modal.classList.add('hidden');
};

let currentUnpaidWorkerId = null;

window.openWorkerUnpaidModal = function(workerId) {
  currentUnpaidWorkerId = workerId;
  const modal = document.getElementById('worker-unpaid-modal');
  if (!modal) return;

  const worker = state.workers.find(w => w.id === workerId);
  if (!worker) return;

  const titleEl = document.getElementById('unpaid-modal-title');
  if (titleEl) titleEl.textContent = `'${worker.name}' 미지급 인건비 상세`;

  const unpaidAtts = (state.attendance || [])
    .filter(a => a.workerId === workerId && !a.isPaid)
    .sort((a, b) => new Date(b.workDate) - new Date(a.workDate));

  let fullCount = 0;
  let halfCount = 0;
  let otherCount = 0;
  let totalAmount = 0;

  unpaidAtts.forEach(a => {
    const wType = Number(a.workType);
    if (wType === 1.0) fullCount++;
    else if (wType === 0.5) halfCount++;
    else otherCount++;

    const amt = (wType === 0 ? Number(a.dailyWage) : wType * Number(a.dailyWage));
    totalAmount += amt;
  });

  const countEl = document.getElementById('unpaid-modal-count');
  const typesEl = document.getElementById('unpaid-modal-types');
  const amountEl = document.getElementById('unpaid-modal-amount');

  if (countEl) countEl.textContent = `${unpaidAtts.length}건`;
  if (typesEl) {
    let typeTxt = `하루 ${fullCount}회 / 반나절 ${halfCount}회`;
    if (otherCount > 0) typeTxt += ` (기타 ${otherCount}회)`;
    typesEl.textContent = typeTxt;
  }
  if (amountEl) amountEl.textContent = `${totalAmount.toLocaleString()}원`;

  const listEl = document.getElementById('worker-unpaid-list');
  if (listEl) {
    listEl.innerHTML = '';
    if (unpaidAtts.length === 0) {
      listEl.innerHTML = '<tr><td colspan="4" class="p-6 text-center text-gray-500 text-xs">미지급된 출근 내역이 없습니다.</td></tr>';
    } else {
      unpaidAtts.forEach(att => {
        const wType = Number(att.workType);
        const typeBadge = wType === 1.0 
          ? '<span class="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">하루(1.0)</span>'
          : (wType === 0.5 
            ? '<span class="px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">반나절(0.5)</span>'
            : `<span class="px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">기타${att.notes ? ` (${att.notes})` : ''}</span>`);
        
        const amt = (wType === 0 ? Number(att.dailyWage) : wType * Number(att.dailyWage));

        const tr = document.createElement('tr');
        tr.className = 'border-b border-gray-800 hover:bg-emerald-950/20';
        tr.innerHTML = `
          <td class="p-2.5 pl-2">
            <label class="custom-checkbox">
              <input type="checkbox" class="unpaid-modal-item-check" value="${att.id}" onchange="updateUnpaidModalCheckedSummary()">
              <span class="checkmark"></span>
            </label>
          </td>
          <td class="p-2.5 text-white font-medium flex items-center gap-1.5">
            <i data-lucide="calendar" class="w-3.5 h-3.5 text-emerald-400"></i>
            <span>${att.workDate}</span>
          </td>
          <td class="p-2.5 text-center">${typeBadge}</td>
          <td class="p-2.5 text-right pr-2 font-bold text-rose-400">${amt.toLocaleString()}원</td>
        `;
        listEl.appendChild(tr);
      });
    }
  }

  const selectAllCb = document.getElementById('unpaid-modal-select-all');
  if (selectAllCb) selectAllCb.checked = false;
  updateUnpaidModalCheckedSummary();

  const payAllBtn = document.getElementById('btn-pay-all-unpaid-worker');
  if (payAllBtn) {
    payAllBtn.onclick = () => payAllUnpaidForWorker(workerId);
  }

  modal.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();
};

window.closeWorkerUnpaidModal = function() {
  const modal = document.getElementById('worker-unpaid-modal');
  if (modal) modal.classList.add('hidden');
  currentUnpaidWorkerId = null;
};

window.toggleAllUnpaidModalSelects = function(master) {
  const checkboxes = document.querySelectorAll('.unpaid-modal-item-check');
  checkboxes.forEach(cb => {
    cb.checked = master.checked;
  });
  updateUnpaidModalCheckedSummary();
};

window.updateUnpaidModalCheckedSummary = function() {
  const checkedBoxes = document.querySelectorAll('.unpaid-modal-item-check:checked');
  const count = checkedBoxes.length;
  let totalAmount = 0;

  checkedBoxes.forEach(cb => {
    const att = state.attendance.find(a => a.id === cb.value);
    if (att) {
      const wType = Number(att.workType);
      const amt = (wType === 0 ? Number(att.dailyWage) : wType * Number(att.dailyWage));
      totalAmount += amt;
    }
  });

  const summaryEl = document.getElementById('unpaid-modal-checked-summary');
  if (summaryEl) {
    summaryEl.textContent = `${count}건 (${totalAmount.toLocaleString()}원)`;
  }
};

window.payCheckedUnpaidWorker = async function() {
  if (!currentUnpaidWorkerId) return;
  const checkedBoxes = document.querySelectorAll('.unpaid-modal-item-check:checked');
  if (checkedBoxes.length === 0) {
    showToast('정산 완료 처리할 출근 내역을 먼저 체크해주세요.', 'info');
    return;
  }

  const selectedIds = Array.from(checkedBoxes).map(cb => cb.value);
  const targetEntries = state.attendance.filter(att => selectedIds.includes(att.id) && !att.isPaid);

  if (targetEntries.length === 0) {
    showToast('선택한 내역 중 미지급 상태인 항목이 없습니다.', 'info');
    return;
  }

  const worker = state.workers.find(w => w.id === currentUnpaidWorkerId);
  const workerName = worker ? worker.name : '인부';

  if (!confirm(`'${workerName}' 인부의 선택한 출근 내역 ${targetEntries.length}건을 지급 완료 처리하시겠습니까?`)) {
    return;
  }

  const todayStr = new Date().toISOString().split('T')[0];
  for (const att of targetEntries) {
    att.isPaid = true;
    att.paidDate = todayStr;
    pushAttendance(att);
  }

  saveState();
  showToast(`선택한 ${targetEntries.length}건의 출근 내역이 정산 완료 처리되었습니다.`, 'success');
  renderAll();

  // 남아있는 미지급 내역이 있는지 확인
  const remaining = state.attendance.filter(a => a.workerId === currentUnpaidWorkerId && !a.isPaid);
  if (remaining.length > 0) {
    openWorkerUnpaidModal(currentUnpaidWorkerId);
  } else {
    closeWorkerUnpaidModal();
  }
};

window.payAllUnpaidForWorker = async function(workerId) {
  const worker = state.workers.find(w => w.id === workerId);
  const workerName = worker ? worker.name : '인부';
  const unpaidAtts = (state.attendance || []).filter(a => a.workerId === workerId && !a.isPaid);

  if (unpaidAtts.length === 0) {
    showToast('지급 처리할 미지급 내역이 없습니다.', 'info');
    return;
  }

  if (!confirm(`'${workerName}' 인부의 전체 미지급 내역 ${unpaidAtts.length}건을 모두 일괄 정산완료 처리하시겠습니까?`)) {
    return;
  }

  const todayStr = new Date().toISOString().split('T')[0];
  for (const att of unpaidAtts) {
    att.isPaid = true;
    att.paidDate = todayStr;
    pushAttendance(att);
  }

  saveState();
  showToast(`'${workerName}' 인부의 미지급 내역 ${unpaidAtts.length}건이 모두 일괄 정산되었습니다.`, 'success');
  renderAll();
  closeWorkerUnpaidModal();
};

function renderAll() {
  renderDashboard();
  renderCustomers();
  renderSales();
  renderAttendance();
  renderRent();
  renderExpenses();
  renderMonthlyLaborReport();
  renderActivityFeed(); // 🔔 최근 변경 사항 알림 피드 동기화 추가
  renderAccounting();
}

// 토스트 알림 유틸리티 함수
function showToast(message, type = 'info') {
  const existing = document.getElementById('zandi-toast');
  if (existing) existing.remove();
  
  const toast = document.createElement('div');
  toast.id = 'zandi-toast';
  const bgColor = type === 'error' ? '#dc2626' : type === 'success' ? '#059669' : '#374151';
  toast.style.cssText = `
    position: fixed;
    bottom: 24px;
    right: 24px;
    z-index: 9999;
    padding: 12px 18px;
    border-radius: 12px;
    color: white;
    font-size: 13px;
    font-weight: 500;
    background: ${bgColor};
    box-shadow: 0 8px 32px rgba(0,0,0,0.4);
    border: 1px solid rgba(255,255,255,0.1);
    opacity: 0;
    transform: translateY(8px);
    transition: all 0.3s ease;
    max-width: 320px;
    word-break: break-word;
  `;
  toast.textContent = message;
  document.body.appendChild(toast);
  
  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
  });
  
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// 5. Actions & Mutation Event Listeners

// 5.1. Customer Actions
function addCustomer(name, phone, prices, initialDebt) {
  const id = 'cust-' + Date.now();
  const maxOrder = state.customers.reduce((max, c) => Math.max(max, c.sortOrder || 0), 0);
  const newCust = { id, name, phone, prices, initialDebt: Number(initialDebt) || 0, sortOrder: maxOrder + 1 };
  state.customers.push(newCust);
  saveState();
  pushCustomers(newCust);
  renderAll();
}

window.deleteCustomer = function(id) {
  if (confirm('이 거래처를 삭제하시겠습니까? 거래처의 기존 판매 내역은 유지됩니다.')) {
    state.customers = state.customers.filter(c => c.id !== id);
    saveState();
    removeCustomerSupabase(id);
    renderAll();
  }
};

// 5.2. Sales Actions
window.deleteSale = function(id) {
  if (confirm('이 판매 기록을 삭제하시겠습니까?')) {
    state.sales = state.sales.filter(s => s.id !== id);
    saveState();
    removeSaleSupabase(id);
    renderAll();
  }
};

// 5.3. Worker / Labor Actions
function addWorker(name, baseDailyWage, halfDailyWage) {
  const id = 'worker-' + Date.now();
  const newWorker = { 
    id, 
    name, 
    baseDailyWage: Number(String(baseDailyWage).replace(/,/g, '')) || 0,
    halfDailyWage: Number(String(halfDailyWage).replace(/,/g, '')) || 0 
  };
  state.workers.push(newWorker);
  saveState();
  pushWorker(newWorker);
  renderAll();
}

window.deleteWorker = function(id) {
  if (confirm('이 인부를 목록에서 삭제하시겠습니까? 출근 내역은 유지됩니다.')) {
    state.workers = state.workers.filter(w => w.id !== id);
    saveState();
    removeWorkerSupabase(id);
    renderAll();
  }
};

window.toggleAttendancePayment = function(id) {
  const att = state.attendance.find(a => a.id === id);
  if (att) {
    att.isPaid = !att.isPaid;
    if (att.isPaid) {
      att.paidDate = new Date().toISOString().split('T')[0];
    } else {
      delete att.paidDate;
    }
    saveState();
    pushAttendance(att);
    renderAll();
  }
};

window.deleteAttendance = function(id) {
  if (confirm('이 출근 기록을 삭제하시겠습니까?')) {
    state.attendance = state.attendance.filter(a => a.id !== id);
    saveState();
    removeAttendanceSupabase(id);
    renderAll();
  }
};

// Detailed Payment Modal Actions
window.openPaymentModal = function(saleId) {
  currentActiveSaleId = saleId;
  const sale = state.sales.find(s => s.id === saleId);
  if (!sale) return;
  
  const customer = state.customers.find(c => c.id === sale.customerId) || { name: '삭제된 거래처' };
  const totalAmount = sale.quantity * sale.price;
  const collectedAmount = (sale.payments || []).reduce((sum, p) => sum + p.amount, 0);
  const uncollectedAmount = totalAmount - collectedAmount;
  
  const displayCustName = typeof getSaleDisplayCustomerName === 'function'
    ? getSaleDisplayCustomerName(sale, customer)
    : customer.name;
  document.getElementById('modal-cust-name').textContent = displayCustName;
  document.getElementById('modal-sale-date').textContent = sale.saleDate;
  document.getElementById('modal-product-type').textContent = PRODUCT_TYPE_LABELS[sale.productType] || '평당';
  document.getElementById('modal-total-amount').textContent = totalAmount.toLocaleString() + '원';
  document.getElementById('modal-uncollected-amount').textContent = uncollectedAmount.toLocaleString() + '원';
  
  // Prefill new payment inputs
  document.getElementById('modal-pay-date').value = new Date().toISOString().split('T')[0];
  document.getElementById('modal-pay-amount').value = uncollectedAmount;
  
  renderModalPaymentHistory(sale);
  
  document.getElementById('payment-modal').classList.remove('hidden');
};

function renderModalPaymentHistory(sale) {
  const container = document.getElementById('modal-payment-history');
  container.innerHTML = '';
  
  if (!sale.payments || sale.payments.length === 0) {
    container.innerHTML = '<p class="text-xs text-gray-500 py-2">등록된 수금 기록이 없습니다.</p>';
    return;
  }
  
  sale.payments.forEach(payment => {
    const div = document.createElement('div');
    div.className = 'flex justify-between items-center text-xs bg-black/25 p-2 rounded border border-zandiBorder/25';
    div.innerHTML = `
      <span class="text-gray-400 font-medium">${payment.date} 입금</span>
      <span class="text-emerald-400 font-semibold">${payment.amount.toLocaleString()}원</span>
      <button type="button" onclick="deletePaymentRecord('${sale.id}', '${payment.id}')" class="text-rose-400 hover:text-rose-300 text-[11px] font-medium transition-colors">
        삭제
      </button>
    `;
    container.appendChild(div);
  });
}

window.deletePaymentRecord = function(saleId, paymentId) {
  const sale = state.sales.find(s => s.id === saleId);
  if (!sale) return;
  
  sale.payments = sale.payments.filter(p => p.id !== paymentId);
  
  // Re-calculate status
  const totalAmount = sale.quantity * sale.price;
  const collectedAmount = sale.payments.reduce((sum, p) => sum + p.amount, 0);
  sale.isCollected = (totalAmount - collectedAmount) <= 0;
  
  saveState();
  pushSale(sale);
  renderAll();
  
  openPaymentModal(saleId);
};

// Dynamic Sale Item Row Creation
function addSaleItemRow() {
  const container = document.getElementById('sale-items-container');
  const rowId = 'row-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  
  const row = document.createElement('div');
  row.className = 'sale-item-row flex items-center gap-2 bg-black/20 p-2 rounded-lg border border-zandiBorder/40 animate-fade-in';
  row.id = rowId;
  
  row.innerHTML = `
    <select class="item-product-type bg-black/40 border border-zandiBorder text-white text-xs rounded p-1.5 w-1/3">
      <option value="pyeong">평당</option>
      <option value="1818">1818</option>
      <option value="1818t">1818 톤</option>
      <option value="3030">3030</option>
      <option value="3030t">3030 톤</option>
      <option value="4060">4060</option>
      <option value="extra">여유분 (기타)</option>
    </select>
    <input type="number" step="any" placeholder="수량" class="item-qty bg-black/40 border border-zandiBorder text-white text-xs rounded p-1.5 w-1/4" required>
    <input type="number" placeholder="단가" class="item-price bg-black/40 border border-zandiBorder text-white text-xs rounded p-1.5 w-1/4" required>
    <div class="text-right text-[11px] text-emerald-400 font-bold min-w-[60px] item-row-total">0원</div>
    <button type="button" class="remove-item-row-btn text-rose-400 hover:text-rose-300 p-1">
      <i data-lucide="x-circle" class="w-4 h-4"></i>
    </button>
  `;
  container.appendChild(row);
  if (window.lucide) window.lucide.createIcons();

  const typeSelect = row.querySelector('.item-product-type');
  const qtyInput = row.querySelector('.item-qty');
  const priceInput = row.querySelector('.item-price');
  const removeBtn = row.querySelector('.remove-item-row-btn');

  // 금액 포매터 장착
  attachAmountFormat(priceInput);

  typeSelect.addEventListener('change', () => {
    const custId = document.getElementById('sale-customer').value;
    const customer = state.customers.find(c => c.id === custId);
    if (customer && customer.prices) {
      priceInput.value = formatAmountInput(String(customer.prices[typeSelect.value] || 0));
    } else {
      priceInput.value = '0';
    }
    calculateTotals();
  });

  qtyInput.addEventListener('input', calculateTotals);
  priceInput.addEventListener('input', calculateTotals);
  removeBtn.addEventListener('click', () => {
    row.remove();
    calculateTotals();
  });

  // Prefill price if customer is already selected
  const custId = document.getElementById('sale-customer').value;
  const customer = state.customers.find(c => c.id === custId);
  if (customer && customer.prices) {
    priceInput.value = formatAmountInput(String(customer.prices[typeSelect.value] || 0));
  }
  
  calculateTotals();
}

function calculateTotals() {
  const rows = document.querySelectorAll('.sale-item-row');
  let grandTotal = 0;
  
  rows.forEach(row => {
    const qty = Number(row.querySelector('.item-qty').value) || 0;
    const price = Number(row.querySelector('.item-price').value) || 0;
    const rowTotal = qty * price;
    row.querySelector('.item-row-total').textContent = rowTotal.toLocaleString() + '원';
    grandTotal += rowTotal;
  });
  
  document.getElementById('sale-items-total').textContent = grandTotal.toLocaleString() + '원';
  
  // 수금액(받은 돈) 인풋 자동 기입 제거 (기본 미수금 0원 설정을 위함)
}

function initRentYears() {
  const currentYear = new Date().getFullYear();
  const yearPrev = currentYear - 1;
  const yearCurr = currentYear;
  const yearNext = currentYear + 1;

  // 1) 테이블 헤더 변경
  const thPrev = document.getElementById('rent-header-year-prev');
  const thCurr = document.getElementById('rent-header-year-curr');
  const thNext = document.getElementById('rent-header-year-next');
  if (thPrev) thPrev.textContent = `${yearPrev}년`;
  if (thCurr) thCurr.textContent = `${yearCurr}년`;
  if (thNext) thNext.textContent = `${yearNext}년`;
}

// Customer Edit Modal Actions
window.openCustomerEditModal = function(id) {
  const customer = state.customers.find(c => c.id === id);
  if (!customer) return;

  document.getElementById('edit-cust-id').value = customer.id;
  document.getElementById('edit-cust-name').value = customer.name;
  document.getElementById('edit-cust-phone').value = customer.phone || '';
  document.getElementById('edit-cust-initial-debt').value = formatAmountInput(String(customer.initialDebt || 0));

  const prices = customer.prices || {};
  document.getElementById('edit-cust-price-1818').value = formatAmountInput(String(prices['1818'] || 0));
  document.getElementById('edit-cust-price-1818t').value = formatAmountInput(String(prices['1818t'] || 0));
  document.getElementById('edit-cust-price-3030').value = formatAmountInput(String(prices['3030'] || 0));
  document.getElementById('edit-cust-price-3030t').value = formatAmountInput(String(prices['3030t'] || 0));
  document.getElementById('edit-cust-price-4060').value = formatAmountInput(String(prices['4060'] || 0));
  document.getElementById('edit-cust-price-pyeong').value = formatAmountInput(String(prices['pyeong'] || 0));
  document.getElementById('edit-cust-price-extra').value = formatAmountInput(String(prices['extra'] || 0));

  document.getElementById('customer-edit-modal').classList.remove('hidden');
};

// Worker Edit Modal Actions
window.openWorkerEditModal = function(id) {
  const worker = state.workers.find(w => w.id === id);
  if (!worker) return;

  document.getElementById('edit-worker-id').value = worker.id;
  document.getElementById('edit-worker-name').value = worker.name;
  document.getElementById('edit-worker-wage').value = formatAmountInput(String(worker.baseDailyWage || 0));
  document.getElementById('edit-worker-half-wage').value = formatAmountInput(String(worker.halfDailyWage || Math.round((worker.baseDailyWage || 0) * 0.5)));

  document.getElementById('worker-edit-modal').classList.remove('hidden');
};

// Attendance Edit Modal Actions
window.openAttendanceEditModal = function(id) {
  const att = state.attendance.find(a => a.id === id);
  if (!att) return;

  const editAttWorkerSelect = document.getElementById('edit-att-worker');
  editAttWorkerSelect.innerHTML = '';
  state.workers.forEach(w => {
    const opt = document.createElement('option');
    opt.value = w.id;
    opt.textContent = w.name;
    editAttWorkerSelect.appendChild(opt);
  });

  document.getElementById('edit-att-id').value = att.id;
  document.getElementById('edit-att-date').value = att.workDate;
  editAttWorkerSelect.value = att.workerId;
  
  const typeSelect = document.getElementById('edit-att-type');
  typeSelect.value = String(att.workType);
  
  // Calculate standard displayed wage amount (entered wage)
  const payment = Number(att.workType) === 0 ? att.dailyWage : att.workType * att.dailyWage;
  document.getElementById('edit-att-wage').value = formatAmountInput(String(payment || 0));
  
  document.getElementById('edit-att-notes').value = att.notes || '';
  document.getElementById('edit-att-paid').checked = !!att.isPaid;

  // If worker is temp worker, disable type select and fix to 0.0 (기타)
  const isTemp = att.workerId === 'worker-temp-male' || att.workerId === 'worker-temp-female';
  typeSelect.disabled = isTemp;

  document.getElementById('attendance-edit-modal').classList.remove('hidden');
};


// Sale Edit Modal Actions
window.updateEditSaleSubCustomerUI = function(customerId) {
  const wrapper = document.getElementById('edit-sale-sub-customer-wrapper');
  const subInput = document.getElementById('edit-sale-sub-customer');
  const copyBtn = document.getElementById('btn-copy-note-to-sub-customer');
  const notesInput = document.getElementById('edit-sale-notes');
  if (!wrapper || !subInput) return;

  const isEtc = typeof isEtcCustomer === 'function' && isEtcCustomer(customerId);
  if (isEtc) {
    wrapper.classList.remove('hidden');
    if (copyBtn && notesInput) {
      if (!subInput.value.trim() && notesInput.value.trim()) {
        copyBtn.classList.remove('hidden');
      } else {
        copyBtn.classList.add('hidden');
      }
    }
  } else {
    wrapper.classList.add('hidden');
    subInput.value = '';
    if (copyBtn) copyBtn.classList.add('hidden');
  }
};

window.copyEditNoteToSubCustomer = function() {
  const subInput = document.getElementById('edit-sale-sub-customer');
  const notesInput = document.getElementById('edit-sale-notes');
  const copyBtn = document.getElementById('btn-copy-note-to-sub-customer');
  if (!subInput || !notesInput) return;
  const noteVal = notesInput.value.trim();
  if (noteVal) {
    subInput.value = noteVal;
    notesInput.value = '';
    if (copyBtn) copyBtn.classList.add('hidden');
    subInput.focus();
  }
};

window.openSaleEditModal = function(id) {
  const sale = state.sales.find(s => s.id === id);
  if (!sale) return;

  renderEtcSubCustomerDatalist();

  const editSaleCustomerSelect = document.getElementById('edit-sale-customer');
  editSaleCustomerSelect.innerHTML = '';
  const sortedForEdit = [...state.customers].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  sortedForEdit.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = c.name;
    editSaleCustomerSelect.appendChild(opt);
  });

  document.getElementById('edit-sale-id').value = sale.id;
  editSaleCustomerSelect.value = sale.customerId;
  document.getElementById('edit-sale-date').value = sale.saleDate;
  document.getElementById('edit-sale-type').value = sale.productType;
  document.getElementById('edit-sale-qty').value = sale.quantity;
  document.getElementById('edit-sale-price').value = formatAmountInput(String(sale.price || 0));
  document.getElementById('edit-sale-notes').value = sale.notes || '';

  const editSubInput = document.getElementById('edit-sale-sub-customer');
  if (editSubInput) {
    editSubInput.value = sale.subCustomerName || '';
  }
  updateEditSaleSubCustomerUI(sale.customerId);

  document.getElementById('sale-edit-modal').classList.remove('hidden');
};

// 4.5.1. 가로 인쇄 기능 구현
window.printRentLandscape = function() {
  const currentVillage = rentFilters.village || '1';
  const villageName = rentVillageNames[currentVillage];
  
  // 1) 인쇄 타이틀 동적으로 세팅
  const printTitle = document.getElementById('print-document-title');
  if (printTitle) {
    printTitle.textContent = `${villageName} 토지 임대료 관리 장부`;
  }
  
  const printDate = document.getElementById('print-date-info');
  if (printDate) {
    const today = new Date();
    printDate.textContent = `출력 일시: ${today.getFullYear()}년 ${today.getMonth() + 1}월 ${today.getDate()}일`;
  }

  // 1.5) 인쇄 대상 행 수 및 선택한 글씨 크기에 따른 CSS 변수 적용
  const visibleRows = document.querySelectorAll('#rent-list tr:not(.print-exclude)');
  const rowCount = visibleRows.length;
  const tableEl = document.getElementById('rent-main-table');
  const sizeSelect = document.getElementById('rent-print-font-size');
  const selectedSize = sizeSelect ? sizeSelect.value : (localStorage.getItem('zandi_rent_print_font_size') || 'normal');

  // 글씨 크기별 세부 폰트 및 패딩 프리셋
  const fontPresets = {
    compact: {
      fontSize: '7.5pt',
      cellPadding: '1px 2px',
      headerPadding: '2px 2px',
      boxHeight: '12px',
      boxFontSize: '6.5pt',
      baseScale: 1.0,
      scale20: 0.88,
      scale24: 0.82
    },
    normal: {
      fontSize: '8.8pt',
      cellPadding: '1.8px 3px',
      headerPadding: '3px 3px',
      boxHeight: '14px',
      boxFontSize: '7.5pt',
      baseScale: 1.0,
      scale20: 0.92,
      scale24: 0.85
    },
    large: {
      fontSize: '10.2pt',
      cellPadding: '2.5px 3.5px',
      headerPadding: '4px 3.5px',
      boxHeight: '16px',
      boxFontSize: '8.5pt',
      baseScale: 1.0,
      scale20: 0.94,
      scale24: 0.88
    },
    xlarge: {
      fontSize: '11.5pt',
      cellPadding: '3px 4px',
      headerPadding: '5px 4px',
      boxHeight: '18px',
      boxFontSize: '9.5pt',
      baseScale: 1.0,
      scale20: 0.96,
      scale24: 0.90
    }
  };

  const preset = fontPresets[selectedSize] || fontPresets.normal;

  // 행 수에 따라 너무 넘치지 않도록 미세 조정 배율 계산
  let scaleRatio = preset.baseScale;
  if (rowCount > 24) {
    scaleRatio = preset.scale24;
  } else if (rowCount > 20) {
    scaleRatio = preset.scale20;
  }

  if (tableEl) {
    tableEl.style.setProperty('--print-scale', String(scaleRatio));
    tableEl.style.setProperty('--print-font-size', preset.fontSize);
    tableEl.style.setProperty('--print-cell-padding', preset.cellPadding);
    tableEl.style.setProperty('--print-header-padding', preset.headerPadding);
    tableEl.style.setProperty('--print-box-height', preset.boxHeight);
    tableEl.style.setProperty('--print-box-font-size', preset.boxFontSize);
  }

  // 2) 임대료 전용 A4 landscape 인쇄 스타일 동적 주입 후 인쇄
  let printStyle = document.getElementById('dynamic-print-page-style');
  if (!printStyle) {
    printStyle = document.createElement('style');
    printStyle.id = 'dynamic-print-page-style';
    document.head.appendChild(printStyle);
  }
  printStyle.textContent = `@page { size: A4 landscape !important; margin: 3mm 6mm !important; }`;

  window.print();
};

// 글씨 크기 선택 변경 시 로컬 스토리지에 기억
document.addEventListener('DOMContentLoaded', () => {
  const sizeSelect = document.getElementById('rent-print-font-size');
  if (sizeSelect) {
    const saved = localStorage.getItem('zandi_rent_print_font_size');
    if (saved) {
      sizeSelect.value = saved;
    }
    sizeSelect.addEventListener('change', (e) => {
      localStorage.setItem('zandi_rent_print_font_size', e.target.value);
    });
  }
});

// 4.5.2. 이월 미수금 일괄 입금/수금 관련 액션
window.openDebtCollectModal = function(customerId, customerName, uncollectedAmount) {
  document.getElementById('debt-modal-cust-id').value = customerId;
  document.getElementById('debt-modal-cust-name').textContent = customerName;
  document.getElementById('debt-modal-uncollected-amount').textContent = uncollectedAmount.toLocaleString() + '원';
  
  document.getElementById('debt-pay-date').value = new Date().toISOString().split('T')[0];
  document.getElementById('debt-pay-amount').value = '';
  document.getElementById('debt-pay-amount').max = uncollectedAmount;
  
  // 미수금이 있는 연월 목록 추출하여 체크박스 구성
  const monthsContainer = document.getElementById('debt-modal-months-container');
  if (monthsContainer) {
    monthsContainer.innerHTML = '';
    const customer = state.customers.find(c => c.id === customerId);
    if (customer) {
      // 1) 기초 미수금 체크박스
      const initialDebtVal = customer.initialDebt || 0;
      const initialCollectedVal = customer.initialDebtCollected || 0;
      const initialUncollected = Math.max(0, initialDebtVal - initialCollectedVal);
      if (initialUncollected > 0) {
        const label = document.createElement('label');
        label.className = 'custom-checkbox flex items-center gap-1 bg-black/40 px-2 py-1 rounded text-xs text-rose-300 font-semibold cursor-pointer border border-rose-500/20';
        label.innerHTML = `
          <input type="checkbox" class="debt-modal-month-checkbox" value="initial" checked>
          <span class="checkmark"></span>
          <span>이전 이월 (${initialUncollected.toLocaleString()}원)</span>
        `;
        monthsContainer.appendChild(label);
      }

      // 2) 실제 월별 거래 미수금 체크박스
      const clientSales = state.sales.filter(s => s.customerId === customerId);
      const monthlyUnpaid = {};
      clientSales.forEach(sale => {
        const month = sale.saleDate.substring(0, 7); // YYYY-MM
        const total = sale.quantity * sale.price;
        const collected = (sale.payments || []).reduce((sum, p) => sum + p.amount, 0);
        const unpaid = total - collected;
        if (unpaid > 0) {
          monthlyUnpaid[month] = (monthlyUnpaid[month] || 0) + unpaid;
        }
      });

      const sortedMonths = Object.keys(monthlyUnpaid).sort();
      sortedMonths.forEach(m => {
        const label = document.createElement('label');
        label.className = 'custom-checkbox flex items-center gap-1 bg-black/40 px-2 py-1 rounded text-xs text-slate-300 cursor-pointer border border-zandiBorder/40';
        label.innerHTML = `
          <input type="checkbox" class="debt-modal-month-checkbox" value="${m}" checked>
          <span class="checkmark"></span>
          <span>${m} (${monthlyUnpaid[m].toLocaleString()}원)</span>
        `;
        monthsContainer.appendChild(label);
      });
    }
  }

  document.getElementById('debt-collect-modal').classList.remove('hidden');
};

window.collectDebtFromOlderSales = async function(customerId, payDate, payAmount, selectedMonths = []) {
  let remaining = payAmount;
  let updatedCount = 0;

  // selectedMonths가 완전히 비어있다는 것은 아무것도 선택하지 않은 것이 아니라, 전체 체크 상황 또는 체크박스가 제공되지 않은 상황일 수 있으므로 전체 기간 허용으로 처리하거나,
  // 체크박스 리스트 중 선택되지 않은 것만 제외하는 하이브리드 체크 방식이 적합합니다.
  const hasSelectedFilter = selectedMonths && selectedMonths.length > 0;

  // 0) 기초 미수금(이전 미수 잔액) 우선 차감 (selectedMonths가 제공되었고 initial이 들어있거나, 필터가 없을 때 진행)
  const customer = state.customers.find(c => c.id === customerId);
  if (customer && (!hasSelectedFilter || selectedMonths.includes('initial'))) {
    const initialDebtVal = customer.initialDebt || 0;
    const initialCollectedVal = customer.initialDebtCollected || 0;
    const initialUncollected = Math.max(0, initialDebtVal - initialCollectedVal);
    
    if (initialUncollected > 0) {
      const applyAmount = Math.min(remaining, initialUncollected);
      customer.initialDebtCollected = initialCollectedVal + applyAmount;
      remaining -= applyAmount;
      await pushCustomers(customer);
      updatedCount++;
    }
  }

  // 1) 해당 거래처의 모든 판매 건 필터링
  const clientSales = state.sales.filter(s => s.customerId === customerId);
  
  // 2) 미납이 남아 있는 거래들만 추출
  let unpaidSales = clientSales.map(sale => {
    const total = sale.quantity * sale.price;
    const collected = (sale.payments || []).reduce((sum, p) => sum + p.amount, 0);
    const uncollected = total - collected;
    return { sale, total, collected, uncollected };
  }).filter(item => item.uncollected > 0);

  // 만약 특정 달들을 체크했다면, 체크된 달에 해당하는 매출 데이터만 차감 대상으로 선별
  if (hasSelectedFilter) {
    unpaidSales = unpaidSales.filter(item => {
      const saleMonth = item.sale.saleDate.substring(0, 7); // YYYY-MM
      return selectedMonths.includes(saleMonth);
    });
  }
  
  // 3) 판매 일자 기준 오름차순(오래된 날짜 우선)으로 정렬 (일자가 같을 경우 ID순으로 고정하여 일관성 보장)
  unpaidSales.sort((a, b) => {
    const dateA = new Date(a.sale.saleDate);
    const dateB = new Date(b.sale.saleDate);
    if (dateA.getTime() !== dateB.getTime()) {
      return dateA - dateB;
    }
    return a.sale.id.localeCompare(b.sale.id);
  });
  
  for (const item of unpaidSales) {
    if (remaining <= 0) break;
    
    const applyAmount = Math.min(remaining, item.uncollected);
    if (applyAmount > 0) {
      const sale = item.sale;
      if (!sale.payments) sale.payments = [];
      
      sale.payments.push({
        id: 'pay-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5),
        date: payDate,
        amount: applyAmount
      });
      
      const newCollected = item.collected + applyAmount;
      sale.isCollected = (item.total - newCollected) <= 0;
      
      remaining -= applyAmount;
      await pushSale(sale);
      updatedCount++;
    }
  }
  
  if (updatedCount > 0) {
    saveState();
    renderAll();
    alert(`이월 미수금 중 총 ${payAmount.toLocaleString()}원이 성공적으로 입금 반영되었습니다.`);
  } else {
    alert('반영할 미수금 내역이 없습니다.');
  }
};

// 4.5.3. 거래처 월별 누적 미수금 모달 및 장부 연동 (기타거래처 상호별 조회 지원)
window.openMonthlyDebtModal = function(customerId, customerName, totalUncollected, subCustomerKey = '') {
  const customer = state.customers.find(c => c.id === customerId);
  if (!customer) return;

  document.getElementById('monthly-debt-modal-cust-name').textContent = customerName;
  document.getElementById('monthly-debt-modal-total-uncollected').textContent = totalUncollected.toLocaleString() + '원';

  const listContainer = document.getElementById('monthly-debt-modal-list');
  listContainer.innerHTML = '';

  // 1) 기초 미수금(이전 이월) 렌더링 (특정 기타 상호만 볼 때는 제외, 전체 또는 미지정일 때만 표시)
  const includeInitial = !subCustomerKey || subCustomerKey === '__UNSPECIFIED__';
  const initialDebtVal = includeInitial ? (customer.initialDebt || 0) : 0;
  const initialCollectedVal = includeInitial ? (customer.initialDebtCollected || 0) : 0;
  const initialUncollected = Math.max(0, initialDebtVal - initialCollectedVal);
  
  if (initialUncollected > 0) {
    const tr = document.createElement('tr');
    tr.className = 'hover:bg-emerald-950/20 cursor-pointer';
    tr.innerHTML = `
      <td class="py-2 pl-1 font-semibold text-slate-300">이전 이월 (기초 미수)</td>
      <td class="py-2 text-right text-gray-400">${initialDebtVal.toLocaleString()}원</td>
      <td class="py-2 text-right text-rose-400 font-bold">${initialUncollected.toLocaleString()}원</td>
    `;
    tr.onclick = () => goSalesTabWithFilter(customerId, '', subCustomerKey);
    listContainer.appendChild(tr);
  }

  // 2) 월별 거래 미수금 계산 및 정렬
  const clientSales = state.sales.filter(s => {
    if (s.customerId !== customerId) return false;
    if (subCustomerKey) {
      const sub = (s.subCustomerName || '').trim();
      if (subCustomerKey === '__UNSPECIFIED__') return sub === '';
      return sub === subCustomerKey;
    }
    return true;
  });
  const monthlyData = {};

  clientSales.forEach(sale => {
    const month = sale.saleDate.substring(0, 7); // "YYYY-MM"
    const total = sale.quantity * sale.price;
    const collected = (sale.payments || []).reduce((sum, p) => sum + p.amount, 0);
    const uncollected = total - collected;

    if (!monthlyData[month]) {
      monthlyData[month] = { totalSales: 0, totalUncollected: 0 };
    }
    monthlyData[month].totalSales += total;
    monthlyData[month].totalUncollected += uncollected;
  });

  // 월별 오름차순 정렬하여 렌더링
  const sortedMonths = Object.keys(monthlyData).sort();
  let hasActiveMonthDebt = false;

  sortedMonths.forEach(month => {
    const data = monthlyData[month];
    if (data.totalUncollected > 0) {
      hasActiveMonthDebt = true;
      const tr = document.createElement('tr');
      tr.className = 'hover:bg-emerald-950/20 cursor-pointer';
      tr.innerHTML = `
        <td class="py-2 pl-1 text-emerald-400 underline font-semibold">${month}</td>
        <td class="py-2 text-right text-gray-400">${data.totalSales.toLocaleString()}원</td>
        <td class="py-2 text-right text-rose-400 font-bold">${data.totalUncollected.toLocaleString()}원</td>
      `;
      tr.onclick = () => goSalesTabWithFilter(customerId, month, subCustomerKey);
      listContainer.appendChild(tr);
    }
  });

  if (initialUncollected <= 0 && !hasActiveMonthDebt) {
    listContainer.innerHTML = '<tr><td colspan="3" class="text-center text-gray-500 py-4">남은 미수금이 없습니다. 깔끔합니다!</td></tr>';
  }

  if (window.lucide) window.lucide.createIcons();
  document.getElementById('customer-monthly-debt-modal').classList.remove('hidden');
};

window.goSalesTabWithFilter = function(customerId, yearMonth, subCustomerKey = '') {
  // 1) 판매 대장 탭(sales) 클릭 트리거
  const salesTab = document.querySelector('.nav-tab[data-section="sales"]');
  if (salesTab) salesTab.click();

  // 2) 필터 컴포넌트 세팅
  const customerDropdown = document.getElementById('filter-sale-customer');
  if (customerDropdown) {
    customerDropdown.value = customerId;
  }

  const startDateInput = document.getElementById('filter-sale-start');
  const endDateInput = document.getElementById('filter-sale-end');
  const saleMonthSelect = document.getElementById('filter-sale-month');

  if (yearMonth) {
    // 월별 조회가 직접 매핑되도록 처리
    if (saleMonthSelect) {
      saleMonthSelect.value = yearMonth;
    }
    if (startDateInput) startDateInput.value = '';
    if (endDateInput) endDateInput.value = '';
  } else {
    if (saleMonthSelect) saleMonthSelect.value = '';
    if (startDateInput) startDateInput.value = '';
    if (endDateInput) endDateInput.value = '';
  }

  // 3) 필터 상태값 갱신
  filters.startDate = startDateInput ? startDateInput.value : '';
  filters.endDate = endDateInput ? endDateInput.value : '';
  filters.month = saleMonthSelect ? saleMonthSelect.value : '';
  if (customerDropdown) filters.customerId = customerId;
  filters.subCustomerName = subCustomerKey || '';

  // 4) 렌더링 갱신
  renderSales();

  // 5) 모달 닫기
  document.getElementById('customer-monthly-debt-modal').classList.add('hidden');
};

window.reorderCustomers = async function(draggedId, targetId) {
  const sorted = [...state.customers].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  const draggedIndex = sorted.findIndex(c => c.id === draggedId);
  const targetIndex = sorted.findIndex(c => c.id === targetId);
  
  if (draggedIndex === -1 || targetIndex === -1) return;
  
  const [draggedItem] = sorted.splice(draggedIndex, 1);
  sorted.splice(targetIndex, 0, draggedItem);
  
  sorted.forEach((c, i) => {
    c.sortOrder = i + 1;
    const realCustomer = state.customers.find(item => item.id === c.id);
    if (realCustomer) {
      realCustomer.sortOrder = i + 1;
    }
  });
  
  saveState();
  renderCustomers(); // 화면에 즉시 임시 반영 (저장 버튼 클릭 시 서버 동기화)
};

window.toggleAllCustSelects = function(master) {
  const checkboxes = document.querySelectorAll('.cust-select-check');
  checkboxes.forEach(cb => {
    cb.checked = master.checked;
  });
};




window.bulkPayAttendance = async function() {
  const checkedBoxes = document.querySelectorAll('.att-select-check:checked');
  if (checkedBoxes.length === 0) {
    showToast('지급 완료 처리할 출근 내역을 먼저 선택해 주세요.', 'info');
    return;
  }

  const selectedIds = Array.from(checkedBoxes).map(cb => cb.value);
  let targetEntries = state.attendance.filter(att => selectedIds.includes(att.id) && !att.isPaid);

  if (targetEntries.length === 0) {
    showToast('선택한 내역 중 지급 처리할 수 있는 미지급 내역이 없습니다.', 'info');
    return;
  }

  const confirmMsg = `선택한 출근 내역 ${targetEntries.length}건을 일괄 지급 완료 처리하시겠습니까?`;
  if (!confirm(confirmMsg)) return;

  // 일괄 업데이트 및 Supabase 동기화
  const todayStr = new Date().toISOString().split('T')[0];
  for (const att of targetEntries) {
    att.isPaid = true;
    att.paidDate = todayStr;
    try {
      await pushAttendance(att);
    } catch (err) {
      console.error("[bulkPayAttendance] Supabase sync failed:", err);
    }
  }

  saveState();
  renderAll();
  showToast(`총 ${targetEntries.length}건의 인건비가 일괄 지급 완료 처리되었습니다.`, 'success');
  
  // 마스터 체크박스 해제
  const masterCheck = document.getElementById('att-select-all-check');
  if (masterCheck) masterCheck.checked = false;
};

window.bulkDeleteAttendance = async function() {
  const checkedBoxes = document.querySelectorAll('.att-select-check:checked');
  if (checkedBoxes.length === 0) {
    showToast('삭제할 출근 내역을 먼저 선택해 주세요.', 'info');
    return;
  }

  const selectedIds = Array.from(checkedBoxes).map(cb => cb.value);
  const targetEntries = state.attendance.filter(att => selectedIds.includes(att.id));

  if (targetEntries.length === 0) {
    showToast('선택한 내역 중 삭제할 수 있는 내역이 없습니다.', 'info');
    return;
  }

  const confirmMsg = `선택한 출근 내역 ${targetEntries.length}건을 일괄 삭제하시겠습니까?`;
  if (!confirm(confirmMsg)) return;

  // 일괄 삭제 및 Supabase 동기화
  for (const att of targetEntries) {
    state.attendance = state.attendance.filter(a => a.id !== att.id);
    try {
      await removeAttendanceSupabase(att.id);
    } catch (err) {
      console.error("[bulkDeleteAttendance] Supabase sync failed:", err);
    }
  }

  saveState();
  renderAll();
  showToast(`총 ${targetEntries.length}건의 출근 기록이 일괄 삭제되었습니다.`, 'success');

  // 마스터 체크박스 해제
  const masterCheck = document.getElementById('att-select-all-check');
  if (masterCheck) masterCheck.checked = false;
};


// ============================================================
//  📄 거래명세서 (Statement) 관리 함수
// ============================================================
window.openStatementModal = function() {
  const checkedBoxes = document.querySelectorAll('.sale-select-row-check:checked');
  let salesData = [];
  let customer = null;

  if (checkedBoxes.length > 0) {
    // 체크박스로 선택된 거래 건들만 모아서 발행
    const selectedIds = Array.from(checkedBoxes).map(cb => cb.dataset.saleId);
    salesData = state.sales.filter(sale => selectedIds.includes(sale.id));
    
    if (salesData.length > 0) {
      const firstCustId = salesData[0].customerId;
      customer = state.customers.find(c => c.id === firstCustId);
    }
  } else {
    // 선택된 체크박스가 없으면 기존 방식대로 필터 조건 기반 발행
    const custId = document.getElementById('filter-sale-customer').value;
    if (!custId) {
      alert('거래명세서를 발행할 항목들을 체크박스로 직접 선택해 주시거나,\n상단 필터에서 특정 거래처를 먼저 선택해 주세요.');
      return;
    }

    customer = state.customers.find(c => c.id === custId);
    if (!customer) {
      alert('존재하지 않는 거래처입니다.');
      return;
    }

    const startDate = document.getElementById('filter-sale-start').value;
    const endDate = document.getElementById('filter-sale-end').value;
    const subCustFilter = filters.subCustomerName || '';

    salesData = state.sales.filter(sale => {
      if (sale.customerId !== custId) return false;
      if (subCustFilter) {
        const subTrim = (sale.subCustomerName || '').trim();
        if (subCustFilter === '__UNSPECIFIED__' && subTrim !== '') return false;
        if (subCustFilter !== '__UNSPECIFIED__' && subTrim !== subCustFilter) return false;
      }
      if (startDate && sale.saleDate < startDate) return false;
      if (endDate && sale.saleDate > endDate) return false;
      
      // 오직 미수금 상태(완납되지 않은 건)의 거래 건만 자동 수집하여 발행
      const total = sale.quantity * sale.price;
      const collected = (sale.payments || []).reduce((sum, p) => sum + p.amount, 0);
      return (total - collected) > 0;
    });
  }

  if (!customer) {
    alert('발행할 대상 거래처 정보를 찾을 수 없습니다.');
    return;
  }

  // 날짜 오름차순 정렬 (명세서는 과거부터 순서대로 보여주는 것이 일반적)
  salesData.sort((a, b) => new Date(a.saleDate) - new Date(b.saleDate));

  // 캡처용 삭제 버튼 숨기기 토글 상태 리셋
  const toggleCheckbox = document.getElementById('stmt-toggle-delete');
  if (toggleCheckbox) {
    toggleCheckbox.checked = false;
  }
  
  // 규격 필터 버튼 활성화 상태 '전체'로 초기화
  const filterContainer = document.getElementById('stmt-spec-filter-container');
  if (filterContainer) {
    const buttons = filterContainer.querySelectorAll('.stmt-spec-filter-btn');
    buttons.forEach(btn => {
      if (btn.dataset.spec === 'all') {
        btn.className = 'stmt-spec-filter-btn px-2.5 py-1 text-[10px] rounded-md bg-zandiPrimary text-black font-semibold transition-all duration-300';
      } else {
        btn.className = 'stmt-spec-filter-btn px-2.5 py-1 text-[10px] rounded-md text-slate-400 hover:text-white transition-all duration-300';
      }
    });
  }

  setTimeout(() => {
    toggleStatementDeleteColumn(false);
  }, 0);

  // 모달 데이터 셋업 (기타거래처 상호명이 하나로 통일되어 있으면 실제 상호명을 수신자로 자동 표시)
  const uniqueSubNames = Array.from(new Set(salesData.map(s => (s.subCustomerName || '').trim()).filter(Boolean)));
  const stmtRecipientName = (uniqueSubNames.length === 1 && salesData.every(s => (s.subCustomerName || '').trim() === uniqueSubNames[0]))
    ? uniqueSubNames[0]
    : (filters.subCustomerName && filters.subCustomerName !== '__UNSPECIFIED__' ? filters.subCustomerName : customer.name);
  document.getElementById('stmt-customer-name').textContent = `${stmtRecipientName} 귀하`;
  
  // 발행일자 세팅 (오늘 날짜)
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('stmt-issue-date').textContent = today;

  // 공급자 및 금융 정보 LocalStorage 자동 연동 및 저장 설정
  const editableFields = [
    'stmt-supplier-no', 'stmt-supplier-name', 'stmt-supplier-owner', 
    'stmt-supplier-addr', 'stmt-supplier-phone', 'stmt-bank-info'
  ];
  editableFields.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      let saved = localStorage.getItem(`zandi_stmt_v2_${id}`);
      if (id === 'stmt-supplier-owner') {
        if (!saved || !saved.includes('문병선')) {
          saved = '유수경, 문병선';
          localStorage.setItem(`zandi_stmt_v2_${id}`, saved);
        }
      }
      if (saved !== null) {
        el.textContent = saved;
      }
      
      // 글자 수정 후 포커스가 해제될 때 LocalStorage에 자동 저장
      el.onblur = () => {
        localStorage.setItem(`zandi_stmt_v2_${id}`, el.textContent.trim());
      };
    }
  });

  const tbody = document.getElementById('statement-items-body');
  tbody.innerHTML = '';

  let totalQty = 0;
  let totalAmount = 0;

  salesData.forEach(sale => {
    const total = sale.quantity * sale.price;
    totalQty += sale.quantity;
    totalAmount += total;

    // 날짜 포맷 (MM/DD 형태)
    const dateObj = new Date(sale.saleDate);
    const dateStr = `${String(dateObj.getMonth() + 1).padStart(2, '0')}/${String(dateObj.getDate()).padStart(2, '0')}`;
    const specName = PRODUCT_TYPE_LABELS[sale.productType] || '평당';

    const tr = document.createElement('tr');
    tr.className = 'border-b border-black';
    if (sale.id) {
      tr.dataset.saleId = sale.id;
    }
    tr.innerHTML = `
      <td class="border-r border-black p-1.5" contenteditable="true">${dateStr}</td>
      <td class="border-r border-black p-1.5 text-left" contenteditable="true">재배잔디</td>
      <td class="border-r border-black p-1.5 text-center" contenteditable="true">${specName}</td>
      <td class="border-r border-black p-1.5 text-right font-semibold" contenteditable="true" oninput="recalculateStatement(this)">${sale.quantity.toLocaleString()}</td>
      <td class="border-r border-black p-1.5 text-right" contenteditable="true" oninput="recalculateStatement(this)">${sale.price.toLocaleString()}</td>
      <td class="border-r border-black p-1.5 text-right font-bold stmt-row-total" contenteditable="true" oninput="recalculateStatement(this)">${total.toLocaleString()}원</td>
      <td class="border-r border-black p-1.5 text-left" contenteditable="true"></td>
      <td class="p-1.5 no-print">
        <button onclick="deleteStatementRow(this)" class="text-rose-600 hover:text-rose-800 font-bold">X</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  if (salesData.length === 0) {
    const tr = document.createElement('tr');
    tr.id = 'stmt-empty-row';
    tr.innerHTML = `<td colspan="8" class="p-4 text-center text-gray-400">해당 기간의 거래 내역이 없습니다. [+ 수기 항목 추가]를 통해 직접 항목을 채워주세요.</td>`;
    tbody.appendChild(tr);
  }

  // 테이블 내 데이터를 기반으로 합계 및 규격별 수량 자동 계산 실행
  recalculateStatement();

  if (window.lucide) window.lucide.createIcons();

  // 모달 보이기
  document.getElementById('statement-modal').classList.remove('hidden');
};

window.closeStatementModal = function() {
  document.getElementById('statement-modal').classList.add('hidden');
};

// 빈 거래명세서 열기 (완전 수기 작성용)
window.openBlankStatementModal = function() {
  // 모달 기본 설정 (공급자 및 금융 정보 LocalStorage 불러오기)
  const editableFields = [
    'stmt-supplier-no', 'stmt-supplier-name', 'stmt-supplier-owner', 
    'stmt-supplier-addr', 'stmt-supplier-phone', 'stmt-bank-info'
  ];
  editableFields.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      let saved = localStorage.getItem(`zandi_stmt_v2_${id}`);
      if (id === 'stmt-supplier-owner') {
        if (!saved || !saved.includes('문병선')) {
          saved = '유수경, 문병선';
          localStorage.setItem(`zandi_stmt_v2_${id}`, saved);
        }
      }
      if (saved !== null) {
        el.textContent = saved;
      }
      el.onblur = () => {
        localStorage.setItem(`zandi_stmt_v2_${id}`, el.textContent.trim());
      };
    }
  });

  // 거래처명 및 날짜 빈 양식용 기본값 설정 (클릭하여 직접 수정 가능)
  const filterCustId = document.getElementById('filter-sale-customer')?.value;
  const filterCust = state.customers.find(c => c.id === filterCustId);
  document.getElementById('stmt-customer-name').textContent = filterCust ? `${filterCust.name} 귀하` : '거래처명 입력 귀하';
  document.getElementById('stmt-issue-date').textContent = new Date().toISOString().split('T')[0];
  document.getElementById('stmt-action-type').textContent = '아래와 같이 청구합니다.';

  // 캡처 토글 리셋
  const toggleCheckbox = document.getElementById('stmt-toggle-delete');
  if (toggleCheckbox) toggleCheckbox.checked = false;
  toggleStatementDeleteColumn(false);

  // 규격 필터 버튼 '전체'로 초기화
  const filterContainer = document.getElementById('stmt-spec-filter-container');
  if (filterContainer) {
    const buttons = filterContainer.querySelectorAll('.stmt-spec-filter-btn');
    buttons.forEach(btn => {
      btn.className = (btn.dataset.spec === 'all') 
        ? 'stmt-spec-filter-btn px-2.5 py-1 text-[10px] rounded-md bg-zandiPrimary text-black font-semibold transition-all duration-300'
        : 'stmt-spec-filter-btn px-2.5 py-1 text-[10px] rounded-md text-slate-400 hover:text-white transition-all duration-300';
    });
  }

  // 테이블 행을 모두 비우고 수기 입력할 수 있는 빈 행 5개 기본 생성
  clearStatementItems();

  if (window.lucide) window.lucide.createIcons();
  document.getElementById('statement-modal').classList.remove('hidden');
};

// 명세서 테이블 행 모두 비우고 빈 행 생성
window.clearStatementItems = function() {
  const tbody = document.getElementById('statement-items-body');
  if (!tbody) return;
  tbody.innerHTML = '';

  const today = new Date();
  const dateStr = `${String(today.getMonth() + 1).padStart(2, '0')}/${String(today.getDate()).padStart(2, '0')}`;

  // 수기 작성이 편하도록 5개의 빈 행 생성
  for (let i = 0; i < 5; i++) {
    const tr = document.createElement('tr');
    tr.className = 'border-b border-black';
    tr.innerHTML = `
      <td class="border-r border-black p-1.5" contenteditable="true">${i === 0 ? dateStr : ''}</td>
      <td class="border-r border-black p-1.5 text-left" contenteditable="true">재배잔디</td>
      <td class="border-r border-black p-1.5 text-center" contenteditable="true"></td>
      <td class="border-r border-black p-1.5 text-right font-semibold" contenteditable="true" oninput="recalculateStatement(this)"></td>
      <td class="border-r border-black p-1.5 text-right" contenteditable="true" oninput="recalculateStatement(this)"></td>
      <td class="border-r border-black p-1.5 text-right font-bold stmt-row-total" contenteditable="true" oninput="recalculateStatement(this)">0원</td>
      <td class="border-r border-black p-1.5 text-left" contenteditable="true"></td>
      <td class="p-1.5 no-print">
        <button onclick="deleteStatementRow(this)" class="text-rose-600 hover:text-rose-800 font-bold">X</button>
      </td>
    `;
    tbody.appendChild(tr);
  }

  recalculateStatement();
};

window.addStatementRow = function() {
  const tbody = document.getElementById('statement-items-body');
  
  // 비어있음 행 제거
  const emptyRow = document.getElementById('stmt-empty-row');
  if (emptyRow) emptyRow.remove();

  const today = new Date();
  const dateStr = `${String(today.getMonth() + 1).padStart(2, '0')}/${String(today.getDate()).padStart(2, '0')}`;

  const tr = document.createElement('tr');
  tr.className = 'border-b border-black';
  tr.innerHTML = `
    <td class="border-r border-black p-1.5" contenteditable="true">${dateStr}</td>
    <td class="border-r border-black p-1.5 text-left" contenteditable="true">재배잔디</td>
    <td class="border-r border-black p-1.5 text-center" contenteditable="true"></td>
    <td class="border-r border-black p-1.5 text-right font-semibold" contenteditable="true" oninput="recalculateStatement(this)"></td>
    <td class="border-r border-black p-1.5 text-right" contenteditable="true" oninput="recalculateStatement(this)"></td>
    <td class="border-r border-black p-1.5 text-right font-bold stmt-row-total" contenteditable="true" oninput="recalculateStatement(this)">0원</td>
    <td class="border-r border-black p-1.5 text-left" contenteditable="true"></td>
    <td class="p-1.5 no-print">
      <button onclick="deleteStatementRow(this)" class="text-rose-600 hover:text-rose-800 font-bold">X</button>
    </td>
  `;
  tbody.appendChild(tr);
  recalculateStatement();
};

window.deleteStatementRow = function(btn) {
  const row = btn.closest('tr');
  row.remove();
  recalculateStatement();

  const tbody = document.getElementById('statement-items-body');
  if (tbody.children.length === 0) {
    const tr = document.createElement('tr');
    tr.id = 'stmt-empty-row';
    tr.innerHTML = `<td colspan="8" class="p-4 text-center text-gray-400">해당 기간의 거래 내역이 없습니다. [+ 수기 항목 추가]를 통해 직접 항목을 채워주세요.</td>`;
    tbody.appendChild(tr);
  }
};

window.recalculateStatement = function(targetCell) {
  const tbody = document.getElementById('statement-items-body');
  if (!tbody) return;
  const rows = tbody.querySelectorAll('tr:not(#stmt-empty-row)');
  
  let totalAmount = 0;
  const qtyMap = {};

  rows.forEach(row => {
    // 필터링으로 가려진(display: none) 행은 합산 및 계산에서 제외
    if (row.style.display === 'none') return;

    const cells = row.querySelectorAll('td');
    const specName = cells[2].textContent.trim() || '미지정';
    const qtyStr = cells[3].textContent.replace(/[^0-9]/g, '');
    const priceStr = cells[4].textContent.replace(/[^0-9]/g, '');
    const amountStr = cells[5].textContent.replace(/[^0-9]/g, '');

    const qty = Number(qtyStr) || 0;
    const price = Number(priceStr) || 0;
    
    // 만약 공급가액 칸(cells[5])을 직접 타이핑해서 수정 중인 경우 그 금액을 우선 사용
    let rowTotal = 0;
    if (targetCell && targetCell === cells[5]) {
      rowTotal = Number(amountStr) || 0;
    } else {
      rowTotal = (qty > 0 && price > 0) ? (qty * price) : (Number(amountStr) || 0);
      cells[5].textContent = `${rowTotal.toLocaleString()}원`;
    }

    totalAmount += rowTotal;

    if (qty > 0) {
      qtyMap[specName] = (qtyMap[specName] || 0) + qty;
    }
  });

  // 규격별 수량 취합 문자열 생성
  const qtyParts = [];
  for (const [spec, sum] of Object.entries(qtyMap)) {
    const unit = (spec.includes('평') || spec.includes('pyeong')) ? '평' : '장';
    qtyParts.push(`${spec} ${sum.toLocaleString()}${unit}`);
  }

  document.getElementById('stmt-total-qty').textContent = qtyParts.join(' / ') || '0 장';
  document.getElementById('stmt-total-amount').textContent = `${totalAmount.toLocaleString()}원`;
};

window.printStatement = function() {
  const modal = document.getElementById('statement-modal');
  if (!modal) return;

  // 인쇄 전 삭제 버튼(X) 열 숨기기
  const noPrintCols = modal.querySelectorAll('.no-print');
  // 거래명세서 전용 A4 portrait 인쇄 스타일 동적 주입 후 인쇄
  let printStyle = document.getElementById('dynamic-print-page-style');
  if (!printStyle) {
    printStyle = document.createElement('style');
    printStyle.id = 'dynamic-print-page-style';
    document.head.appendChild(printStyle);
  }
  printStyle.textContent = `@page { size: A4 portrait !important; margin: 8mm !important; }`;

  // 브라우저 기본 인쇄창 띄우기 (화면 모달에 보이는 그대로 100% 일치하여 PDF 및 인쇄로 전송)
  window.print();

  // 인쇄 창 닫힌 후 삭제 버튼 열 복구 (토글 체크박스 상태에 따름)
  const toggleCheckbox = document.getElementById('stmt-toggle-delete');
  const shouldHide = toggleCheckbox ? toggleCheckbox.checked : false;
  if (!shouldHide) {
    noPrintCols.forEach(col => col.style.removeProperty('display'));
  }
};

window.toggleStatementDeleteColumn = function(hide) {
  const table = document.getElementById('statement-table');
  if (!table) return;

  const noPrintCols = table.querySelectorAll('.no-print');
  noPrintCols.forEach(col => {
    if (hide) {
      col.style.setProperty('display', 'none', 'important');
    } else {
      col.style.removeProperty('display');
    }
  });
};

window.filterStatementBySpec = function(spec) {
  const tbody = document.getElementById('statement-items-body');
  if (!tbody) return;

  const rows = tbody.querySelectorAll('tr:not(#stmt-empty-row)');
  
  // 1. 테이블 행 규격 기준 필터링 (가리기/보이기)
  rows.forEach(row => {
    const cells = row.querySelectorAll('td');
    if (cells.length < 3) return;
    const specName = cells[2].textContent.trim(); // 규격 칸

    if (spec === 'all') {
      row.style.removeProperty('display');
    } else {
      const targetLabel = PRODUCT_TYPE_LABELS[spec] || spec;
      // 규격명이 필터 조건과 매칭되는지 확인 (평당 규격의 텍스트가 '평당'인 경우 보정)
      const isMatch = (specName === targetLabel) || (spec === 'pyeong' && specName === '평당');
      
      if (isMatch) {
        row.style.removeProperty('display');
      } else {
        // 수기 추가 항목(품명: 재배잔디, 규격: 비어있음)인 경우 항상 유지하여 명세서 훼손 방지
        if (specName === '') {
          row.style.removeProperty('display');
        } else {
          row.style.setProperty('display', 'none', 'important');
        }
      }
    }
  });

  // 2. 필터 버튼 활성화 클래스 토글
  const filterContainer = document.getElementById('stmt-spec-filter-container');
  if (filterContainer) {
    const buttons = filterContainer.querySelectorAll('.stmt-spec-filter-btn');
    buttons.forEach(btn => {
      if (btn.dataset.spec === spec) {
        btn.className = 'stmt-spec-filter-btn px-2.5 py-1 text-[10px] rounded-md bg-zandiPrimary text-black font-semibold transition-all duration-300';
      } else {
        btn.className = 'stmt-spec-filter-btn px-2.5 py-1 text-[10px] rounded-md text-slate-400 hover:text-white transition-all duration-300';
      }
    });
  }

  // 3. 필터링된 보이는 내역 기준으로 합계 금액/수량 재계산
  recalculateStatement();
};

// ============================================================
// 📊 거래명세서 엑셀(.xlsx) / 한글(.hwp) 다운로드 & 판매대장 반영 저장
// ============================================================

// 1. 거래명세서 현재 화면 내용 데이터 추출 헬퍼
function getStatementCurrentData() {
  const customerName = document.getElementById('stmt-customer-name')?.textContent.trim() || '거래처';
  const issueDate = document.getElementById('stmt-issue-date')?.textContent.trim() || new Date().toISOString().split('T')[0];
  const actionType = document.getElementById('stmt-action-type')?.textContent.trim() || '아래와 같이 청구합니다.';

  const supplierNo = document.getElementById('stmt-supplier-no')?.textContent.trim() || '';
  const supplierName = document.getElementById('stmt-supplier-name')?.textContent.trim() || '양지잔디';
  const supplierOwner = document.getElementById('stmt-supplier-owner')?.textContent.trim() || '';
  const supplierAddr = document.getElementById('stmt-supplier-addr')?.textContent.trim() || '';
  const supplierPhone = document.getElementById('stmt-supplier-phone')?.textContent.trim() || '';
  const bankInfo = document.getElementById('stmt-bank-info')?.textContent.trim() || '';

  const totalQtyText = document.getElementById('stmt-total-qty')?.textContent.trim() || '0';
  const totalAmountText = document.getElementById('stmt-total-amount')?.textContent.trim() || '0원';

  const rows = [];
  const tbody = document.getElementById('statement-items-body');
  if (tbody) {
    const trList = tbody.querySelectorAll('tr:not(#stmt-empty-row)');
    trList.forEach(tr => {
      if (tr.style.display === 'none') return;
      const cells = tr.querySelectorAll('td');
      if (cells.length < 6) return;

      const date = cells[0].textContent.trim();
      const name = cells[1].textContent.trim();
      const spec = cells[2].textContent.trim();
      const qty = Number(cells[3].textContent.replace(/[^0-9]/g, '')) || 0;
      const price = Number(cells[4].textContent.replace(/[^0-9]/g, '')) || 0;
      // 화면의 공급가액 칸에 적혀있는 금액을 우선 그대로 읽어옴 (수량*단가 또는 직접 타이핑한 임의 금액 모두 100% 반영)
      const rawAmount = Number(cells[5].textContent.replace(/[^0-9]/g, ''));
      const amount = (rawAmount > 0) ? rawAmount : (qty * price);
      const notes = cells[6] ? cells[6].textContent.trim() : '';
      const saleId = tr.dataset.saleId || '';

      rows.push({ saleId, date, name, spec, qty, price, amount, notes });
    });
  }

  return {
    customerName,
    issueDate,
    actionType,
    supplierNo,
    supplierName,
    supplierOwner,
    supplierAddr,
    supplierPhone,
    bankInfo,
    totalQtyText,
    totalAmountText,
    rows
  };
}

// 2. 엑셀 파일 (.xlsx) 다운로드 기능
window.exportStatementExcel = function() {
  if (typeof XLSX === 'undefined') {
    alert('엑셀 라이브러리를 로드하는 중입니다. 잠시 후 다시 시도해 주세요.');
    return;
  }

  const data = getStatementCurrentData();
  if (data.rows.length === 0) {
    alert('내보낼 거래명세서 항목이 없습니다.');
    return;
  }

  // 엑셀 워크시트 2차원 데이터 구성
  const wsData = [
    ['거 래 명 세 서', '', '', '', '', '', ''],
    [],
    ['공급받는 자', data.customerName, '', '공급자 정보', '', '', ''],
    ['발행일자', data.issueDate, '', '등록번호', data.supplierNo, '상호명', data.supplierName],
    ['구분', data.actionType, '', '대표자', data.supplierOwner, '연락처', data.supplierPhone],
    ['', '', '', '사업장 주소', data.supplierAddr, '', ''],
    [],
    ['월/일', '품명', '규격', '수량', '단가', '공급가액', '비고']
  ];

  let totalQty = 0;
  let totalAmount = 0;

  data.rows.forEach(r => {
    totalQty += r.qty;
    totalAmount += r.amount;
    wsData.push([
      r.date,
      r.name,
      r.spec,
      r.qty,
      r.price,
      r.amount,
      r.notes
    ]);
  });

  wsData.push([
    '합계',
    '',
    '',
    totalQty,
    '',
    totalAmount,
    data.totalQtyText
  ]);

  wsData.push([]);
  wsData.push(['입금 계좌 안내', data.bankInfo, '', '', '', '', '']);

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(wsData);

  // 열 너비 지정
  ws['!cols'] = [
    { wch: 10 }, // 월/일
    { wch: 16 }, // 품명
    { wch: 12 }, // 규격
    { wch: 12 }, // 수량
    { wch: 14 }, // 단가
    { wch: 18 }, // 공급가액
    { wch: 20 }  // 비고
  ];

  XLSX.utils.book_append_sheet(wb, ws, '거래명세서');

  // 파일명 포맷: 거래명세서_거래처명_발행일자.xlsx
  const safeCustName = data.customerName.replace(/[^a-zA-Z0-9가-힣]/g, '_');
  const filename = `거래명세서_${safeCustName}_${data.issueDate}.xlsx`;

  XLSX.writeFile(wb, filename);
};

// 3. 한글 파일 (.hwp) 다운로드 기능
// 한글/한컴오피스(HWP) 및 워드에서 더블클릭 시 즉시 표 문서로 온전하게 열리고 수정 가능한 HTML-DOC MIME 포맷 제공
window.exportStatementHwp = function() {
  const data = getStatementCurrentData();
  if (data.rows.length === 0) {
    alert('내보낼 거래명세서 항목이 없습니다.');
    return;
  }

  let rowsHtml = '';
  data.rows.forEach(r => {
    rowsHtml += `
      <tr>
        <td style="border:1px solid #000; text-align:center; padding:6px;">${r.date}</td>
        <td style="border:1px solid #000; text-align:left; padding:6px;">${r.name}</td>
        <td style="border:1px solid #000; text-align:center; padding:6px;">${r.spec}</td>
        <td style="border:1px solid #000; text-align:right; padding:6px;">${r.qty.toLocaleString()}</td>
        <td style="border:1px solid #000; text-align:right; padding:6px;">${r.price.toLocaleString()}</td>
        <td style="border:1px solid #000; text-align:right; font-weight:bold; padding:6px;">${r.amount.toLocaleString()}원</td>
        <td style="border:1px solid #000; text-align:left; padding:6px;">${r.notes}</td>
      </tr>
    `;
  });

  const hwpContent = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8">
<title>거래명세서 - ${data.customerName}</title>
<style>
  body { font-family: '맑은 고딕', 'Batang', 'Malgun Gothic', 'Dotum', sans-serif; font-size: 10pt; color: #000; }
  h1 { text-align: center; font-size: 20pt; letter-spacing: 5px; margin-bottom: 20px; }
  table { border-collapse: collapse; width: 100%; margin-bottom: 15px; }
  th, td { border: 1px solid #000; font-size: 9.5pt; }
  .header-box { width: 100%; border: 1px solid #000; margin-bottom: 15px; }
</style>
</head>
<body>
  <h1>거 래 명 세 서</h1>

  <table style="width:100%; border:none; margin-bottom:12px;">
    <tr>
      <!-- 공급받는 자 -->
      <td style="width:48%; vertical-align:top; border:1px solid #000; padding:8px;">
        <div style="font-size:9pt; color:#555; font-weight:bold;">공급받는 자</div>
        <div style="font-size:14pt; font-weight:bold; margin-top:6px; margin-bottom:14px; border-bottom:1px solid #ddd; padding-bottom:4px;">
          ${data.customerName}
        </div>
        <div style="font-size:9pt; margin-top:8px;">발행일자: <b>${data.issueDate}</b></div>
        <div style="font-size:9pt; margin-top:4px;"><b>${data.actionType}</b></div>
      </td>
      <td style="width:4%; border:none;"></td>
      <!-- 공급자 -->
      <td style="width:48%; vertical-align:top; border:1px solid #000; padding:0;">
        <table style="width:100%; height:100%; margin:0; border-collapse:collapse;">
          <tr>
            <td rowspan="4" style="width:25px; background:#f2f2f2; text-align:center; font-weight:bold; border-right:1px solid #000;">공<br>급<br>자</td>
            <td style="width:70px; background:#f2f2f2; text-align:center; font-weight:bold; padding:4px; border-right:1px solid #000; border-bottom:1px solid #000;">등록번호</td>
            <td colspan="3" style="padding:4px; border-bottom:1px solid #000; font-weight:bold;">${data.supplierNo}</td>
          </tr>
          <tr>
            <td style="background:#f2f2f2; text-align:center; font-weight:bold; padding:4px; border-right:1px solid #000; border-bottom:1px solid #000;">상호명</td>
            <td style="padding:4px; border-right:1px solid #000; border-bottom:1px solid #000; font-weight:bold;">${data.supplierName}</td>
            <td style="width:50px; background:#f2f2f2; text-align:center; font-weight:bold; padding:4px; border-right:1px solid #000; border-bottom:1px solid #000;">대표자</td>
            <td style="padding:4px; border-bottom:1px solid #000; font-weight:bold;">${data.supplierOwner}</td>
          </tr>
          <tr>
            <td style="background:#f2f2f2; text-align:center; font-weight:bold; padding:4px; border-right:1px solid #000; border-bottom:1px solid #000;">주소</td>
            <td colspan="3" style="padding:4px; border-bottom:1px solid #000;">${data.supplierAddr}</td>
          </tr>
          <tr>
            <td style="background:#f2f2f2; text-align:center; font-weight:bold; padding:4px; border-right:1px solid #000;">연락처</td>
            <td colspan="3" style="padding:4px;">${data.supplierPhone}</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>

  <!-- 거래 명세 품목 테이블 -->
  <table style="width:100%; border:1px solid #000; text-align:center;">
    <thead>
      <tr style="background:#f2f2f2; font-weight:bold;">
        <th style="border:1px solid #000; padding:6px; width:10%;">월/일</th>
        <th style="border:1px solid #000; padding:6px; width:20%;">품명</th>
        <th style="border:1px solid #000; padding:6px; width:14%;">규격</th>
        <th style="border:1px solid #000; padding:6px; width:12%;">수량</th>
        <th style="border:1px solid #000; padding:6px; width:14%;">단가</th>
        <th style="border:1px solid #000; padding:6px; width:18%;">공급가액</th>
        <th style="border:1px solid #000; padding:6px; width:12%;">비고</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
    <tfoot>
      <tr style="background:#f9f9f9; font-weight:bold;">
        <td colspan="3" style="border:1px solid #000; padding:8px; text-align:center;">합계 금액 (공급가액 총합)</td>
        <td style="border:1px solid #000; padding:8px; text-align:right;">${data.totalQtyText}</td>
        <td style="border:1px solid #000; padding:8px;">-</td>
        <td style="border:1px solid #000; padding:8px; text-align:right; font-size:11pt; color:#000;">${data.totalAmountText}</td>
        <td style="border:1px solid #000; padding:8px;"></td>
      </tr>
    </tfoot>
  </table>

  <!-- 입금 계좌 -->
  <div style="border:1px solid #000; padding:8px; background:#fafafa; margin-top:10px;">
    <b>🏦 입금 계좌 안내:</b> ${data.bankInfo}
  </div>
</body>
</html>`;

  const blob = new Blob([hwpContent], { type: 'application/x-hwp;charset=utf-8' });
  const safeCustName = data.customerName.replace(/[^a-zA-Z0-9가-힣]/g, '_');
  const filename = `거래명세서_${safeCustName}_${data.issueDate}.hwp`;

  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
};

// 4. 거래명세서 화면에서 수정한 내용 판매 대장 DB에 영구 반영 저장
window.saveStatementChangesToSales = async function() {
  const tbody = document.getElementById('statement-items-body');
  if (!tbody) return;

  const rows = tbody.querySelectorAll('tr:not(#stmt-empty-row)');
  if (rows.length === 0) {
    alert('반영할 거래 내역이 없습니다.');
    return;
  }

  const updatedSales = [];
  let updateCount = 0;

  // 역매핑 (라벨 -> productType 코드)
  const labelToType = {
    '1818': '1818',
    '1818t': '1818t',
    '3030': '3030',
    '3030t': '3030t',
    '4060': '4060',
    '평당': 'pyeong',
    'pyeong': 'pyeong',
    '기타': 'extra'
  };

  rows.forEach(row => {
    const saleId = row.dataset.saleId;
    if (!saleId) return; // 수기 추가 행(DB 미연동)은 제외

    const sale = state.sales.find(s => s.id === saleId);
    if (!sale) return;

    const cells = row.querySelectorAll('td');
    if (cells.length < 7) return;

    const specText = cells[2].textContent.trim();
    const qty = Number(cells[3].textContent.replace(/[^0-9]/g, '')) || 0;
    const price = Number(cells[4].textContent.replace(/[^0-9]/g, '')) || 0;
    const notesText = cells[6].textContent.trim();

    let changed = false;
    if (sale.quantity !== qty) {
      sale.quantity = qty;
      changed = true;
    }
    if (sale.price !== price) {
      sale.price = price;
      changed = true;
    }
    if (labelToType[specText] && sale.productType !== labelToType[specText]) {
      sale.productType = labelToType[specText];
      changed = true;
    }
    if (notesText && sale.notes !== notesText) {
      sale.notes = notesText;
      changed = true;
    }

    if (changed) {
      // 수금 완료 상태 재계산
      const totalAmount = sale.quantity * sale.price;
      const collectedAmount = (sale.payments || []).reduce((sum, p) => sum + p.amount, 0);
      sale.isCollected = collectedAmount >= totalAmount;

      updatedSales.push(sale);
      updateCount++;
    }
  });

  if (updateCount === 0) {
    alert('판매 대장에 변경할 수정 내역이 없거나, 이미 최신 상태입니다.\n(새로 직접 타이핑하여 수량이나 단가, 규격을 변경한 후 클릭해 주세요)');
    return;
  }

  const confirmSave = confirm(`거래명세서에서 수정한 ${updateCount}건의 내역을 실제 판매 대장 데이터에도 반영하여 저장하시겠습니까?`);
  if (!confirmSave) return;

  const btn = document.getElementById('btn-save-stmt-sales');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<i data-lucide="loader" class="w-3.5 h-3.5 animate-spin"></i> 저장 중...`;
  }

  try {
    saveState();
    for (const sale of updatedSales) {
      if (typeof pushSale === 'function') {
        await pushSale(sale);
      }
    }
    renderAll();
    alert(`성공적으로 ${updateCount}건의 거래 내역이 판매 대장에 저장되었습니다!`);
  } catch (err) {
    console.error('명세서 변경사항 저장 실패:', err);
    alert('저장 도중 오류가 발생했습니다: ' + (err.message || err));
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="save" class="w-3.5 h-3.5"></i> 장부 반영 저장`;
      if (window.lucide) window.lucide.createIcons();
    }
  }
};

// =========================================================================
// 🔔 최근 변경 사항 알림 피드 & 통합 모달 이벤트 바인딩
// =========================================================================

// 탭 전환 이벤트 바인딩
document.getElementById('tab-day-sales')?.addEventListener('click', () => switchDayDetailsTab('sales'));
document.getElementById('tab-day-attendance')?.addEventListener('click', () => switchDayDetailsTab('attendance'));

// 알림 모달 제어 이벤트 바인딩
document.getElementById('notification-bell-btn')?.addEventListener('click', () => {
  const modal = document.getElementById('notification-feed-modal');
  if (modal) {
    modal.classList.remove('hidden');
    renderActivityFeed();
  }
});

const closeNotificationModal = () => {
  document.getElementById('notification-feed-modal')?.classList.add('hidden');
};
document.getElementById('close-notification-modal-btn')?.addEventListener('click', closeNotificationModal);
document.getElementById('btn-close-notification-modal')?.addEventListener('click', closeNotificationModal);

// 모두 확인 완료 버튼 이벤트 바인딩
document.getElementById('btn-read-all-notifications')?.addEventListener('click', async () => {
  if (!state.recent_activities || state.recent_activities.length === 0) return;
  
  state.recent_activities = [];
  saveState();
  renderActivityFeed();
  showToast('모든 알림을 확인 완료 처리했습니다.', 'success');

  if (typeof pushSetting === 'function') {
    try {
      await pushSetting('recent_activities', JSON.stringify([]));
    } catch (err) {
      console.warn('[readAllNotifications] Supabase 알림 일괄 삭제 실패:', err);
    }
  }
});

// 알림 피드 렌더링 함수
window.renderActivityFeed = function() {
  const bellBtn = document.getElementById('notification-bell-btn');
  const countBadge = document.getElementById('unread-notification-count');
  const unreadSummary = document.getElementById('notification-unread-summary');
  const listContainer = document.getElementById('notification-modal-list');

  if (!listContainer) return;

  const activities = state.recent_activities || [];
  const unreadCount = activities.length;

  // 배지 갱신
  if (countBadge) {
    if (unreadCount > 0) {
      countBadge.textContent = unreadCount;
      countBadge.classList.remove('hidden');
      countBadge.classList.add('animate-pulse');
    } else {
      countBadge.classList.add('hidden');
      countBadge.classList.remove('animate-pulse');
    }
  }

  if (unreadSummary) {
    unreadSummary.textContent = `확인 대기 중인 알림 ${unreadCount}개`;
  }

  listContainer.innerHTML = '';

  if (activities.length === 0) {
    listContainer.innerHTML = `
      <div class="text-center py-8 text-slate-500 text-xs">
        <i data-lucide="bell-off" class="w-8 h-8 mx-auto mb-2 opacity-40"></i>
        새로운 알림이 없습니다.
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
    return;
  }

  activities.forEach(act => {
    const date = new Date(act.timestamp);
    const timeStr = `${date.getMonth() + 1}/${date.getDate()} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;

    const card = document.createElement('div');
    card.className = `notification-item-card flex justify-between items-start gap-3 unread`;
    
    // 알림 타입별 아이콘 매핑
    let iconName = 'info';
    let iconColor = 'text-blue-400';
    if (act.type.includes('sale')) { iconName = 'banknote'; iconColor = 'text-emerald-400'; }
    else if (act.type.includes('worker') || act.type.includes('attendance')) { iconName = 'users'; iconColor = 'text-violet-400'; }
    else if (act.type.includes('rent')) { iconName = 'home'; iconColor = 'text-amber-400'; }
    else if (act.type.includes('expense')) { iconName = 'droplet'; iconColor = 'text-rose-400'; }

    card.innerHTML = `
      <div class="flex items-start space-x-2.5 min-w-0 flex-1">
        <div class="p-1 rounded bg-black/40 mt-0.5 flex-shrink-0">
          <i data-lucide="${iconName}" class="w-4 h-4 ${iconColor}"></i>
        </div>
        <div class="min-w-0 flex-1">
          <div class="flex items-center space-x-1.5 flex-wrap">
            <span class="text-[10px] font-bold px-1.5 py-0.2 rounded bg-black/30 text-slate-300">${act.user}</span>
            <span class="text-[9px] text-slate-500">${timeStr}</span>
          </div>
          <p class="text-xs text-white mt-1 break-all">${act.message}</p>
        </div>
      </div>
      <button onclick="confirmSingleNotification('${act.id}')" class="text-[10px] bg-zandiPrimary/20 hover:bg-zandiPrimary text-zandiPrimary hover:text-black font-semibold px-2 py-0.5 rounded transition-all duration-200 flex-shrink-0">
        확인
      </button>
    `;
    listContainer.appendChild(card);
  });

  if (window.lucide) window.lucide.createIcons();
};

window.confirmSingleNotification = async function(id) {
  state.recent_activities = (state.recent_activities || []).filter(act => act.id !== id);
  saveState();
  renderActivityFeed();

  if (typeof pushSetting === 'function') {
    try {
      await pushSetting('recent_activities', JSON.stringify(state.recent_activities));
    } catch (err) {
      console.warn('[confirmSingleNotification] Supabase 알림 개별 삭제 실패:', err);
    }
  }
};

window.accountingChartInstance = null;

window.renderAccounting = function() {
  const chartCanvas = document.getElementById('accounting-chart');
  const tableBody = document.getElementById('accounting-table-body');
  if (!chartCanvas || !tableBody) return;

  const chartTitle = document.getElementById('accounting-chart-title');
  const tableTitle = document.getElementById('accounting-table-title');
  const headerPeriod = document.getElementById('acc-header-period');

  // 1) 데이터 수집 및 그룹화
  const dataMap = {};

  if (accountingMode === 'monthly') {
    // 월별 (YYYY-MM)
    if (chartTitle) chartTitle.textContent = '월별 손익 추이 그래프';
    if (tableTitle) tableTitle.textContent = '월별 손익 상세 대장';
    if (headerPeriod) headerPeriod.textContent = '연월';

    // 매출 그룹화
    state.sales.forEach(s => {
      if (!s.saleDate) return;
      const month = s.saleDate.slice(0, 7);
      if (!dataMap[month]) dataMap[month] = { sales: 0, collected: 0, uncollected: 0, labor: 0, paidLabor: 0, unpaidLabor: 0, expenses: 0 };
      const amount = s.quantity * s.price;
      const col = (s.payments || []).reduce((sum, p) => sum + p.amount, 0);
      dataMap[month].sales += amount;
      dataMap[month].collected += col;
      dataMap[month].uncollected += (amount - col);
    });

    // 인건비 그룹화
    state.attendance.forEach(a => {
      if (!a.workDate) return;
      const month = a.workDate.slice(0, 7);
      if (!dataMap[month]) dataMap[month] = { sales: 0, collected: 0, uncollected: 0, labor: 0, paidLabor: 0, unpaidLabor: 0, expenses: 0 };
      const amount = Number(a.workType) === 0 ? a.dailyWage : a.workType * a.dailyWage;
      dataMap[month].labor += amount;
      if (a.isPaid) dataMap[month].paidLabor += amount;
      else dataMap[month].unpaidLabor += amount;
    });

    // 농자재 지출 그룹화
    (state.expenses || []).forEach(e => {
      if (!e.expenseDate) return;
      const month = e.expenseDate.slice(0, 7);
      if (!dataMap[month]) dataMap[month] = { sales: 0, collected: 0, uncollected: 0, labor: 0, paidLabor: 0, unpaidLabor: 0, expenses: 0 };
      dataMap[month].expenses += e.amount;
    });

  } else {
    // 연도별 (YYYY)
    if (chartTitle) chartTitle.textContent = '연간 손익 추이 그래프';
    if (tableTitle) tableTitle.textContent = '연간 손익 상세 대장';
    if (headerPeriod) headerPeriod.textContent = '연도';

    // 매출 그룹화
    state.sales.forEach(s => {
      if (!s.saleDate) return;
      const year = s.saleDate.slice(0, 4);
      if (!dataMap[year]) dataMap[year] = { sales: 0, collected: 0, uncollected: 0, labor: 0, paidLabor: 0, unpaidLabor: 0, expenses: 0 };
      const amount = s.quantity * s.price;
      const col = (s.payments || []).reduce((sum, p) => sum + p.amount, 0);
      dataMap[year].sales += amount;
      dataMap[year].collected += col;
      dataMap[year].uncollected += (amount - col);
    });

    // 인건비 그룹화
    state.attendance.forEach(a => {
      if (!a.workDate) return;
      const year = a.workDate.slice(0, 4);
      if (!dataMap[year]) dataMap[year] = { sales: 0, collected: 0, uncollected: 0, labor: 0, paidLabor: 0, unpaidLabor: 0, expenses: 0 };
      const amount = Number(a.workType) === 0 ? a.dailyWage : a.workType * a.dailyWage;
      dataMap[year].labor += amount;
      if (a.isPaid) dataMap[year].paidLabor += amount;
      else dataMap[year].unpaidLabor += amount;
    });

    // 농자재 지출 그룹화
    (state.expenses || []).forEach(e => {
      if (!e.expenseDate) return;
      const year = e.expenseDate.slice(0, 4);
      if (!dataMap[year]) dataMap[year] = { sales: 0, collected: 0, uncollected: 0, labor: 0, paidLabor: 0, unpaidLabor: 0, expenses: 0 };
      dataMap[year].expenses += e.amount;
    });
  }

  // 2) 정렬 및 차트 데이터 준비
  const periods = Object.keys(dataMap).sort();
  if (periods.length === 0) {
    const current = accountingMode === 'monthly' ? new Date().toISOString().slice(0, 7) : String(new Date().getFullYear());
    periods.push(current);
    dataMap[current] = { sales: 0, collected: 0, uncollected: 0, labor: 0, paidLabor: 0, unpaidLabor: 0, expenses: 0 };
  }

  const salesData = [];
  const costsData = [];
  const profitData = [];
  const chartLabels = [];

  tableBody.innerHTML = '';

  periods.forEach(p => {
    const d = dataMap[p];
    const totalCosts = d.labor + d.expenses;
    const netProfit = d.sales - totalCosts;

    salesData.push(d.sales);
    costsData.push(totalCosts);
    profitData.push(netProfit);

    const labelText = accountingMode === 'monthly' 
      ? `${p.split('-')[0]}년 ${p.split('-')[1]}월` 
      : `${p}년`;
    chartLabels.push(labelText);
  });

  const reversedPeriods = [...periods].reverse();
  reversedPeriods.forEach(p => {
    const d = dataMap[p];
    const totalCosts = d.labor + d.expenses;
    const netProfit = d.sales - totalCosts;

    const labelText = accountingMode === 'monthly' 
      ? `${p.split('-')[0]}년 ${p.split('-')[1]}월` 
      : `${p}년`;

    const tr = document.createElement('tr');
    tr.className = 'border-b border-gray-800 hover:bg-emerald-950/10 text-xs';
    tr.innerHTML = `
      <td class="p-3 font-semibold text-white">${labelText}</td>
      <td class="p-3 text-right">
        <span class="text-white font-medium">${d.sales.toLocaleString()}원</span>
        <span class="block text-[10px] text-slate-500">수금: ${d.collected.toLocaleString()} / 미수: ${d.uncollected.toLocaleString()}</span>
      </td>
      <td class="p-3 text-right">
        <span class="text-white font-medium">${d.labor.toLocaleString()}원</span>
        <span class="block text-[10px] text-slate-500">지급: ${d.paidLabor.toLocaleString()} / 미지급: ${d.unpaidLabor.toLocaleString()}</span>
      </td>
      <td class="p-3 text-right text-rose-400 font-medium">${d.expenses.toLocaleString()}원</td>
      <td class="p-3 text-right font-bold ${netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}">${netProfit.toLocaleString()}원</td>
    `;
    tableBody.appendChild(tr);
  });

  // 3) 그래프(차트) 렌더링
  if (window.accountingChartInstance) {
    window.accountingChartInstance.destroy();
  }

  if (typeof Chart !== 'undefined') {
    const ctx = chartCanvas.getContext('2d');
    window.accountingChartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: chartLabels,
        datasets: [
          {
            label: '총 매출',
            data: salesData,
            backgroundColor: 'rgba(16, 185, 129, 0.65)',
            borderColor: '#10b981',
            borderWidth: 1.5,
            borderRadius: 4
          },
          {
            label: '총 지출 (인건비+농자재)',
            data: costsData,
            backgroundColor: 'rgba(244, 63, 94, 0.65)',
            borderColor: '#f43f5e',
            borderWidth: 1.5,
            borderRadius: 4
          },
          {
            label: '예상 순이익',
            data: profitData,
            type: 'line',
            borderColor: '#fbbf24',
            backgroundColor: '#fbbf24',
            borderWidth: 2.5,
            tension: 0.35,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: '#94a3b8',
              font: { size: 11 }
            }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                return context.dataset.label + ': ' + context.raw.toLocaleString() + '원';
              }
            }
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: { color: '#94a3b8', font: { size: 10 } }
          },
          y: {
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: {
              color: '#94a3b8',
              font: { size: 10 },
              callback: function(val) {
                return (val / 10000).toLocaleString() + '만원';
              }
            }
          }
        }
      }
    });
  }
};
