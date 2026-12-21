
function tasksPage(){
  const complaintList = complaints.filter(c => ['Assigned', 'In Progress', 'Completed', 'On Hold'].includes(c.status));

  const activeFundTasks = fundTasks.filter(t => ['Assigned', 'In Progress', 'Completed', 'On Hold'].includes(t.status));

  const body = complaintList.map(c => {
    let controls = '';
    if(c.status === 'On Hold'){
      controls = `<div class="issue-card" style="width:100%">
        <b><i class="fa-solid fa-hand"></i> STOP WORK — WAITING</b>
        <p>${c.workerIssue && c.workerIssue.workerInstruction ? c.workerIssue.workerInstruction : 'Your Department Head has been notified. Do not start, continue, or mark this task complete until you receive an update.'}</p>
        <span class="status pending">Waiting for Department/Admin</span>
      </div>`;
    } else if(c.status === 'Assigned'){
      controls = `<button type="button" class="btn small" onclick="workerUpdate(${c.id})">Start Task</button>
                  <button type="button" class="btn small amber" onclick="openWorkerIssueModal(${c.id})">Report Site Problem</button>`;
    } else if(c.needsRework){
      controls = `<button type="button" class="btn small amber" onclick="workerUpdate(${c.id})">Start Rework</button>
                  <button type="button" class="btn small amber" onclick="openWorkerIssueModal(${c.id})">Report Site Problem</button>`;
    } else if(c.status === 'In Progress'){
      controls = `<button type="button" class="btn small teal" onclick="openCompleteWorkModal(${c.id})"><i class="fa-solid fa-paper-plane"></i> Send to Supervisor</button>
                  <button type="button" class="btn small amber" onclick="openWorkerIssueModal(${c.id})">Report Site Problem</button>`;
    }

    const extra = c.status === 'Completed'
      ? '<p style="margin-top:8px"><span class="status pending">Sent to Supervisor (Pending Verification)</span></p>'
      : c.needsRework
        ? `<p style="margin-top:8px"><span class="status rejected">Rejected by Supervisor — Sent back to Worker${c.supervisorRemark ? ': ' + c.supervisorRemark : ''}</span></p>`
        : '';

    return ticket(c, controls).replace('<div class="actions">', `${extra}<div class="actions">`);
  }).join('');

  const fundBody = activeFundTasks.map(t => {
    let fControls = '';
    if(t.status === 'Assigned'){
      fControls = `<button type="button" class="btn small" onclick="startFundTaskWorker('${t.id}')">Start Relief Task</button>`;
    } else if(t.status === 'In Progress'){
      fControls = `<button type="button" class="btn small teal" onclick="openFundTaskSubmitModal('${t.id}')"><i class="fa-solid fa-paper-plane"></i> Submit & Send to Supervisor</button>`;
    }
    const reworkNote = t.needsRework
      ? `<p style="margin-top:8px"><span class="status rejected">Rejected by Supervisor — Sent back to Worker${t.supervisorRemark ? ': ' + t.supervisorRemark : ''}</span></p>`
      : (t.status === 'Completed' ? '<p style="margin-top:8px"><span class="status pending">Sent to Supervisor (Pending Verification)</span></p>' : '');

    return `<div class="ticket">
      <div class="ticket-top">
        <div>
          <h4>${t.id} · ${t.title} <span class="tag" style="margin-left:6px;color:var(--teal);font-size:10px;font-weight:800">[FUND / DONATION RELIEF]</span></h4>
          <p>Fund: ${t.fundId} · Location: ${t.location} · Budget/Spent: BDT ${Number(t.spentAmount || 0).toLocaleString()}</p>
        </div>
        ${statusBadge(t.status)}
      </div>
      <p style="margin-top:8px">${t.details}</p>
      <p style="margin-top:6px;font-size:11.5px;color:var(--ink)"><b>Assigned Workers:</b> ${formatWorkers(t.workers)} · <b>Breakdown:</b> ${t.itemBreakdown || 'Relief items'}</p>
      ${reworkNote}
      <div class="actions">${fControls}</div>
    </div>`;
  }).join('');

  return welcome('Field Worker Workspace', 'Carry out assigned complaint and donation/fund relief tasks, submit work to supervisors, or report site obstacles.') +
    panel('Assigned Complaint Field Tasks', 'Active Complaint Tasks', body || '<div class="empty">No complaint tasks assigned right now.</div>') +
    panel('Assigned Donation / Fund Relief Tasks', 'Relief & fund tasks assigned by Department', fundBody || '<div class="empty">No donation/fund tasks assigned right now.</div>');
}

