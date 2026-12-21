
function openAdminModal(id){
  const c = find(id);
  if(!c) return;
  showModal(
    `Admin Complaint Review (#${c.id})`,
    `<form id="adminForm" onsubmit="submitAdminReview(event, ${id})">
      <div class="form-grid">
        <div class="field full"><label>Title</label><input type="text" value="${c.title}" disabled style="background:#f0f4f8"></div>
        <div class="field full"><label>Location</label><input type="text" value="${c.location}" disabled style="background:#f0f4f8"></div>
        <div class="field full"><label>Description (Admin can edit/verify)</label><textarea name="desc" required>${c.desc}</textarea></div>
        <div class="field">
          <label>Category (Edit to reassign)</label>
          <select name="category" id="adminCategory" onchange="updateAdminDept()">
            <option value="Road Maintenance" ${c.category === 'Road Maintenance' ? 'selected' : ''}>Road Maintenance</option>
            <option value="Drainage" ${c.category === 'Drainage' ? 'selected' : ''}>Drainage</option>
            <option value="Electricity" ${c.category === 'Electricity' ? 'selected' : ''}>Electricity</option>
            <option value="Waste Management" ${c.category === 'Waste Management' ? 'selected' : ''}>Waste Management</option>
          </select>
        </div>
        <div class="field">
          <label>Priority</label>
          <select name="priority">
            <option value="High" ${c.priority === 'High' ? 'selected' : ''}>High</option>
            <option value="Medium" ${c.priority === 'Medium' || !c.priority ? 'selected' : ''}>Medium</option>
            <option value="Low" ${c.priority === 'Low' ? 'selected' : ''}>Low</option>
          </select>
        </div>
        <div class="field full">
          <div class="notice" id="adminDeptNotice" style="margin:0"><b>Automatically Assigned Department:</b> ${c.department}</div>
        </div>
      </div>
      <div class="form-actions">
        <button type="button" class="btn light" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn teal">Approve & Send to Dept</button>
      </div>
    </form>`
  );
}

function updateAdminDept(){
  const cat = document.getElementById('adminCategory').value;
  const dept = categoryToDept[cat];
  const el = document.getElementById('adminDeptNotice');
  if(el) el.innerHTML = `<b>Automatically Assigned Department:</b> ${dept}`;
}

function submitAdminReview(e, id){
  e.preventDefault();
  const f = new FormData(e.target);
  const c = find(id);
  c.desc = f.get('desc');
  c.category = f.get('category');
  c.department = categoryToDept[c.category];
  c.priority = f.get('priority');
  c.status = 'Approved';
  c.history.push(['Approved', `Admin verified complaint, updated category to ${c.category}, set ${c.priority} priority, and assigned to ${c.department}`]);
  notifications.unshift(`Complaint #${id} approved with ${c.priority} priority & assigned to ${c.department}.`);
  closeModal();
  render();
  toast(`Complaint #${id} approved and sent to ${c.department}!`);
}

function openRejectModal(id){
  showModal(
    `Reject Complaint #${id}`,
    `<form id="rejectForm" onsubmit="submitRejection(event, ${id})">
      <div class="field full">
        <label>Reason for Rejection</label>
        <textarea name="reason" required placeholder="Please write why this complaint is being rejected..."></textarea>
      </div>
      <div class="form-actions">
        <button type="button" class="btn light" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn danger">Confirm Rejection</button>
      </div>
    </form>`
  );
}

function submitRejection(e, id){
  e.preventDefault();
  const f = new FormData(e.target);
  const c = find(id);
  const reason = f.get('reason');
  c.status = 'Rejected';
  c.rejectReason = reason;
  c.history.push(['Rejected', 'Admin rejected complaint. Reason: ' + reason]);
  notifications.unshift(`Complaint #${id} was rejected. Reason: ${reason}`);
  closeModal();
  render();
  toast(`Complaint #${id} rejected.`);
}

function openUpdateModal(id){
  const c = find(id);
  if(!c) return;
  showModal(
    `Update Rejected Complaint #${id}`,
    `<form id="updateForm" onsubmit="submitUpdate(event, ${id})">
      <div class="form-grid">
        <div class="field full"><label>Problem Title</label><input type="text" name="title" value="${c.title}" required></div>
        <div class="field">
          <label>Category</label>
          <select name="category">
            <option value="Road Maintenance" ${c.category === 'Road Maintenance' ? 'selected' : ''}>Road Maintenance</option>
            <option value="Drainage" ${c.category === 'Drainage' ? 'selected' : ''}>Drainage</option>
            <option value="Electricity" ${c.category === 'Electricity' ? 'selected' : ''}>Electricity</option>
            <option value="Waste Management" ${c.category === 'Waste Management' ? 'selected' : ''}>Waste Management</option>
          </select>
        </div>
        <div class="field"><label>Location</label><input type="text" name="location" value="${c.location}" required></div>
        <div class="field full"><label>Description (Correct based on feedback)</label><textarea name="desc" required>${c.desc}</textarea></div>
      </div>
      <div class="form-actions">
        <button type="button" class="btn light" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn teal">Resubmit / Update</button>
      </div>
    </form>`
  );
}

