
function departmentsPage(){
  const names = ['Road Maintenance', 'Drainage', 'Electricity', 'Waste Management'];
  const queue = complaints.filter(c => ['Approved', 'Assigned', 'In Progress', 'On Hold'].includes(c.status));
  const busyMap = getBusyWorkerMap();

  const deptOptionsHtml = ALL_DEPARTMENTS.map(d => `<option value="${d}">${d}</option>`).join('');

  const staffPanel = panel(
    'Department Staff Registry',
    'Add workers with their Department, see live availability, and protect workers already assigned to active tasks',
    `<form id="workerForm" class="form-grid" onsubmit="addWorker(event)">
      <div class="field">
        <label>Field Worker Full Name</label>
        <input name="workerName" required placeholder="Enter worker full name">
      </div>
      <div class="field">
        <label>Department</label>
        <select name="workerDept" required>${deptOptionsHtml}</select>
      </div>
      <div class="field full">
        <button class="btn" type="submit"><i class="fa-solid fa-user-plus"></i> Add Worker to Department</button>
      </div>
    </form>
    <div style="margin-top:14px">
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        <button type="button" class="btn small secondary" onclick="toggleStaffListView('all')"><i class="fa-solid fa-users"></i> All Worker</button>
      </div>
      <div id="staffRegistryListBox" style="display:none;margin-top:10px"></div>
    </div>`,
    `<span class="status published">${workers.length} Workers (${Object.keys(busyMap).length} Busy)</span>`
  );

  const deptStats = `<div class="stats">${names.map((n, i) => stat(n + ' Dept', complaints.filter(c => c.category === n).length, ['fa-road', 'fa-water', 'fa-bolt', 'fa-trash'][i])).join('')}</div>`;

  const queueHtml = queue.map(c => {
    const issueAlert = c.workerIssue ? `<div class="issue-card">
      <b><i class="fa-solid fa-circle-exclamation"></i> Field issue · ${c.workerIssue.stage}</b>
      <p><b>Problem:</b> ${c.workerIssue.reason}</p>
      <p><b>Impact:</b> ${c.workerIssue.impact}</p>
      <p><b>Worker update:</b> ${c.workerIssue.note || 'No additional details'}</p>
      <p><b>Worker instruction:</b> ${c.workerIssue.workerInstruction || 'STOP WORK — Wait for Department instructions.'}</p>
      <div class="actions">
        ${c.workerIssue.stage === 'Sent to Department'
          ? `<button type="button" class="btn small" onclick="forwardIssueToAdmin(${c.id})">Forward to Admin</button>
             <button type="button" class="btn small secondary" onclick="setWorkerInstruction(${c.id}, 'STOP WORK — Do not continue until further notice.')">Notify Worker: Stop Work</button>
             <button type="button" class="btn small secondary" onclick="setWorkerInstruction(${c.id}, 'WAIT — Stay on hold while the issue is reviewed.')">Notify Worker: Wait</button>`
          : c.workerIssue.stage === 'Sent to Admin'
            ? '<span class="status pending">Waiting for Admin decision · Worker must not work</span>'
            : '<span class="status published">Citizen has been notified · Task remains on hold</span>'}
        ${c.workerIssue.stage === 'Citizen Notified'
          ? `<button type="button" class="btn small teal" onclick="resumeWorkAfterIssue(${c.id})">Resolve Issue & Resume Work</button>` : ''}
      </div>
    </div>` : '';

    const alreadyAssignedOnce = Boolean(c.everAssigned || (c.workerNames && c.workerNames.length > 0));

    const controls = (!alreadyAssignedOnce && c.status === 'Approved' && !c.workerIssue) ? `
      <div style="margin-top:10px;background:#f8fafc;padding:12px;border-radius:10px;border:1px solid var(--line);width:100%">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px">
          <p class="muted" style="margin:0;font-size:11.5px"><b>Auto-Matched Department: <span style="color:var(--navy)">${c.department}</span> — Select Available Worker(s):</b></p>
        </div>
        <div id="complaintWorkerPool_${c.id}" style="display:flex;flex-wrap:wrap;gap:8px">
          ${renderComplaintWorkerPoolHtml(c.id, c.department)}
        </div>
        <div class="actions" style="margin-top:10px">
          <button type="button" class="btn small teal" onclick="assignWorker(${c.id})"><i class="fa-solid fa-user-check"></i> Assign Worker</button>
        </div>
      </div>` : (alreadyAssignedOnce ? `<div style="margin-top:8px"><span class="status published">Assigned Once · Locked</span></div>` : '');

    return issueAlert + ticket(c, controls);
  }).join('');

  return welcome('Department Head Workspace', 'Manage department staff registry, select worker department & available workers, and escalate site obstacles.') +
    staffPanel +
    panel('Assigned Work Queue (Department Head Assigns Staff)', 'Department overview & active task queue', deptStats + (queueHtml || '<div class="empty">No complaints currently in queue.</div>'));
}