function startFundTaskWorker(taskId){
  const t = fundTasks.find(x => x.id === taskId);
  if(!t) return;
  t.status = 'In Progress';
  t.needsRework = false;
  notifications.unshift(`Worker started fund relief task ${t.id} (${t.title}).`);
  render();
  toast(`Started relief task ${t.id}!`);
}

function parseExpenseItems(t){
  if(Array.isArray(t.expenseItems) && t.expenseItems.length){
    return t.expenseItems.map(x => ({ item: x.item || '', amount: Number(x.amount || 0) }));
  }
  if(t.itemBreakdown){
    const parts = t.itemBreakdown.split('+').map(s => s.trim()).filter(Boolean);
    const parsed = parts.map(p => {
      const m = p.match(/^(.*?)\s*\(\s*BDT\s*([0-9,]+)\s*\)$/i);
      if(m) return { item: m[1].trim(), amount: Number(m[2].replace(/,/g, '')) };
      return { item: p, amount: 0 };
    });
    if(parsed.length) return parsed;
  }
  return [{ item: '', amount: 0 }];
}

function renderExpenseRowsHtml(items){
  return items.map((rowItem, idx) => `
    <div class="expense-item-row" style="display:grid;grid-template-columns:1.6fr 1fr auto;gap:8px;margin-bottom:8px;align-items:center">
      <input type="text" class="exp-item-name" value="${String(rowItem.item || '').replace(/"/g, '&quot;')}" placeholder="Item / Expense description (e.g. 60 Fleece Blankets)" required>
      <input type="number" class="exp-item-cost" value="${rowItem.amount || ''}" min="0" step="1" placeholder="Cost (BDT)" oninput="recalcWorkerReceiptTotal()" required>
      <button type="button" class="btn small danger" title="Remove row" onclick="removeExpenseRow(this)"><i class="fa-solid fa-trash"></i></button>
    </div>
  `).join('');
}

function addExpenseRow(){
  const container = document.getElementById('expenseItemsList');
  if(!container) return;
  const div = document.createElement('div');
  div.innerHTML = renderExpenseRowsHtml([{ item: '', amount: '' }]).trim();
  container.appendChild(div.firstElementChild);
  recalcWorkerReceiptTotal();
}

function removeExpenseRow(btn){
  const container = document.getElementById('expenseItemsList');
  if(!container) return;
  if(container.querySelectorAll('.expense-item-row').length <= 1){
    toast('At least one itemized expense entry is required.');
    return;
  }
  btn.closest('.expense-item-row').remove();
  recalcWorkerReceiptTotal();
}

function recalcWorkerReceiptTotal(){
  const costs = [...document.querySelectorAll('#expenseItemsList .exp-item-cost')];
  const total = costs.reduce((sum, el) => sum + Math.max(0, Number(el.value || 0)), 0);
  const autoBox = document.getElementById('autoCalculatedSpentDisplay');
  const receiptSpentEl = document.getElementById('liveReceiptSpent');
  const receiptRemainEl = document.getElementById('liveReceiptRemaining');
  const receiptExtraEl = document.getElementById('liveReceiptExtra');
  const budgetEl = document.getElementById('liveReceiptBudget');
  const budget = budgetEl ? Number(budgetEl.dataset.budget || 0) : 0;
  const remain = Math.max(0, budget - total);
  const extra = Math.max(0, total - budget);
  if(autoBox) autoBox.textContent = 'BDT ' + total.toLocaleString();
  if(receiptSpentEl) receiptSpentEl.textContent = 'BDT ' + total.toLocaleString();
  if(receiptRemainEl) receiptRemainEl.textContent = 'BDT ' + remain.toLocaleString();
  if(receiptExtraEl) receiptExtraEl.textContent = 'BDT ' + extra.toLocaleString();
}

