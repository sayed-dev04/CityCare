
function reportPage(){
  return welcome('Submit a New City Problem', 'Selecting a category automatically assigns the designated department.') +
    panel('Problem Report Form', 'Citizen Portal', `
      <form id="reportForm" onsubmit="submitReport(event)">
        <div class="form-grid">
          <div class="field full">
            <label>Problem Title</label>
            <input name="title" required placeholder="e.g. Damaged Asphalt near School Gate">
          </div>
          <div class="field">
            <label>Category (Citizen Selects)</label>
            <select name="category" id="citizenCategory" onchange="updateAutoDept()">
              <option value="Road Maintenance">Road Maintenance</option>
              <option value="Drainage">Drainage</option>
              <option value="Electricity">Electricity</option>
              <option value="Waste Management">Waste Management</option>
            </select>
          </div>
          <div class="field">
            <label>Location / Landmark</label>
            <input name="location" required placeholder="Area, street name or landmark">
          </div>
          <div class="field full">
            <div class="notice" id="autoDeptNotice" style="margin:0">
              <b>System Auto-Selected Department:</b> Road Maintenance Department
            </div>
          </div>
          <div class="field full">
            <label>Description</label>
            <textarea name="desc" required placeholder="Provide clear details of the problem..."></textarea>
          </div>
        </div>
        <div class="actions" style="margin-top:16px">
          <button class="btn" type="submit"><i class="fa-solid fa-paper-plane"></i> Submit Complaint</button>
          <button class="btn light" type="reset">Clear Form</button>
        </div>
      </form>
    `);
}

function updateAutoDept(){
  const cat = document.getElementById('citizenCategory').value;
  const dept = categoryToDept[cat] || 'General Department';
  const el = document.getElementById('autoDeptNotice');
  if(el) el.innerHTML = `<b>System Auto-Selected Department:</b> ${dept}`;
}

function submitReport(e){
  e.preventDefault();
  const f = new FormData(e.target);
  const cat = f.get('category');
  const dept = categoryToDept[cat] || 'General Department';
  const c = {
    id: nextId++,
    title: f.get('title'),
    category: cat,
    location: f.get('location'),
    desc: f.get('desc'),
    status: 'Submitted',
    department: dept,
    workerNames: [],
    priority: 'Medium',
    date: 'Just now',
    workReport: '',
    history: [['Submitted', 'Citizen submitted complaint with category: ' + cat]]
  };
  complaints.push(c);
  notifications.unshift(`Your complaint #${c.id} has been submitted.`);
  toast(`Complaint #${c.id} submitted to ${dept}!`);
  go('My Complaints');
}

function ticket(c, buttons = ''){
  const wStr = formatWorkers(c.workerNames);
  const rejectReasonHtml = (c.status === 'Rejected' && c.rejectReason)
    ? `<p style="margin-top:6px;color:var(--red)"><b>Rejection Reason:</b> ${c.rejectReason}</p>` : '';
  const prioCls = c.priority === 'High' ? 'high' : c.priority === 'Medium' ? 'medium' : 'low';
  return `<div class="ticket">
    <div class="ticket-top">
      <div>
        <h4>#${c.id} · ${c.title}</h4>
        <p>${c.category} (${c.department}) · ${c.location}</p>
      </div>
      ${statusBadge(c.status)}
    </div>
    <p style="margin-top:8px">${c.desc}</p>
    ${rejectReasonHtml}
    <div class="actions">
      <span class="status ${prioCls}">Priority: ${c.priority || 'Not set'}</span>
      ${c.workerNames && c.workerNames.length ? `<span style="font-size:11.5px;color:var(--ink)"><b>Assigned Workers:</b> ${wStr}</span>` : ''}
    </div>
    <div class="actions">
      ${buttons}
      <button type="button" class="btn small secondary" onclick="details(${c.id})"><i class="fa-solid fa-eye"></i> View Details</button>
    </div>
  </div>`;
}

function complaintsPage(){
  const isAdmin = role === 'Admin';
  const list = complaints.slice().reverse().map(c => {
    let b = '';
    if(isAdmin && c.status === 'Submitted'){
      b = `<button type="button" class="btn small teal" onclick="openAdminModal(${c.id})"><i class="fa-solid fa-check"></i> Verify & Approve</button>
           <button type="button" class="btn small danger" onclick="openRejectModal(${c.id})"><i class="fa-solid fa-xmark"></i> Reject</button>`;
    }
    if(!isAdmin && c.status === 'Submitted'){
      b = `<button type="button" class="btn small danger" onclick="confirmDelete(${c.id})"><i class="fa-solid fa-trash"></i> Delete</button>`;
    }
    if(!isAdmin && c.status === 'Rejected'){
      b = `<button type="button" class="btn small amber" onclick="openUpdateModal(${c.id})"><i class="fa-solid fa-pen"></i> Update Complaint</button>
           <button type="button" class="btn small secondary" onclick="acknowledgeReject(${c.id})">OK</button>`;
    }
    const citizenIssueUpdate = (!isAdmin && c.workerIssue && c.workerIssue.stage === 'Citizen Notified')
      ? `<div class="issue-card"><b><i class="fa-solid fa-circle-info"></i> Work Update from CityCare</b><p>${c.workerIssue.adminMessage}</p></div>` : '';
    return citizenIssueUpdate + ticket(c, b);
  }).join('');

  const blockedIssues = isAdmin ? complaints.filter(c => c.workerIssue && c.workerIssue.stage === 'Sent to Admin') : [];
  const issuePanel = blockedIssues.length ? panel(
    '<i class="fa-solid fa-triangle-exclamation" style="color:var(--amber)"></i> Field Work Alerts',
    'Department-raised field problems. Review the reason and update citizens about the delay or inability to complete the work.',
    blockedIssues.map(c => `<div class="issue-card">
      <b>Complaint #${c.id} · ${c.title}</b>
      <p><b>Department:</b> ${c.department}</p>
      <p><b>Field issue:</b> ${c.workerIssue.reason}</p>
      <p><b>Work status:</b> ${c.workerIssue.impact}</p>
      <p><b>Department note:</b> ${c.workerIssue.note || 'Not provided'}</p>
      <div class="actions"><button type="button" class="btn small" onclick="notifyCitizenAboutIssue(${c.id})"><i class="fa-solid fa-paper-plane"></i> Notify Citizen</button></div>
    </div>`).join(''),
    `<span class="status pending">${blockedIssues.length} Need Attention</span>`
  ) : '';

  return welcome(
    isAdmin ? 'Complaint Approvals & Field Alerts' : 'My Complaints',
    isAdmin ? 'Verify descriptions, update categories if misclassified, set priority levels, or reject with feedback.' : 'Track live status updates, edit rejected complaints, or delete pending reports.',
    !isAdmin ? `<button type="button" class="btn" onclick="go('Report a Problem')"><i class="fa-solid fa-plus"></i> Report a Problem</button>` : ''
  ) + issuePanel + panel('Complaint Record Management', `${complaints.length} Total Records`, list || '<div class="empty">No complaints recorded yet.</div>');
}