function toggleStaffListView(mode){
  const box = document.getElementById('staffRegistryListBox');
  if(!box) return;
  const currentMode = box.dataset.mode || '';
  if(box.style.display === 'block' && currentMode === mode){
    box.style.display = 'none';
    box.dataset.mode = '';
    return;
  }
  const busyMap = getBusyWorkerMap();
  if(!workers.length){
    box.innerHTML = '<span class="muted" style="font-size:12px">No workers registered.</span>';
    box.style.display = 'block';
    box.dataset.mode = mode;
    return;
  }
  if(mode === 'all'){
    box.innerHTML = `<div style="margin-bottom:6px"><b style="font-size:12px;color:var(--navy)">All Worker (${workers.length})</b></div>` +
      workers.map((w, i) => {
        const wName = getWorkerName(w);
        const wDept = getWorkerDept(w);
        const busyTask = busyMap[wName];
        const badgeHtml = busyTask
          ? `<span class="status pending" style="margin-left:4px">Assigned: ${busyTask}</span>`
          : `<span class="status approved" style="margin-left:4px">Available</span>`;
        return `<span class="worker-chip"><i class="fa-solid fa-hard-hat" style="color:var(--blue)"></i> <b>${wName}</b> <small style="color:var(--teal)">(${wDept})</small>${badgeHtml}<button type="button" class="worker-remove" title="Remove worker" onclick="removeWorker(${i})">&times;</button></span>`;
      }).join('');
  } else {
    box.innerHTML = `<div style="margin-bottom:6px"><b style="font-size:12px;color:var(--navy)">Registered Worker (${workers.length})</b></div>` +
      workers.map((w, i) => {
        const wName = getWorkerName(w);
        const wDept = getWorkerDept(w);
        return `<span class="worker-chip"><i class="fa-solid fa-id-badge" style="color:var(--teal)"></i> <b>${wName}</b> <small style="color:var(--muted)">(${wDept})</small><button type="button" class="worker-remove" title="Remove worker" onclick="removeWorker(${i})">&times;</button></span>`;
      }).join('');
  }
  box.style.display = 'block';
  box.dataset.mode = mode;
}

function addWorker(e){
  e.preventDefault();
  const fd = new FormData(e.target);
  const name = (fd.get('workerName') || '').trim();
  const dept = (fd.get('workerDept') || 'General Department').trim();
  if(name && !workers.some(w => getWorkerName(w).toLowerCase() === name.toLowerCase())){
    workers.push({ name, dept });
    notifications.unshift(`New field worker added: ${name} (${dept})`);
    render();
    toast(`Worker ${name} added to ${dept}!`);
  } else if(name){
    showWarningModal('This worker is already registered in the department staff.');
  }
}

function removeWorker(index){
  const wObj = workers[index];
  const name = getWorkerName(wObj);
  if(!name) return;
  if(isWorkerBusy(name)){
    showWarningModal(`${name} is currently assigned to an active task (${getBusyWorkerMap()[name]}). Complete that task before removing this worker.`);
    return;
  }
  workers.splice(index, 1);
  notifications.unshift(`Field worker removed from department registry: ${name}.`);
  render();
  toast(`Worker ${name} removed.`);
}

function assignWorker(id){
  const c = find(id);
  if(!c || c.everAssigned || (c.workerNames && c.workerNames.length > 0)){
    showWarningModal('This task has already been assigned once and cannot be assigned again.');
    return;
  }
  if(c.status === 'On Hold' || c.workerIssue){
    showWarningModal('This task has an unresolved field issue.');
    return;
  }
  const selEl = document.getElementById('complaintWorkerSelect_' + id);
  const selected = (selEl && selEl.value) ? [selEl.value] : [];
  if(!selected.length){
    showWarningModal('Please select at least one available field worker before assigning the task!');
    return;
  }
  const busyMap = getBusyWorkerMap();
  const conflictWorker = selected.find(wName => Boolean(busyMap[wName]));
  if(conflictWorker){
    showWarningModal(`${conflictWorker} is already assigned to another active task (${busyMap[conflictWorker]}) and cannot be assigned to another task right now.`);
    return;
  }
  c.workerNames = selected;
  c.everAssigned = true;
  c.needsRework = false;
  const formattedW = formatWorkers(selected);
  addHistory(c, 'Assigned', 'Department Head assigned workers: ' + formattedW);
  render();
  toast(`Assigned to ${formattedW}`);
}