function openFundTaskSubmitModal(taskId){
  const t = fundTasks.find(x => x.id === taskId);
  if(!t) return;
  const fp = fundPosts.find(f => f.id === t.fundId);
  const availableBudget = fp ? Number(fp.collected || 0) : Number(t.allocatedBudget || 0);
  const items = parseExpenseItems(t);
  const initialTotal = items.reduce((s, x) => s + Math.max(0, Number(x.amount || 0)), 0);
  const initialRemain = Math.max(0, availableBudget - initialTotal);
  const initialExtra = Math.max(0, initialTotal - availableBudget);

  showModal(
    `Submit Fund Relief Receipt to Supervisor (${t.id})`,
    `<form onsubmit="submitFundTaskWorker(event, '${taskId}')">
      <div class="form-grid">
        <div class="field">
          <label>Voucher / Receipt Ref</label>
          <input name="voucher" value="${t.voucherRef || 'VCH-2026'}" required>
        </div>
        <div class="field">
          <label>Auto-Calculated Total Khoros (Spent)</label>
          <div id="autoCalculatedSpentDisplay" style="padding:9px 11px;border-radius:8px;background:#eefaf6;border:1px solid #bfe8da;color:var(--green);font-weight:800;font-size:13px">BDT ${initialTotal.toLocaleString()}</div>
        </div>
        <div class="field full">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <label style="margin:0">Itemized Expenses Breakdown List (Auto-calculates receipt total)</label>
            <button type="button" class="btn small secondary" onclick="addExpenseRow()"><i class="fa-solid fa-plus"></i> Add Expense Item</button>
          </div>
          <div id="expenseItemsList">${renderExpenseRowsHtml(items)}</div>
        </div>
        <div class="field full">
          <div class="receipt" style="padding:12px">
            <h3 style="font-size:13px;margin-bottom:6px"><span><i class="fa-solid fa-calculator" style="color:var(--teal)"></i> Live Auto-Calculated Receipt Preview</span><span class="status published">Auto-Synced</span></h3>
            <div class="receipt-row"><span>Fund Campaign</span><b>${t.title} (${t.fundId})</b></div>
            <div class="receipt-row"><span>Total Fund Collected</span><b id="liveReceiptBudget" data-budget="${availableBudget}">BDT ${availableBudget.toLocaleString()}</b></div>
            <div class="receipt-row"><span>Total Expense (Auto-Calculated Khoros)</span><b id="liveReceiptSpent" style="color:var(--red)">BDT ${initialTotal.toLocaleString()}</b></div>
            <div class="receipt-row"><span>Remaining Fund Balance</span><b id="liveReceiptRemaining" style="color:var(--green)">BDT ${initialRemain.toLocaleString()}</b></div>
            <div class="receipt-row"><span>Extra Khoros (Over Collected)</span><b id="liveReceiptExtra" style="color:var(--amber)">BDT ${initialExtra.toLocaleString()}</b></div>
          </div>
        </div>
        <div class="field full">
          <label>Distribution & Receipt Evidence</label>
          <textarea name="evidence" required>${t.evidence || ''}</textarea>
        </div>
      </div>
      <div class="form-actions">
        <button type="button" class="btn light" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn teal"><i class="fa-solid fa-paper-plane"></i> Send Receipt to Supervisor</button>
      </div>
    </form>`
  );
}

function submitFundTaskWorker(e, taskId){
  e.preventDefault();
  const f = new FormData(e.target);
  const t = fundTasks.find(x => x.id === taskId);
  if(!t) return;
  const rows = [...document.querySelectorAll('#expenseItemsList .expense-item-row')];
  const parsedItems = [];
  rows.forEach(r => {
    const name = r.querySelector('.exp-item-name').value.trim();
    const amt = Math.max(0, Number(r.querySelector('.exp-item-cost').value || 0));
    if(name) parsedItems.push({ item: name, amount: amt });
  });
  if(!parsedItems.length){
    toast('Please enter at least one itemized expense item.');
    return;
  }
  const autoSpent = parsedItems.reduce((sum, x) => sum + x.amount, 0);
  t.expenseItems = parsedItems;
  t.spentAmount = autoSpent;
  t.voucherRef = f.get('voucher').trim();
  t.itemBreakdown = parsedItems.map(x => `${x.item} (BDT ${x.amount.toLocaleString()})`).join(' + ');
  t.evidence = f.get('evidence').trim();
  t.status = 'Completed';
  t.needsRework = false;
  const fp = fundPosts.find(x => x.id === t.fundId);
  if(fp && autoSpent > Number(fp.collected || 0)){
    const extraAmt = autoSpent - Number(fp.collected || 0);
    notifications.unshift(`Extra Khoros of BDT ${extraAmt.toLocaleString()} recorded on ${t.id} (${fp.title}) — remaining balance can be used to cover it if desired.`);
  }
  notifications.unshift(`Worker submitted itemized expense receipt (BDT ${autoSpent.toLocaleString()}) for ${t.id} to Supervisor.`);
  closeModal();
  render();
  toast(`Receipt auto-calculated (BDT ${autoSpent.toLocaleString()}) & sent to Supervisor!`);
}