function submitUpdate(e, id){
  e.preventDefault();
  const f = new FormData(e.target);
  const c = find(id);
  c.title = f.get('title');
  c.category = f.get('category');
  c.location = f.get('location');
  c.desc = f.get('desc');
  c.department = categoryToDept[c.category];
  c.status = 'Submitted';
  delete c.rejectReason;
  c.history.push(['Submitted', 'Citizen updated and resubmitted the complaint']);
  notifications.unshift(`Complaint #${id} was updated and resubmitted for review.`);
  closeModal();
  render();
  toast(`Complaint #${id} resubmitted!`);
}

function noticePage(){
  if(role === 'Admin'){
    const rows = notices.map((n, i) => row([
      `<b>${n.title}</b><br>${n.body}`,
      n.dept,
      n.date,
      statusBadge(n.status),
      `<button type="button" class="btn small secondary" onclick="toggleNotice(${i})">${n.status === 'Published' ? 'Hide' : 'Publish'}</button>
       <button type="button" class="btn small danger" onclick="deleteNotice(${i})">Delete</button>`
    ]));
    return welcome('Notice Management', 'Publish department requested notices, hide/show or delete.', `<button type="button" class="btn" onclick="openExtraForm('notice')">+ Create Direct Notice</button>`) +
      panel('All System Notices', 'Admin publishing control', table(['Notice', 'Department', 'Date', 'Status', 'Action'], rows));
  }
  const cards = notices.filter(n => n.status === 'Published').map(n =>
    `<div class="notice"><h3>${n.title}</h3><p>${n.body}</p><small>${n.dept} | ${n.date}</small></div>`
  ).join('');
  return welcome('Public Notice Board', 'Important updates published by CityCare Admin & Departments.') +
    `<div class="grid2">${cards || '<div class="empty">No active notices.</div>'}</div>`;
}

function toggleNotice(i){
  notices[i].status = notices[i].status === 'Published' ? 'Hidden' : 'Published';
  render();
  toast('Notice status updated.');
}

function deleteNotice(i){
  notices.splice(i, 1);
  render();
  toast('Notice deleted.');
}