function forwardIssueToAdmin(id){
  const c = find(id);
  if(!c || !c.workerIssue) return;
  c.workerIssue.stage = 'Sent to Admin';
  c.history.push(['Department Escalation', 'Department reviewed the field issue and forwarded it to Admin.']);
  notifications.unshift(`Department forwarded the field issue for complaint #${id} to Admin.`);
  render();
  toast(`Field issue for #${id} forwarded to Admin.`);
}

function setWorkerInstruction(id, instruction){
  const c = find(id);
  if(!c || !c.workerIssue || c.status !== 'On Hold') return;
  c.workerIssue.workerInstruction = instruction;
  c.history.push(['Worker Instruction Updated', instruction]);
  notifications.unshift(`Department instruction for worker on complaint #${id}: ${instruction}`);
  render();
  toast('Worker instruction updated.');
}

function resumeWorkAfterIssue(id){
  const c = find(id);
  if(!c || !c.workerIssue || c.workerIssue.stage !== 'Citizen Notified') return;
  c.workerIssue = null;
  c.status = 'Assigned';
  c.history.push(['Work Resumed', 'Department resolved the field issue and resumed the task for the assigned worker(s).']);
  notifications.unshift(`Complaint #${id}: field issue resolved. Work resumed; assigned worker(s) may continue.`);
  render();
  toast(`Work resumed on complaint #${id}!`);
}

function notifyCitizenAboutIssue(id){
  const c = find(id);
  if(!c || !c.workerIssue) return;
  c.workerIssue.stage = 'Citizen Notified';
  c.workerIssue.adminMessage = `Update about complaint #${id}: ${c.workerIssue.impact.toLowerCase()}. Reason: ${c.workerIssue.reason}. ${c.workerIssue.note || ''} The task is temporarily on hold while the department reviews the issue. We will update you when work can resume.`.trim();
  c.history.push(['Citizen Notified', 'Admin shared the field issue and work-delay update with the citizen.']);
  notifications.unshift(`Citizen update sent for complaint #${id}: ${c.workerIssue.impact}.`);
  render();
  toast(`Citizen notified about complaint #${id}.`);
}

function noticeRequestsPage(){
  const rows = notices.map(n => row([n.title, n.body, n.date, statusBadge(n.status)]));
  return welcome('Department Notice Requests', 'Create notices for public announcements and request Admin for publishing.', `<button type="button" class="btn" onclick="openExtraForm('deptnotice')">+ Create Notice Request</button>`) +
    panel('Notice Request Status', 'Track Admin publishing approval', table(['Notice Title', 'Details', 'Date', 'Status'], rows));
}

function deptFundPage(){
  const fRows = fundPosts.filter(f => f.dispatchedToDept).map(f => {
    const alreadyAssignedFund = fundTasks.some(t => t.fundId === f.id);
    return row([
      `<b>${f.title}</b><br>${f.id}`,
      f.purpose,
      `BDT ${Number(f.target).toLocaleString()}`,
      `BDT ${Number(f.collected).toLocaleString()}`,
      statusBadge(alreadyAssignedFund ? 'Assigned to Worker(s)' : 'Received from Admin'),
      alreadyAssignedFund
        ? '<span class="status published">Assigned Once · Locked</span>'
        : `<button type="button" class="btn small teal" onclick="createFundTaskDeptMulti('${f.id}')">Assign Worker(s) & Log Expense</button>`
    ]);
  });

  const tRows = fundTasks.map(t => row([
    t.id,
    t.title,
    t.location,
    formatWorkers(t.workers),
    `BDT ${Number(t.spentAmount || 0).toLocaleString()}`,
    statusBadge(t.status)
  ]));

  return welcome('Department Fund & Relief Task Execution', 'Receive fund details dispatched by Admin, assign workers once, and log expense receipts for Supervisor audit.') +
    panel('Received Dispatched Funds from Admin', 'Plan relief work & assign workers', table(['Fund Title', 'Purpose', 'Target BDT', 'Collected', 'Dispatch Status', 'Action'], fRows)) +
    panel('Dispatched Relief Tasks', 'Work assigned to workers', table(['Task ID', 'Relief Work Title', 'Target Area', 'Assigned Workers', 'Spent Amount', 'Status'], tRows));
}