function workerUpdate(id){
  const c = find(id);
  if(!c || c.status === 'On Hold' || c.workerIssue){
    showWarningModal('STOP WORK: This task is waiting for Department/Admin instructions. You cannot start or complete it now.');
    return;
  }
  if(c.status === 'Assigned'){
    addHistory(c, 'In Progress', 'Field worker started work');
    toast(`Task #${id} started.`);
  } else if(c.needsRework){
    c.needsRework = false;
    addHistory(c, 'In Progress', 'Field workers started rework after Supervisor rejection');
    toast(`Rework started on #${id}.`);
  }
  render();
}

function openCompleteWorkModal(id){
  const c = find(id);
  if(!c || c.status === 'On Hold' || c.workerIssue){
    showWarningModal('STOP WORK: This task is waiting for Department/Admin instructions.');
    return;
  }
  showModal(
    `Submit Completed Work to Supervisor (#${c.id})`,
    `<p style="font-size:12.5px;color:var(--muted);margin-top:0">Provide details of what actions were performed on site so the Supervisor can inspect and verify.</p>
     <form onsubmit="submitWorkerCompletion(event, ${id})">
       <div class="field full">
         <label>Work Performed & Site Summary</label>
         <textarea name="workReport" required placeholder="Describe exact repairs, replacements, or cleanup completed by ${formatWorkers(c.workerNames)}...">${c.workReport || ''}</textarea>
       </div>
       <div class="form-actions">
         <button type="button" class="btn light" onclick="closeModal()">Cancel</button>
         <button type="submit" class="btn teal"><i class="fa-solid fa-check"></i> Submit to Supervisor</button>
       </div>
     </form>`
  );
}

function submitWorkerCompletion(e, id){
  e.preventDefault();
  const f = new FormData(e.target);
  const c = find(id);
  if(!c) return;
  c.workReport = f.get('workReport').trim();
  c.needsRework = false;
  addHistory(c, 'Completed', `Worker (${formatWorkers(c.workerNames)}) finished work: "${c.workReport}" and sent to Supervisor`);
  closeModal();
  render();
  toast(`Task #${id} sent to Supervisor with work report!`);
}

function openWorkerIssueModal(id){
  const c = find(id);
  if(!c || c.status === 'On Hold' || c.workerIssue){
    showWarningModal('This task already has an unresolved field issue. Work is stopped and you must wait for the Department Head update.');
    return;
  }
  showModal(
    '<i class="fa-solid fa-triangle-exclamation" style="color:var(--amber)"></i> Report a Site Problem',
    `<p style="font-size:12.5px;color:var(--muted);margin-top:0">Work cannot proceed normally? Send the reason to your Department Head. The department will review it and forward it to Admin.</p>
     <form onsubmit="submitWorkerIssue(event, ${id})">
       <div class="form-grid">
         <div class="field full">
           <label>Problem Type</label>
           <select name="issueReason" required>
             <option value="">Select a reason</option>
             <option>Reported problem not found at the location</option>
             <option>Road is not damaged / repair is not required</option>
             <option>No damaged or exposed electrical wire found</option>
             <option>Work location is inaccessible</option>
             <option>Citizen / site representative is not cooperating</option>
             <option>Required materials or equipment are unavailable</option>
             <option>Safety risk prevents the work</option>
             <option>Other site-related problem</option>
           </select>
         </div>
         <div class="field full">
           <label>What is the impact?</label>
           <select name="issueImpact" required>
             <option value="">Select impact</option>
             <option>Work cannot be started</option>
             <option>Work has started but cannot continue</option>
             <option>Work will take significantly longer</option>
             <option>Site visit completed; no work is required</option>
           </select>
         </div>
         <div class="field full">
           <label>Additional details</label>
           <textarea name="issueNote" rows="3" placeholder="Explain what you found at the site..."></textarea>
         </div>
       </div>
       <div class="form-actions">
         <button type="button" class="btn light" onclick="closeModal()">Cancel</button>
         <button type="submit" class="btn">Send to Department</button>
       </div>
     </form>`
  );
}