function bloodPage(){
  if(role === 'Admin'){
    const rows = donorRequests.map(d => {
      const act = d.status === 'Pending Admin Approval'
        ? `<button type="button" class="btn small teal" onclick="connectDonor('${d.id}')">Approve & Send Contact</button>
           <button type="button" class="btn small danger" onclick="rejectDonor('${d.id}')">Reject</button>`
        : statusBadge(d.status);
      return row([`${d.requester}<br><small>${d.requesterPhone}</small>`, d.blood, d.area, d.need, d.match || 'Searching...', statusBadge(d.status), act]);
    });
    return welcome('Blood Donor Connection Management', 'Review citizen blood requests, match donor, approve and send contact details.') +
      panel('Incoming Blood Requests', 'Coordinate donor connections', table(['Requester', 'Blood Group', 'Area', 'Need', 'Suggested Match', 'Status', 'Action'], rows));
  }

  const myReqs = donorRequests.filter(r => r.requesterPhone === currentUser.phone || r.requester === currentUser.name);
  const myRows = myReqs.map(mr => {
    let info = '<span style="color:var(--amber)">Awaiting Admin approval...</span>';
    if(mr.status === 'Approved & Connected'){
      info = `<div style="background:#eaf8f5;padding:6px;border-radius:6px;border:1px solid #0f9f9144"><b>Matched Donor:</b> ${mr.match}<br><small>Call immediately for blood donation.</small></div>`;
    } else if(mr.status === 'Rejected'){
      info = '<span style="color:var(--red)">Request rejected by Admin</span>';
    }
    return row([mr.id, mr.blood, mr.area, statusBadge(mr.status), info]);
  });

  const groups = ['All','A+','A-','B+','B-','O+','O-','AB+','AB-'].map(g => `<option>${g}</option>`).join('');
  const topActions = currentUser.isRegisteredDonor
    ? `<span class="status approved">Registered as Donor</span> <button type="button" class="btn secondary" onclick="openExtraForm('donorReq')">+ Urgent Blood Request</button>`
    : `<button type="button" class="btn" onclick="openExtraForm('donor')">+ Register as Donor</button> <button type="button" class="btn secondary" onclick="openExtraForm('donorReq')">+ Urgent Blood Request</button>`;

  const myAvail = currentUser.donorAvailable || 'Available';
  const myAvailColor = myAvail === 'Available' ? 'var(--green)' : 'var(--red)';
  const toggleBtnText = myAvail === 'Available' ? 'Set as Unavailable' : 'Set as Available';
  const toggleBtnClass = myAvail === 'Available' ? 'btn small danger' : 'btn small teal';

  const otherDonors = donors.filter(d => d.phone !== currentUser.phone && d.name !== currentUser.name);

  return welcome('Blood Donation Network', 'Register as donor (private view for yourself), manage your availability, view other donors, or send urgent blood requests.', topActions) +
    panel('My Private Donor Profile & Availability', 'Only visible to you — manage your donor status manually',
      currentUser.isRegisteredDonor
        ? `<div style="background:#f4f9f8;border:1px solid #c2e5df;padding:12px;border-radius:9px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
            <div>
              <h3 style="margin:0 0 4px;color:var(--teal)">Your Donor Card (Private to You)</h3>
              <p style="margin:0;font-size:12px">Name: <b>${currentUser.name}</b> | Blood: <b>${currentUser.donorBlood || 'O+'}</b> | Area: <b>${currentUser.donorArea || 'Mirpur'}</b> | Phone: ${currentUser.phone} | Status: <b style="color:${myAvailColor}">${myAvail}</b></p>
            </div>
            <button type="button" class="${toggleBtnClass}" onclick="toggleMyDonorAvailability()"><i class="fa-solid fa-toggle-on"></i> ${toggleBtnText}</button>
          </div>`
        : '<p class="muted" style="margin:0;font-size:12.5px">You have not registered as a blood donor yet.</p>'
    ) +
    panel('My Submitted Blood Requests & Admin Responses', 'Where your approved donor contact arrives', table(['Request ID', 'Blood Group', 'Hospital/Area', 'Status', 'Admin Approved Contact Info'], myRows)) +
    panel('Find & Contact Other Donors', 'Search other active blood donors (your own profile is excluded here)',
      `<div class="form-grid" style="margin-bottom:12px"><div class="field"><label>Blood Group</label><select id="bloodFilter">${groups}</select></div><div class="field"><label>Area</label><input id="areaFilter" placeholder="e.g. Mirpur"></div></div>
       <button type="button" class="btn small secondary" onclick="filterDonors()">Search Donors</button>
       <div id="donorList" class="cards" style="margin-top:12px">${donorCards(otherDonors)}</div>`
    );
}

function toggleMyDonorAvailability(){
  const nextStatus = currentUser.donorAvailable === 'Available' ? 'Unavailable' : 'Available';
  currentUser.donorAvailable = nextStatus;
  const me = donors.find(d => d.phone === currentUser.phone || d.name === currentUser.name);
  if(me) me.available = nextStatus;
  render();
  toast(`Your donor status is now set to ${nextStatus}!`);
}

function donorCards(list){
  const others = list.filter(d => d.phone !== currentUser.phone && d.name !== currentUser.name);
  if(!others.length) return '<div class="empty">No matching donors.</div>';
  return others.map(d =>
    `<div class="card"><span class="tag">${d.blood} BLOOD</span><h3>${d.name}</h3><p>Area: ${d.area}<br>Phone: ${d.phone}</p><div class="card-foot">${statusBadge(d.available)}<button type="button" class="btn small secondary" onclick="toast('Contact details: ${d.phone} - Call initiated!')">Contact Donor</button></div></div>`
  ).join('');
}

function filterDonors(){
  const b = document.getElementById('bloodFilter').value;
  const a = document.getElementById('areaFilter').value.toLowerCase();
  const filtered = donors.filter(d => d.phone !== currentUser.phone && d.name !== currentUser.name && d.available === 'Available' && (b === 'All' || d.blood === b) && d.area.toLowerCase().includes(a));
  document.getElementById('donorList').innerHTML = donorCards(filtered);
}

function connectDonor(id){
  const d = donorRequests.find(x => x.id === id);
  if(d){
    d.status = 'Approved & Connected';
    d.adminNote = 'Admin approved your request and assigned matched donor contact.';
    notifications.unshift(`Blood request ${id} approved & donor details sent to ${d.requester}.`);
    toast(`Approved! Donor details sent to ${d.requester}.`);
  }
  render();
}

function rejectDonor(id){
  const d = donorRequests.find(x => x.id === id);
  if(d) d.status = 'Rejected';
  render();
  toast('Blood request rejected.');
}