function renderFundWorkerListHtml(deptFilter){
  const busyMap = getBusyWorkerMap();
  const list = workers.filter(w => !deptFilter || getWorkerDept(w) === deptFilter);
  const opts = `<option value="">-- Select Available ${deptFilter || ''} Worker --</option>` + list.map(w => {
    const wName = getWorkerName(w);
    const wDept = getWorkerDept(w);
    const busyTask = busyMap[wName];
    if(busyTask){
      return `<option value="${wName.replace(/"/g, '&quot;')}" disabled>${wName} (${wDept}) — Busy (${busyTask})</option>`;
    }
    return `<option value="${wName.replace(/"/g, '&quot;')}">${wName} (${wDept}) — Available</option>`;
  }).join('');

  return `<select id="m_fundWorkerSelect" style="width:100%;border:1px solid #cdd8e6;border-radius:8px;padding:8px 10px;font-size:12px;font-weight:600;background:#fff;color:var(--navy)">
    ${opts}
  </select>`;
}

function createFundTaskDeptMulti(id){
  const f = fundPosts.find(x => x.id === id);
  if(!f) return;
  if(fundTasks.some(t => t.fundId === f.id)){
    showWarningModal('This fund task has already been assigned once and cannot be assigned again.');
    return;
  }
  const autoDept = f.department || 'Community Relief Department';
  showModal(
    'Dispatch Relief Task & Expense Log to Worker(s)',
    `<div class="form-grid">
      <div class="field full"><label>Relief Work Description</label><textarea id="m_details" placeholder="e.g. Purchase 30 food packs and distribute">${f.purpose}</textarea></div>
      <div class="field"><label>Total Expense (BDT)</label><input id="m_spent" type="number" value="${f.collected || 15000}"></div>
      <div class="field"><label>Voucher / Receipt Ref</label><input id="m_voucher" value="VCH-${Math.floor(1000 + Math.random()*9000)}"></div>
      <div class="field full"><label>Itemized Cost Breakdown</label><input id="m_breakdown" placeholder="e.g. Rice & Oil packs (BDT 25,000) + Transport (BDT 2,000)"></div>
      <div class="field full">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
          <label style="margin:0">Auto-Matched Department: <span style="color:var(--navy)">${autoDept}</span> — Select Available Worker(s)</label>
        </div>
        <div id="fundTaskWorkerList">${renderFundWorkerListHtml(autoDept)}</div>
      </div>
    </div>`,
    `<button type="button" class="btn light" onclick="closeModal()">Cancel</button>
     <button type="button" class="btn teal" onclick="saveCreateFundTaskDeptMulti('${id}')">Assign to Worker(s)</button>`
  );
}

// Change 1: Assigns directly to Worker(s) with status 'Assigned' so it appears in Worker's tasks and worker gets it

function saveCreateFundTaskDeptMulti(id){
  const f = fundPosts.find(x => x.id === id);
  if(!f) return;
  if(fundTasks.some(t => t.fundId === f.id)){
    closeModal();
    showWarningModal('This fund task has already been assigned once.');
    return;
  }
  const fSelEl = document.getElementById('m_fundWorkerSelect');
  const selected = (fSelEl && fSelEl.value) ? [fSelEl.value] : [];
  if(!selected.length){ showWarningModal('Select at least 1 available worker!'); return; }
  const busyMap = getBusyWorkerMap();
  const conflictWorker = selected.find(wName => Boolean(busyMap[wName]));
  if(conflictWorker){
    showWarningModal(`${conflictWorker} is already assigned to another active task (${busyMap[conflictWorker]}) and cannot be assigned to another task right now.`);
    return;
  }
  const det = document.getElementById('m_details').value || f.purpose;
  const spent = Number(document.getElementById('m_spent').value || 0);
  const voucher = document.getElementById('m_voucher').value || 'VCH-2026';
  const breakdown = document.getElementById('m_breakdown').value || 'Relief supplies and logistics verified by field team.';
  const newTaskId = 'FT-' + (500 + fundTasks.length + 1);
  fundTasks.push({
    id: newTaskId,
    title: 'Relief: ' + f.title,
    fundId: f.id,
    location: f.location,
    workers: selected,
    status: 'Assigned',
    details: det,
    allocatedBudget: Number(f.collected || f.target),
    spentAmount: spent,
    itemBreakdown: breakdown,
    voucherRef: voucher,
    evidence: 'Relief distribution assigned to ' + formatWorkers(selected)
  });
  notifications.unshift(`Fund relief task ${newTaskId} (${f.title}) assigned to ${formatWorkers(selected)}.`);
  closeModal();
  render();
  toast(`Relief task assigned to ${formatWorkers(selected)}!`);
}

function submitDeptNotice(){
  const f = readModal();
  if(!f.title) return;
  notices.unshift({ id: 'NT-' + (notices.length + 1), title: f.title, dept: 'Department', body: f.body, date: new Date().toLocaleDateString(), status: 'Pending Admin Approval' });
  closeModal(); render(); toast('Notice request sent to Admin!');
}