function submitWorkerIssue(e, id){
  e.preventDefault();
  const f = new FormData(e.target);
  const c = find(id);
  if(!c || c.status === 'On Hold' || c.workerIssue){
    closeModal();
    showWarningModal('A field issue is already under review. You cannot submit the same task again.');
    return;
  }
  c.workerIssue = {
    reason: f.get('issueReason'),
    impact: f.get('issueImpact'),
    note: f.get('issueNote').trim(),
    stage: 'Sent to Department'
  };
  c.status = 'On Hold';
  c.history.push(['On Hold', `Worker reported: ${c.workerIssue.reason}. ${c.workerIssue.impact}. Task paused for department review.`]);
  notifications.unshift(`Field worker reported a site problem for complaint #${id}. Department review required.`);
  closeModal();
  render();
  toast(`Site problem reported for #${id}. Task placed ON HOLD.`);
}

function verifyPage(){
  const list = complaints.filter(c => c.status === 'Completed');
  const body = list.map(c => ticket(
    c,
    `<button type="button" class="btn small teal" onclick="openComplaintSupervisionModal(${c.id})"><i class="fa-solid fa-clipboard-check"></i> Inspect & Verify Work</button>`
  )).join('');

  return welcome('Supervisor Verification Workspace', 'Inspect full complaint details, assigned workers, and work logs before giving Approved or Rejected result.') +
    panel('Quality Audit Queue', 'Completed complaints waiting for Supervisor inspection', body || '<div class="empty">No completed tasks waiting for verification.</div>');
}

function openComplaintSupervisionModal(id){
  const c = find(id);
  if(!c) return;
  const wStr = formatWorkers(c.workerNames);
  const stepsHtml = c.history.map(h => `<div class="event"><b>${h[0]}</b><span>${h[1]}</span></div>`).join('');

  showModal(
    `Supervisor Inspection & Verification (#${c.id})`,
    `<div class="receipt" style="margin-bottom:14px">
      <h3><span><i class="fa-solid fa-magnifying-glass-chart" style="color:var(--teal)"></i> Work Supervision Sheet</span><span class="status pending">Awaiting Verdict</span></h3>
      <div class="receipt-row"><span>Complaint ID & Title</span><b>#${c.id} · ${c.title}</b></div>
      <div class="receipt-row"><span>Category & Department</span><b>${c.category} (${c.department})</b></div>
      <div class="receipt-row"><span>Site Location</span><b>${c.location}</b></div>
      <div class="receipt-row"><span>Original Problem</span><b>${c.desc}</b></div>
      <div class="receipt-row"><span>Workers Who Executed</span><b style="color:var(--blue)">${wStr}</b></div>
      <div class="receipt-row"><span>Actions Performed</span><b style="color:var(--green)">${c.workReport || 'Field repair & site resolution completed by ' + wStr}</b></div>
    </div>
    <h4 style="font-size:12.5px;margin:10px 0 6px;color:var(--navy)">Execution & Step-by-Step Timeline</h4>
    <div class="timeline" style="max-height:140px;overflow-y:auto;margin-bottom:12px">${stepsHtml}</div>
    <div class="field full">
      <label>Supervisor Inspection Remarks (Required if Rejecting)</label>
      <textarea id="m_supRemark" rows="2" placeholder="Write inspection comments or reason if rejecting to send back to Worker..."></textarea>
    </div>`,
    `<button type="button" class="btn light" onclick="closeModal()">Cancel</button>
     <button type="button" class="btn danger" onclick="rejectComplaintWork(${c.id})"><i class="fa-solid fa-xmark"></i> Reject & Send to Worker</button>
     <button type="button" class="btn teal" onclick="approveComplaintWork(${c.id})"><i class="fa-solid fa-check-double"></i> Approve Work</button>`
  );
}