function openAdminCampaignInspectModal(id){
  const c = campaigns.find(x => x.id === id);
  if(!c) return;
  showModal(
    `Admin Campaign Verification & Publish (${c.id})`,
    `<div class="receipt" style="margin-bottom:12px">
      <h3><span><i class="fa-solid fa-clipboard-check" style="color:var(--teal)"></i> Citizen Campaign Request Details</span>${statusBadge(c.status)}</h3>
      <div class="receipt-row"><span>Campaign Title</span><b>${c.title}</b></div>
      <div class="receipt-row"><span>Category</span><b>${c.type}</b></div>
      <div class="receipt-row"><span>Details</span><b>${c.desc}</b></div>
      <div class="receipt-row"><span>Capacity</span><b>${c.capacity} Participants</b></div>
      <div class="receipt-row"><span>Location</span><b>${c.location}</b></div>
      <div class="receipt-row"><span>Campaign Date & Deadline</span><b>${c.date} (Deadline: ${c.deadline})</b></div>
      <div class="receipt-row"><span>Organization Team Name</span><b style="color:var(--blue)">${c.orgTeam || 'Not provided'}</b></div>
      <div class="receipt-row"><span>Member Name</span><b>${c.memberName || 'Not provided'}</b></div>
      <div class="receipt-row"><span>Member Phone Number</span><b>${c.memberPhone || 'Not provided'}</b></div>
      <div class="receipt-row"><span>Requested By Citizen</span><b>${c.creatorName || 'Citizen'} (${c.creatorPhone || 'N/A'})</b></div>
    </div>`,
    `<button type="button" class="btn light" onclick="closeModal()">Cancel</button>
     <button type="button" class="btn danger" onclick="rejectCampaignRequest('${c.id}')"><i class="fa-solid fa-xmark"></i> Reject</button>
     <button type="button" class="btn teal" onclick="approveAndPublishCampaign('${c.id}')"><i class="fa-solid fa-check-double"></i> Verify & Publish Campaign</button>`
  );
}

function approveAndPublishCampaign(id){
  const c = campaigns.find(x => x.id === id);
  if(!c) return;
  c.status = 'Published';
  notifications.unshift(`Admin verified and published citizen campaign "${c.title}" (${c.id}).`);
  closeModal();
  render();
  toast(`Campaign "${c.title}" verified & published!`);
}

function rejectCampaignRequest(id){
  const c = campaigns.find(x => x.id === id);
  if(!c) return;
  c.status = 'Rejected';
  notifications.unshift(`Campaign request "${c.title}" (${c.id}) was rejected by Admin.`);
  closeModal();
  render();
  toast('Campaign request rejected.');
}

function verifyDonation(idx, st){
  const fp = fundPosts.find(f => f.id === donations[idx].fundId);
  if(st === 'Verified' && fp && isFundCompleted(fp)){
    showWarningModal('This fund is already Completed. No further donations can be accepted into it.');
    return;
  }
  donations[idx].status = st;
  if(st === 'Verified'){
    if(fp){
      fp.collected = Number(fp.collected || 0) + Number(donations[idx].amount);
      fp.donors++;
      if(Number(fp.target || 0) > 0 && fp.collected >= Number(fp.target)){
        fp.status = 'Completed';
      }
    }
    toast('Donation accepted and added to fund balance!');
  } else {
    toast('Donation rejected.');
  }
  render();
}

function approveCitizenReq(i){
  requests[i].status = 'Approved';
  notifications.unshift(`Citizen request "${requests[i].title}" approved by Admin.`);
  render();
  toast('Citizen request approved!');
}

function rejectCitizenReq(i){
  requests[i].status = 'Rejected by Admin';
  notifications.unshift(`Citizen request "${requests[i].title}" rejected by Admin.`);
  render();
  toast('Citizen request rejected.');
}

function reportsPage(){
  const cRows = complaints.map(c => row([`#${c.id}`, 'Complaint', c.title, c.department, formatWorkers(c.workerNames), statusBadge(c.status)]));
  const fRows = fundTasks.map(t => row([t.id, 'Relief Fund', t.title, 'Community Relief', formatWorkers(t.workers), statusBadge(t.status)]));
  return welcome('Final Governance & Audit Reports', 'Complete record of verified complaints, fund collections, and relief expenses.') +
    panel('Final Audit Ledger', 'Unified complaint & fund resolution log', table(['ID', 'Category', 'Title', 'Department', 'Worker(s)', 'Final Status'], [...cRows, ...fRows]));
}

/* Admin-owned notice publication handler. */
function submitNotice(){
  const f = readModal();
  if(!f.title) return;
  notices.unshift({ id: 'NT-' + (notices.length + 1), title: f.title, dept: f.dept || 'Admin', body: f.body, date: new Date().toLocaleDateString(), status: 'Published' });
  closeModal(); render(); toast('Notice published!');
}