function confirmDelete(id){
  showModal(
    'Confirm Deletion',
    `<p style="font-size:13px">Are you sure you want to delete complaint #${id}? This action cannot be undone.</p>`,
    `<button type="button" class="btn danger" onclick="deleteComplaint(${id})">Yes, Delete</button>
     <button type="button" class="btn light" onclick="closeModal()">Cancel</button>`
  );
}

function deleteComplaint(id){
  complaints = complaints.filter(x => x.id !== id);
  notifications.unshift(`Complaint #${id} was deleted.`);
  closeModal();
  render();
  toast(`Complaint #${id} deleted.`);
}

function acknowledgeReject(id){
  notifications.unshift(`Citizen acknowledged rejection of complaint #${id}.`);
  render();
  toast('Rejection acknowledged.');
}

function details(id){
  const c = find(id);
  if(!c) return;
  const wStr = formatWorkers(c.workerNames);
  const rejectReasonHtml = (c.status === 'Rejected' && c.rejectReason)
    ? `<p style="margin-top:6px;color:var(--red)"><b>Rejection Reason:</b> ${c.rejectReason}</p>` : '';
  const hist = c.history.map(h => `<div class="event"><b>${h[0]}</b><span>${h[1]}</span></div>`).join('');

  showModal(
    `Complaint #${c.id} Details`,
    `<h3 style="margin:0 0 4px;color:var(--navy)">${c.title}</h3>
     <p class="muted" style="margin:0 0 10px;font-size:12px">${c.category} · ${c.location}</p>
     <p style="font-size:12.5px">${c.desc}</p>
     ${rejectReasonHtml}
     ${c.workReport ? `<div class="notice" style="margin-top:10px;background:#eefaf6;border-color:#bfe8da"><b>Worker Completion Summary:</b><br>${c.workReport}</div>` : ''}
     <div class="form-grid" style="margin-top:12px">
       <div class="notice" style="margin:0"><small>Department</small><br><b>${c.department}</b></div>
       <div class="notice" style="margin:0"><small>Assigned Workers</small><br><b>${wStr}</b></div>
       <div class="notice" style="margin:0"><small>Priority</small><br><b>${c.priority || 'Medium'}</b></div>
       <div class="notice" style="margin:0"><small>Status</small><br><b>${c.status}</b></div>
     </div>
     <h4 style="font-size:13px;margin:16px 0 8px;color:var(--navy)">Activity Timeline</h4>
     <div class="timeline" style="max-height:190px;overflow-y:auto">${hist}</div>`,
    `<button type="button" class="btn secondary" onclick="closeModal()">Close</button>`
  );
}

function requestsPage(){
  if(role === 'Citizen'){
    const myReqRows = requests.map(r => row([`<b>${r.title}</b><br>${r.id}`, r.type, r.area, statusBadge(r.status)]));
    return welcome(
      'Citizen Help Requests',
      'Submit work or community support requests for Admin approval.',
      `<button type="button" class="btn" onclick="openExtraForm('citizenReq')"><i class="fa-solid fa-plus"></i> Request Work / Support</button>`
    ) +
    panel('My Submitted Requests Status', 'Admin approval tracking', table(['Request Title', 'Type', 'Area', 'Status'], myReqRows));
  }

  const adminReqRows = requests.map((r, k) => row([
    `<b>${r.title}</b><br>${r.id}`,
    r.type,
    r.area,
    statusBadge(r.status),
    r.status === 'Pending Admin Review'
      ? `<button type="button" class="btn small teal" onclick="approveCitizenReq(${k})">Approve</button> <button type="button" class="btn small danger" onclick="rejectCitizenReq(${k})">Reject</button>`
      : statusBadge(r.status)
  ]));

  return welcome('Citizen Help Requests Management', 'Review citizen work and support requests.') +
    panel('Submitted Citizen Requests', 'Approve or reject citizen requests', table(['Request Title', 'Type', 'Area', 'Status', 'Action'], adminReqRows));
}

function submitCitizenReq(){
  const f = readModal();
  if(!f.title) return;
  requests.unshift({ id: 'RQ-' + (400 + requests.length + 1), title: f.title, type: f.type || 'Work Request', area: f.area, status: 'Pending Admin Review' });
  closeModal(); render(); toast('Request submitted for Admin review!');
}