function approveComplaintWork(id){
  const c = find(id);
  if(!c) return;
  const remarkEl = document.getElementById('m_supRemark');
  const remark = remarkEl && remarkEl.value.trim() ? ` (${remarkEl.value.trim()})` : '';
  c.needsRework = false;
  c.supervisorRemark = remarkEl ? remarkEl.value.trim() : '';
  addHistory(c, 'Resolved', `Supervisor inspected work by ${formatWorkers(c.workerNames)} and APPROVED resolution${remark}`);
  closeModal();
  render();
  toast(`Complaint #${id} APPROVED & Resolved!`);
}

// Change 2: When Supervisor rejects, send it directly back to the Field Worker

function rejectComplaintWork(id){
  const c = find(id);
  if(!c) return;
  const remarkEl = document.getElementById('m_supRemark');
  const remark = remarkEl ? remarkEl.value.trim() : '';
  if(!remark){
    toast('Please write a reason in Supervisor Remarks before rejecting!');
    return;
  }
  c.needsRework = true;
  c.supervisorRemark = remark;
  addHistory(c, 'In Progress', `Supervisor REJECTED work & sent back to Worker (${formatWorkers(c.workerNames)}). Reason: ${remark}`);
  closeModal();
  render();
  toast(`Complaint #${id} REJECTED and sent back to Field Worker!`);
}

function supervisorFundVerifyPage(){
  const rows = fundTasks.map((t, i) => row([
    `<b>${t.id}</b><br>${t.title}`,
    t.location,
    formatWorkers(t.workers),
    `BDT ${Number(t.spentAmount || 0).toLocaleString()}`,
    statusBadge(t.status),
    t.status === 'Completed'
      ? `<button type="button" class="btn small teal" onclick="openFundReceiptModal(${i})"><i class="fa-solid fa-receipt"></i> Inspect Receipt & Verify</button>`
      : `<button type="button" class="btn small secondary" onclick="openFundReceiptModal(${i})"><i class="fa-solid fa-eye"></i> View Receipt</button>`
  ]));
  return welcome('Supervisor Fund & Relief Item Verification', 'Inspect the complete expense receipt, worker roster, and item breakdown before giving Approved or Rejected verdict.') +
    panel('Relief Tasks & Expense Audits', 'Verify cash/item distribution receipts', table(['Task ID & Title', 'Location', 'Assigned Worker(s)', 'Total Spent', 'Status', 'Action'], rows));
}

function formatBreakdownListHtml(t){
  const items = parseExpenseItems(t);
  if(items.length && (items.length > 1 || items[0].amount > 0)){
    return `<ul style="margin:4px 0 0;padding-left:18px;text-align:left">` +
      items.map(x => `<li style="margin:2px 0"><b>${x.item}</b>${x.amount > 0 ? ` — BDT ${Number(x.amount).toLocaleString()}` : ''}</li>`).join('') +
      `</ul>`;
  }
  return t.itemBreakdown || 'Verified field distribution items';
}

function openFundReceiptModal(i){
  const t = fundTasks[i];
  if(!t) return;
  const fp = fundPosts.find(f => f.id === t.fundId);
  const collected = fp ? Number(fp.collected) : Number(t.allocatedBudget || 0);
  const spent = Number(t.spentAmount || 0);
  const remaining = Math.max(0, collected - spent);
  const extraExp = Math.max(0, spent - collected);
  const isPending = t.status === 'Completed';

  const footer = isPending
    ? `<button type="button" class="btn light" onclick="closeModal()">Close</button>
       <button type="button" class="btn danger" onclick="reworkFundTask(${i})"><i class="fa-solid fa-xmark"></i> Reject & Send to Worker</button>
       <button type="button" class="btn teal" onclick="approveFundTask(${i})"><i class="fa-solid fa-check-double"></i> Approve Receipt</button>`
    : `<button type="button" class="btn secondary" onclick="closeModal()">Close</button>`;

  showModal(
    `Fund & Expense Verification Receipt (${t.id})`,
    `<div class="receipt">
      <h3>
        <span><i class="fa-solid fa-file-invoice-dollar" style="color:var(--teal)"></i> CityCare Official Fund Expense Receipt</span>
        ${statusBadge(t.status)}
      </h3>
      <div class="receipt-row"><span>Voucher / Audit No</span><b>${t.voucherRef || 'VCH-2026-01'}</b></div>
      <div class="receipt-row"><span>Fund Campaign</span><b>${t.title} (${t.fundId})</b></div>
      <div class="receipt-row"><span>Distribution Area</span><b>${t.location}</b></div>
      <div class="receipt-row"><span>Work / Relief Scope</span><b>${t.details}</b></div>
      <div class="receipt-row"><span>Assigned Worker(s)</span><b style="color:var(--blue)">${formatWorkers(t.workers)}</b></div>
      <div class="receipt-row"><span>Total Fund Available</span><b>BDT ${collected.toLocaleString()}</b></div>
      <div class="receipt-row"><span>Total Expense (Spent)</span><b style="color:var(--red)">BDT ${spent.toLocaleString()}</b></div>
      <div class="receipt-row"><span>Remaining Fund Balance</span><b style="color:var(--green)">BDT ${remaining.toLocaleString()}</b></div>
      ${extraExp > 0 ? `<div class="receipt-row"><span>Extra Khoros (Over Collected)</span><b style="color:var(--amber)">BDT ${extraExp.toLocaleString()}</b></div>` : ''}
      <div class="receipt-row"><span>Itemized Cost Breakdown</span><div style="text-align:right;color:var(--navy);font-weight:600">${formatBreakdownListHtml(t)}</div></div>
      <div class="receipt-row"><span>Worker Evidence Note</span><b>${t.evidence || 'Submitted'}</b></div>
      ${t.supervisorRemark ? `<div class="receipt-row"><span>Supervisor Verdict Note</span><b>${t.supervisorRemark}</b></div>` : ''}
    </div>
    ${isPending ? `<div class="field full" style="margin-top:12px"><label>Supervisor Audit Remarks (Optional for Approve, Required for Reject)</label><textarea id="m_fundRemark" rows="2" placeholder="Write audit comments or discrepancy details..."></textarea></div>` : ''}`,
    footer
  );
}

function approveFundTask(i){
  const t = fundTasks[i];
  if(!t) return;
  const rem = document.getElementById('m_fundRemark');
  t.supervisorRemark = rem && rem.value.trim() ? rem.value.trim() : 'Expense receipt and worker distribution verified.';
  t.status = 'Approved';
  t.needsRework = false;
  const fp = fundPosts.find(f => f.id === t.fundId);
  if(fp){
    const otherApprovedSpent = fundTasks
      .filter((other, idx) => idx !== i && other.fundId === fp.id && other.status === 'Approved')
      .reduce((s, x) => s + Number(x.spentAmount || 0), 0);
    fp.expense = otherApprovedSpent + Number(t.spentAmount || 0);
  }
  notifications.unshift(`Supervisor APPROVED fund expense receipt for ${t.id} (${t.title}). Available balance updated.`);
  closeModal();
  render();
  toast('Fund expense receipt APPROVED & fund balance updated!');
}

// Change 2: Rejecting a fund task sends it directly back to the Field Worker

function reworkFundTask(i){
  const t = fundTasks[i];
  if(!t) return;
  const rem = document.getElementById('m_fundRemark');
  const note = rem ? rem.value.trim() : '';
  if(!note){
    toast('Please enter a reason in Supervisor Audit Remarks before rejecting!');
    return;
  }
  t.supervisorRemark = note;
  t.status = 'In Progress';
  t.needsRework = true;
  notifications.unshift(`Supervisor REJECTED fund task ${t.id} and sent back to Worker (${formatWorkers(t.workers)}). Reason: ${note}`);
  closeModal();
  render();
  toast('Fund task REJECTED and sent back to Field Worker!');
}

function reportDiscrepancyPage(){
  const dRows = supervisorDiscrepancies.map(d => row([d.title, d.details, d.date, statusBadge('Flagged to Dept')]));
  return welcome('Supervisor Discrepancy Reporting', 'Report major cash/item/work conflicts directly to Department.') +
    panel('Flag Major Discrepancy to Dept', 'Send alert', `<button type="button" class="btn danger" onclick="openExtraForm('discrepancy')">Report Discrepancy to Dept</button>`) +
    panel('Reported Discrepancies History', 'Log', table(['Issue', 'Details', 'Date', 'Status'], dRows));
}

/* Supervisor-owned discrepancy reporting submission. */
function submitDiscrepancy(){
  const f = readModal();
  if(!f.title) return;
  supervisorDiscrepancies.unshift({ title: f.title, details: f.details, date: new Date().toLocaleDateString() });
  closeModal(); render(); toast('Discrepancy flagged to Department!');
}
