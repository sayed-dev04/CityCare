
function isCampaignClosed(c){
  const capFull = Number(c.registered || 0) >= Number(c.capacity || 0) && Number(c.capacity || 0) > 0;
  let datePassed = false;
  const checkDateStr = c.deadline || c.date;
  if(checkDateStr && /^\d{4}-\d{2}-\d{2}$/.test(checkDateStr)){
    const todayStr = new Date().toISOString().slice(0, 10);
    if(todayStr > checkDateStr) datePassed = true;
  }
  return Boolean(c.manuallyClosed || capFull || datePassed);
}

function campaignCloseReason(c){
  if(Number(c.registered || 0) >= Number(c.capacity || 0) && Number(c.capacity || 0) > 0){
    return 'Registration Closed (Capacity Full)';
  }
  const checkDateStr = c.deadline || c.date;
  if(checkDateStr && /^\d{4}-\d{2}-\d{2}$/.test(checkDateStr)){
    const todayStr = new Date().toISOString().slice(0, 10);
    if(todayStr > checkDateStr) return 'Registration Closed (Date Expired)';
  }
  return 'Registration Closed';
}

function campaignPage(){
  const isAdmin = role === 'Admin';

  if(isAdmin){
    const pendingList = campaigns.filter(c => c.status === 'Pending Admin Approval');
    const outcomeRequests = campaigns.filter(c => c.outcomePendingAdmin && c.outcomePendingAdmin.trim());
    const publishedList = campaigns.filter(c => c.status === 'Published');

    const pendingPanel = panel(
      'Citizen Campaign Publish Requests (Pending Admin Review)',
      'Inspect Title, Details, Category, Capacity, Location, Organization Team Name, Member Name & Phone Number before publishing',
      pendingList.length ? pendingList.map(c => `
        <div class="ticket">
          <div class="ticket-top">
            <div>
              <h4>${c.id} · ${c.title} <span class="tag" style="margin-left:6px;color:var(--teal);font-size:10px;font-weight:800">[${c.type}]</span></h4>
              <p><b>Location:</b> ${c.location} · <b>Date:</b> ${c.date} · <b>Deadline:</b> ${c.deadline} · <b>Capacity:</b> ${c.capacity}</p>
            </div>
            ${statusBadge(c.status)}
          </div>
          <p style="margin-top:8px"><b>Details:</b> ${c.desc}</p>
          <div class="notice" style="margin-top:8px;margin-bottom:0">
            <b>Organization Team:</b> ${c.orgTeam || 'N/A'} | <b>Member Name:</b> ${c.memberName || 'N/A'} | <b>Member Number:</b> ${c.memberPhone || 'N/A'}<br>
            <small>Submitted by Citizen: ${c.creatorName || 'Citizen'} (${c.creatorPhone || 'N/A'})</small>
          </div>
          <div class="actions">
            <button type="button" class="btn small teal" onclick="openAdminCampaignInspectModal('${c.id}')"><i class="fa-solid fa-clipboard-check"></i> Inspect All Info & Publish</button>
            <button type="button" class="btn small danger" onclick="rejectCampaignRequest('${c.id}')"><i class="fa-solid fa-xmark"></i> Reject</button>
          </div>
        </div>
      `).join('') : '<div class="empty">No pending citizen campaign requests.</div>',
      `<span class="status pending">${pendingList.length} Pending</span>`
    );

    const allPendingUpdates = [];
    campaigns.forEach(c => {
      if(Array.isArray(c.campaignUpdates)){
        c.campaignUpdates.forEach((u, idx) => {
          if(u.status === 'Pending Admin'){
            allPendingUpdates.push({ camp: c, upd: u, idx });
          }
        });
      }
      if(c.outcomePendingAdmin && c.outcomePendingAdmin.trim() && (!Array.isArray(c.campaignUpdates) || !c.campaignUpdates.some(x => x.status === 'Pending Admin' && x.text === c.outcomePendingAdmin.trim()))){
        allPendingUpdates.push({
          camp: c,
          upd: { id: 'LEGACY', text: c.outcomePendingAdmin.trim(), author: c.orgTeam || c.creatorName, time: 'Just now', status: 'Pending Admin' },
          idx: -1
        });
      }
    });

    const outcomePanel = allPendingUpdates.length ? panel(
      'Campaign Activity / Outcome Updates from Citizens / Organizers',
      'Organizers/citizens send ongoing or completed campaign updates repeatedly. Review and publish each update.',
      allPendingUpdates.map(({ camp, upd, idx }) => `
        <div class="issue-card">
          <b>${camp.id} · ${camp.title} (Team: ${camp.orgTeam || camp.creatorName}) · <small style="color:var(--muted)">${upd.time}</small></b>
          <p><b>Submitted Update (What Happened):</b> ${upd.text}</p>
          <div class="actions">
            <button type="button" class="btn small teal" onclick="publishCampaignOutcome('${camp.id}', ${idx})"><i class="fa-solid fa-check"></i> Approve & Publish Update</button>
            <button type="button" class="btn small danger" onclick="discardCampaignOutcome('${camp.id}', ${idx})">Dismiss</button>
          </div>
        </div>
      `).join(''),
      `<span class="status pending">${allPendingUpdates.length} Update Request(s)</span>`
    ) : '';

    const pubCards = publishedList.map(c => {
      const closed = isCampaignClosed(c);
      const pct = Math.min(100, (c.registered / Math.max(1, c.capacity)) * 100);
      return `<div class="card">
        <span class="tag">${c.type} · ${closed ? 'CLOSED' : 'OPEN'}</span>
        <h3>${c.title}</h3>
        <p>${c.desc}</p>
        <p><b>Team:</b> ${c.orgTeam || 'N/A'}<br><b>Member:</b> ${c.memberName || 'N/A'} (${c.memberPhone || 'N/A'})<br><b>Location:</b> ${c.location}<br><b>Date:</b> ${c.date} | <b>Deadline:</b> ${c.deadline}</p>
        ${getPublishedUpdatesHtml(c)}
        <div class="progress"><span style="width:${pct}%"></span></div>
        <div class="card-foot">
          <small>${c.registered}/${c.capacity} registered</small>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn small secondary" onclick="viewRegistrations('${c.id}')">Registrations</button>
            <button type="button" class="btn small teal" onclick="openAdminOutcomeEditModal('${c.id}')"><i class="fa-solid fa-pen"></i> Post/Edit Update</button>
          </div>
        </div>
      </div>`;
    }).join('');

    return welcome('Campaign Approvals & Governance', 'Verify citizen-created campaigns (title, details, category, capacity, location, organization team, member name & phone) before publishing, and publish post-campaign updates.') +
      pendingPanel +
      outcomePanel +
      panel('Published Community Campaigns', `${publishedList.length} Published Campaigns`, `<div class="cards">${pubCards || '<div class="empty">No published campaigns yet.</div>'}</div>`);
  }

  // Citizen View
  const mySubmittedCampaigns = campaigns.filter(c => c.creatorPhone === currentUser.phone || c.creatorName === currentUser.name);
  const publishedCampaigns = campaigns.filter(c => c.status === 'Published');

  const myPanel = mySubmittedCampaigns.length ? panel(
    'My Created Campaigns & Outcome Updates',
    'Track approval status of campaigns you created and send post-campaign updates (what happened in the camp) to Admin',
    mySubmittedCampaigns.map(c => `
      <div class="ticket">
        <div class="ticket-top">
          <div>
            <h4>${c.id} · ${c.title} (${c.type})</h4>
            <p>Team: ${c.orgTeam || 'N/A'} · Member: ${c.memberName || 'N/A'} (${c.memberPhone || 'N/A'}) · Capacity: ${c.registered}/${c.capacity}</p>
          </div>
          ${statusBadge(c.status)}
        </div>
        <p style="margin-top:6px">${c.desc}</p>
        ${c.campaignOutcome ? `<div class="notice" style="margin-top:8px;background:#eefaf6;border-color:#bfe8da"><b>Published Campaign Update:</b> ${c.campaignOutcome}</div>` : ''}
        ${c.outcomePendingAdmin ? `<p style="margin-top:6px;color:var(--amber);font-size:11.5px"><b>Update Sent to Admin (Pending Publish):</b> ${c.outcomePendingAdmin}</p>` : ''}
        <div class="actions">
          ${c.status === 'Published' ? `<button type="button" class="btn small teal" onclick="openCitizenOutcomeModal('${c.id}')"><i class="fa-solid fa-paper-plane"></i> Send Update to Admin</button>` : ''}
        </div>
      </div>
    `).join('')
  ) : '';

  const cards = publishedCampaigns.map(c => {
    const isReg = currentUser.registeredCampaigns[c.id];
    const closed = isCampaignClosed(c);
    const pct = Math.min(100, (c.registered / Math.max(1, c.capacity)) * 100);
    let footBtn = '';
    if(isReg){
      footBtn = '<span class="status approved">Already Registered</span>';
    } else if(closed){
      footBtn = `<span class="status rejected">${campaignCloseReason(c)}</span>`;
    } else {
      footBtn = `<button type="button" class="btn small teal" onclick="registerCampaign('${c.id}')">Register Now</button>`;
    }

    return `<div class="card">
      <span class="tag">${c.type} · ${closed ? 'CLOSED' : 'OPEN'}</span>
      <h3>${c.title}</h3>
      <p>${c.desc}</p>
      <p><b>Organizer Team:</b> ${c.orgTeam || 'Community Team'}<br><b>Contact Member:</b> ${c.memberName || 'N/A'} (${c.memberPhone || 'N/A'})<br><b>Location:</b> ${c.location}<br><b>Date:</b> ${c.date} | <b>Deadline:</b> ${c.deadline}</p>
      ${getPublishedUpdatesHtml(c)}
      <div class="progress"><span style="width:${pct}%"></span></div>
      <div class="card-foot"><small>${c.registered}/${c.capacity} registered</small>${footBtn}</div>
    </div>`;
  }).join('');

  return welcome(
    'Community Campaigns',
    'Create a campaign and send a publish request to Admin, join active campaigns before date/capacity closes, and view campaign updates.',
    `<button type="button" class="btn" onclick="openExtraForm('campaign')"><i class="fa-solid fa-plus"></i> Create Campaign & Request Admin Publish</button>`
  ) + myPanel + panel('Published Community Campaigns', 'Registration closes automatically when capacity is full or date expires', `<div class="cards">${cards || '<div class="empty">No published campaigns right now.</div>'}</div>`);
}

function openCitizenOutcomeModal(id){
  const c = campaigns.find(x => x.id === id);
  if(!c) return;
  showModal(
    `Send Campaign Update / What Happened (${c.id})`,
    `<p style="font-size:12.5px;color:var(--muted);margin-top:0">Write what happened during <b>${c.title}</b> (activities completed, people served, etc.) so Admin can publish the update.</p>
     <div class="field full">
       <label>Campaign Summary & Activity Update</label>
       <textarea id="m_outcomeText" rows="4" placeholder="Describe everything that took place in the campaign...">${c.outcomePendingAdmin || c.campaignOutcome || ''}</textarea>
     </div>`,
    `<button type="button" class="btn light" onclick="closeModal()">Cancel</button>
     <button type="button" class="btn teal" onclick="submitCitizenOutcome('${c.id}')"><i class="fa-solid fa-paper-plane"></i> Send Update to Admin</button>`
  );
}

function getPublishedUpdatesHtml(c){
  const pubList = Array.isArray(c.campaignUpdates) ? c.campaignUpdates.filter(u => u.status === 'Published') : [];
  if(pubList.length){
    return `<div class="notice" style="margin:6px 0;background:#eefaf6;border-color:#bfe8da">
      <b>Campaign Updates (What Happened):</b>
      <ul style="margin:5px 0 0;padding-left:16px">
        ${pubList.map(u => `<li style="margin:3px 0">${u.text} <small style="color:var(--muted)">(${u.time})</small></li>`).join('')}
      </ul>
    </div>`;
  }
  if(c.campaignOutcome){
    return `<div class="notice" style="margin:6px 0;background:#eefaf6;border-color:#bfe8da"><b>Campaign Update (What Happened):</b><br>${c.campaignOutcome}</div>`;
  }
  return '';
}

function submitCitizenOutcome(id){
  const c = campaigns.find(x => x.id === id);
  const txt = (document.getElementById('m_outcomeText').value || '').trim();
  if(!c || !txt){ toast('Please write the campaign update details.'); return; }
  if(!Array.isArray(c.campaignUpdates)) c.campaignUpdates = [];
  const timeStr = new Date().toLocaleString([], { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' });
  c.campaignUpdates.push({
    id: 'UPD-' + (c.campaignUpdates.length + 1),
    text: txt,
    author: `${currentUser.name} (${c.orgTeam || 'Organizer'})`,
    time: timeStr,
    status: 'Pending Admin'
  });
  c.outcomePendingAdmin = txt;
  notifications.unshift(`Citizen/Organizer sent a new campaign update for "${c.title}" (${c.id}) to Admin.`);
  closeModal();
  render();
  toast('New campaign update sent to Admin!');
}

function publishCampaignOutcome(id, idx = -1){
  const c = campaigns.find(x => x.id === id);
  if(!c) return;
  if(!Array.isArray(c.campaignUpdates)) c.campaignUpdates = [];
  if(idx >= 0 && c.campaignUpdates[idx]){
    c.campaignUpdates[idx].status = 'Published';
    c.campaignOutcome = c.campaignUpdates.filter(u => u.status === 'Published').map(u => u.text).join(' · ');
  } else if(c.outcomePendingAdmin){
    const timeStr = new Date().toLocaleString([], { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' });
    c.campaignUpdates.push({
      id: 'UPD-' + (c.campaignUpdates.length + 1),
      text: c.outcomePendingAdmin.trim(),
      author: c.orgTeam || c.creatorName,
      time: timeStr,
      status: 'Published'
    });
    c.campaignOutcome = c.campaignUpdates.filter(u => u.status === 'Published').map(u => u.text).join(' · ');
  }
  c.outcomePendingAdmin = '';
  notifications.unshift(`Admin published activity update for campaign "${c.title}" (${c.id}).`);
  render();
  toast('Campaign update published!');
}

function discardCampaignOutcome(id, idx = -1){
  const c = campaigns.find(x => x.id === id);
  if(!c) return;
  if(idx >= 0 && Array.isArray(c.campaignUpdates) && c.campaignUpdates[idx]){
    c.campaignUpdates.splice(idx, 1);
  }
  c.outcomePendingAdmin = '';
  render();
  toast('Update request dismissed.');
}

function openAdminOutcomeEditModal(id){
  const c = campaigns.find(x => x.id === id);
  if(!c) return;
  showModal(
    `Add / Publish Campaign Update (${c.id})`,
    `<div class="field full">
       <label>New Campaign Update / What Happened in the Camp</label>
       <textarea id="m_adminOutcomeText" rows="4" placeholder="Write a new update about what happened in this campaign..."></textarea>
     </div>`,
    `<button type="button" class="btn light" onclick="closeModal()">Cancel</button>
     <button type="button" class="btn teal" onclick="saveAdminOutcomeEdit('${c.id}')"><i class="fa-solid fa-check"></i> Publish New Update</button>`
  );
}

function saveAdminOutcomeEdit(id){
  const c = campaigns.find(x => x.id === id);
  const txt = (document.getElementById('m_adminOutcomeText').value || '').trim();
  if(!c || !txt){ toast('Please enter update details.'); return; }
  if(!Array.isArray(c.campaignUpdates)) c.campaignUpdates = [];
  const timeStr = new Date().toLocaleString([], { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' });
  c.campaignUpdates.push({
    id: 'UPD-' + (c.campaignUpdates.length + 1),
    text: txt,
    author: 'Admin',
    time: timeStr,
    status: 'Published'
  });
  c.campaignOutcome = c.campaignUpdates.filter(u => u.status === 'Published').map(u => u.text).join(' · ');
  c.outcomePendingAdmin = '';
  notifications.unshift(`Admin posted a new activity update for campaign "${c.title}" (${c.id}).`);
  closeModal();
  render();
  toast('New campaign update published!');
}

function registerCampaign(id){
  const c = campaigns.find(x => x.id === id);
  if(!c) return;
  if(isCampaignClosed(c)){
    showWarningModal(campaignCloseReason(c) + '. Registration is closed for this campaign.');
    return;
  }
  if(currentUser.registeredCampaigns[id]){
    toast('You have already registered for this campaign once!');
    return;
  }
  showModal(
    'Campaign Registration Form',
    `<div class="form-grid">
      <div class="field"><label>Full Name</label><input id="m_name" value="${currentUser.name}"></div>
      <div class="field"><label>Phone Number</label><input id="m_phone" value="${currentUser.phone}"></div>
      <div class="field"><label>Age</label><input id="m_age" type="number" value="25"></div>
      <div class="field"><label>Location</label><input id="m_location" value="Dhaka"></div>
    </div>`,
    `<button type="button" class="btn light" onclick="closeModal()">Cancel</button>
     <button type="button" class="btn teal" onclick="saveRegisterCampaign('${id}')">Confirm Registration</button>`
  );
}

function saveRegisterCampaign(id){
  const c = campaigns.find(x => x.id === id);
  if(!c) return;
  if(isCampaignClosed(c)){
    closeModal();
    showWarningModal(campaignCloseReason(c) + '. Registration is now closed.');
    return;
  }
  const f = readModal();
  if(!f.name || !f.phone){ toast('Please fill required fields'); return; }
  currentUser.registeredCampaigns[id] = true;
  const r = { id: 'REC-' + (1000 + registrations.length + 1), campaign: c.title, name: f.name, phone: f.phone, date: new Date().toLocaleDateString() };
  registrations.push(r);
  c.registered++;
  closeModal();
  render();
  showModal(
    'Campaign Registration Receipt',
    `<div class="receipt">
      <h3>CityCare Official Registration Receipt</h3>
      <div class="receipt-row"><span>Receipt ID</span><b>${r.id}</b></div>
      <div class="receipt-row"><span>Campaign Name</span><b>${r.campaign}</b></div>
      <div class="receipt-row"><span>Participant Name</span><b>${r.name}</b></div>
      <div class="receipt-row"><span>Phone Number</span><b>${r.phone}</b></div>
      <div class="receipt-row"><span>Registration Date</span><b>${r.date}</b></div>
      <div class="receipt-row"><span>Status</span><b>Confirmed</b></div>
    </div>`,
    `<button type="button" class="btn" onclick="closeModal()">Done</button>`
  );
}

function viewRegistrations(id){
  const c = campaigns.find(x => x.id === id);
  if(!c) return;
  const rows = registrations.filter(r => r.campaign === c.title).map(r => row([r.id, r.name, r.phone, r.date]));
  showModal('Campaign Registrations List', `<h3 style="margin-top:0">${c.title}</h3>${table(['Receipt ID', 'Name', 'Phone', 'Date'], rows)}`, `<button type="button" class="btn light" onclick="closeModal()">Close</button>`);
}

function donatePage(){
  const cards = fundPosts.map(f => {
    const completed = isFundCompleted(f);
    const remain = rawRemainOf(f);
    const extraExp = extraExpenseOf(f);
    const covered = coveredExtraOf(f);
    const spent = Number(f.expense || 0);
    const collected = Number(f.collected || 0);
    const target = Number(f.target || 1);
    const pct = Math.min(100, (collected / Math.max(1, target)) * 100);
    const badgeLabel = completed ? 'COMPLETED FUND' : `${f.status} FUND`;

    let donateBtn = '';
    if(completed){
      donateBtn = '<span class="status approved">Fund Completed · Closed</span>';
    } else if(currentUser.donatedFunds[f.id]){
      donateBtn = '<span class="status approved">Donated</span>';
    } else {
      donateBtn = `<button type="button" class="btn small teal" onclick="openExtraForm('donation', '${f.id}')">Donate Now</button>`;
    }

    const receiptBtn = `<button type="button" class="btn small secondary" onclick="viewCitizenFundReceipt('${f.id}')"><i class="fa-solid fa-receipt"></i> Expense Receipt</button>`;
    let statusNote = '';
    if(extraExp > 0 || covered > 0){
      statusNote = `<p style="margin-top:6px;padding:7px 9px;border-radius:7px;background:#fff4df;border:1px solid #f4d5a8;color:#9a5b08;font-size:11px"><i class="fa-solid fa-triangle-exclamation"></i> <b>Extra Khoros:</b> BDT ${extraExp.toLocaleString()} due${covered > 0 ? ` · Covered BDT ${covered.toLocaleString()} from Remaining Balance` : ''}.</p>`;
    } else if(completed){
      statusNote = `<p style="margin-top:6px;padding:7px 9px;border-radius:7px;background:#e6f6ef;border:1px solid #bfe8da;color:var(--green);font-size:11px"><i class="fa-solid fa-circle-check"></i> <b>Completed (No Extra Khoros):</b> Remaining balance is kept separate (<b>BDT ${remain.toLocaleString()}</b>) and will not be added here.</p>`;
    } else {
      statusNote = `<p style="margin-top:6px;padding:7px 9px;border-radius:7px;background:#f2f7ff;border:1px solid #dce9ff;color:#27496d;font-size:11px"><i class="fa-solid fa-circle-info" style="color:var(--blue)"></i> <b>Separate Remaining Balance:</b> BDT ${remain.toLocaleString()}.</p>`;
    }

    return `<div class="card">
      <span class="tag">${badgeLabel} (${Math.round(pct)}%)</span>
      <h3>${f.title}</h3>
      <p>${f.purpose}</p>
      <p>Location: ${f.location}</p>
      <div class="progress"><span style="width:${pct}%"></span></div>
      <div class="card-foot">
        <small><b>Remain: BDT ${remain.toLocaleString()}</b> / Target: BDT ${Number(f.target || 0).toLocaleString()}</small>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${donateBtn}${receiptBtn}</div>
      </div>
      <p style="margin-top:8px">Collected: BDT ${collected.toLocaleString()} | Khoros: <b style="color:var(--red)">BDT ${spent.toLocaleString()}</b> | Remain: <b style="color:var(--green)">BDT ${remain.toLocaleString()}</b> | Extra Khoros: <b style="color:var(--amber)">BDT ${extraExp.toLocaleString()}</b> | Donors: ${f.donors}</p>
      ${statusNote}
    </div>`;
  }).join('');
  return welcome('Donation & Fund Campaigns', 'Support active relief & development funds, view live balance after expenses, and inspect expense receipts.') + `<div class="cards">${cards}</div>`;
}

function viewCitizenFundReceipt(fundId){
  const f = fundPosts.find(x => x.id === fundId);
  if(!f) return;
  const collected = Number(f.collected || 0);
  const spent = Number(f.expense || 0);
  const usedForDebt = Number(f.remainUsedOut || 0);
  const rawLeftover = Math.max(0, collected - spent);
  const avail = Math.max(0, rawLeftover - usedForDebt);
  const extraExp = extraExpenseOf(f);
  const tasksForFund = fundTasks.filter(t => t.fundId === f.id);

  const breakdownHtml = tasksForFund.length
    ? tasksForFund.map(t => `
      <div class="notice" style="margin:8px 0;background:#f8fbff;border-color:#dce8f5">
        <b>${t.id} · ${t.title}</b> (${statusBadge(t.status)})<br>
        <small>Voucher: ${t.voucherRef || 'N/A'} | Area: ${t.location} | Spent: <b>BDT ${Number(t.spentAmount || 0).toLocaleString()}</b></small><br>
        <div style="margin:6px 0 0;color:var(--ink)"><b>Itemized Expense Breakdown:</b>${formatBreakdownListHtml(t)}</div>
        <p style="margin:4px 0 0"><b>Field Note:</b> ${t.evidence || t.details || 'Completed'}</p>
      </div>`).join('')
    : (spent > 0
      ? `<div class="notice" style="margin:8px 0"><p style="margin:0">Verified expense of <b>BDT ${spent.toLocaleString()}</b> recorded for <b>${f.title}</b> (${f.purpose}).</p></div>`
      : '<div class="empty">No expenses have been spent from this fund yet.</div>');

  showModal(
    `Expense Receipt — ${f.title} (${f.id})`,
    `<div class="receipt" style="margin-bottom:12px">
      <h3><span><i class="fa-solid fa-receipt" style="color:var(--teal)"></i> Citizen Transparency Expense Receipt</span>${statusBadge(isFundCompleted(f) ? 'Completed' : f.status)}</h3>
      <div class="receipt-row"><span>Fund Campaign</span><b>${f.title} (${f.id})</b></div>
      <div class="receipt-row"><span>Purpose</span><b>${f.purpose}</b></div>
      <div class="receipt-row"><span>Total Collected</span><b>BDT ${collected.toLocaleString()}</b></div>
      <div class="receipt-row"><span>Total Used / Spent</span><b style="color:var(--red)">BDT ${spent.toLocaleString()}</b></div>
      <div class="receipt-row"><span>Leftover from Completed Work (Beche Jawa TK)</span><b style="color:var(--green)">BDT ${avail.toLocaleString()}${usedForDebt > 0 ? ` <small style="color:var(--muted);font-weight:600">(BDT ${rawLeftover.toLocaleString()} - BDT ${usedForDebt.toLocaleString()} added to Debt/Rin)</small>` : ''}</b></div>
      <div class="receipt-row"><span>Extra Khoros (Over Collected)</span><b style="color:var(--amber)">BDT ${extraExp.toLocaleString()}</b></div>
      ${coveredExtraOf(f) > 0 ? `<div class="receipt-row"><span>Covered From Remaining Balance</span><b style="color:var(--teal)">BDT ${coveredExtraOf(f).toLocaleString()}</b></div>` : ''}
      <div class="receipt-row"><span>Balance Rule</span><b style="color:#27496d">Remaining balance is separate; never added to completed funds with no extra expense, and can cover extra expense when needed</b></div>
    </div>
    <h4 style="font-size:12.5px;margin:10px 0 6px;color:var(--navy)">Where Money Was Spent (Itemized Breakdown)</h4>
    ${breakdownHtml}`,
    `<button type="button" class="btn secondary" onclick="closeModal()">Close</button>`
  );
}

function fundPage(){
  const activeRows = fundPosts.map(f => {
    const target = Number(f.target || 0);
    const collected = Number(f.collected || 0);
    const expense = Number(f.expense || 0);
    const remain = rawRemainOf(f);
    const extraExp = extraExpenseOf(f);
    const covered = coveredExtraOf(f);
    const pct = target > 0 ? Math.round((collected / target) * 100) : 0;
    const canDispatch = collected > 0 && (target <= 0 || collected >= target * 0.5);

    let dispatchStatusHtml = '';
    let actionHtml = '';
    if(f.dispatchedToDept){
      dispatchStatusHtml = statusBadge('Dispatched to Dept');
      actionHtml = '<span style="color:var(--green);font-weight:700">Sent to Dept</span>';
    } else if(!canDispatch){
      dispatchStatusHtml = `<span class="status pending">Locked (${pct}% / 50% needed)</span>`;
      actionHtml = `<span class="muted" style="font-size:11px">Need 50% (BDT ${Math.ceil(target * 0.5).toLocaleString()}) to dispatch</span>`;
    } else {
      dispatchStatusHtml = statusBadge(`Ready (${pct}%)`);
      actionHtml = `<button type="button" class="btn small teal" onclick="sendFundToDept('${f.id}')">Dispatch to Dept</button>`;
    }

    if(extraExp > 0 && totalAvailableRemainingPool(f.id) > 0){
      actionHtml += ` <button type="button" class="btn small amber" style="margin-top:4px" onclick="openCoverExtraFromRemainModal('${f.id}')"><i class="fa-solid fa-wallet"></i> Cover Extra Khoros</button>`;
    }

    const extraCell = (extraExp > 0 || covered > 0)
      ? `<b style="color:var(--amber)">BDT ${extraExp.toLocaleString()}</b>${covered > 0 ? `<br><small style="color:var(--green)">Covered by Remain: BDT ${covered.toLocaleString()}</small>` : ''}`
      : '<span class="muted">BDT 0</span>';

    return row([
      `<b>${f.title}</b><br>${f.id} (${pct}%)`,
      `BDT ${target.toLocaleString()}`,
      `BDT ${collected.toLocaleString()}`,
      `BDT ${expense.toLocaleString()}`,
      `BDT ${remain.toLocaleString()}`,
      extraCell,
      dispatchStatusHtml,
      actionHtml
    ]);
  });

  const donRows = donations.map((d, i) => row([
    d.name,
    d.fund,
    `BDT ${Number(d.amount).toLocaleString()}`,
    d.method,
    d.tx,
    statusBadge(d.status),
    d.status === 'Pending'
      ? `<button type="button" class="btn small teal" onclick="verifyDonation(${i}, 'Verified')">Accept</button> <button type="button" class="btn small danger" onclick="verifyDonation(${i}, 'Rejected')">Reject</button>`
      : statusBadge(d.status)
  ]));

  return welcome('Donation & Fund Governance', 'Post fund campaigns, verify citizen donations, dispatch to Department once 50% is collected, and keep Remaining Balance separate from Extra Khoros.', `<button type="button" class="btn" onclick="openExtraForm('fund')">+ Post New Fund Campaign</button>`) +
    panel('Active Published Fund Campaigns', 'Beche jawa tk (ager kaj theke beche jawa balance) alada thake; extra khoros na hole completed kaje jog hoy na, ar extra khoros hole tokhon beche jawa tk use kora jay', table(['Fund ID & Title', 'Target', 'Total Verified TK', 'Khoros TK', 'Remain TK', 'Extra Khoros', 'Dept Dispatch Status', 'Action'], activeRows)) +
    panel('Citizen Donation Verification', 'Verify transaction ID & approve/reject', table(['Donor Name', 'Fund Campaign', 'Amount', 'Method', 'TxID', 'Status', 'Action'], donRows));
}

function updateCoverRemainMax(targetFundId){
  const target = fundPosts.find(x => x.id === targetFundId);
  const srcSel = document.getElementById('m_srcFund');
  const amtInput = document.getElementById('m_coverAmt');
  const lbl = document.getElementById('m_coverAmtLabel');
  if(!target || !srcSel || !amtInput) return;
  const src = fundPosts.find(x => x.id === srcSel.value);
  const srcRemain = src ? rawRemainOf(src) : 0;
  const extraNeeded = extraExpenseOf(target);
  const maxAllowed = Math.min(srcRemain, extraNeeded);
  amtInput.max = srcRemain;
  amtInput.value = maxAllowed;
  if(lbl){
    lbl.innerHTML = `Amount from Remaining Balance (Available Remaining: <b>BDT ${srcRemain.toLocaleString()}</b> · Max usable here: <b>BDT ${maxAllowed.toLocaleString()}</b>)`;
  }
}

function openCoverExtraFromRemainModal(targetFundId){
  const target = fundPosts.find(x => x.id === targetFundId);
  if(!target) return;
  const extraNeeded = extraExpenseOf(target);
  if(extraNeeded <= 0){
    showWarningModal('This fund does not have any remaining Extra Khoros to cover.');
    return;
  }
  const donorFunds = fundPosts.filter(x => x.id !== targetFundId && rawRemainOf(x) > 0);
  if(!donorFunds.length){
    showWarningModal('No remaining balance is available in other funds.');
    return;
  }
  const firstSrc = donorFunds[0];
  const firstRemain = rawRemainOf(firstSrc);
  const initialMax = Math.min(firstRemain, extraNeeded);
  const opts = donorFunds.map(src => {
    const r = rawRemainOf(src);
    return `<option value="${src.id}">${src.title} (${src.id}) — Available Remaining: BDT ${r.toLocaleString()}</option>`;
  }).join('');

  showModal(
    `Use Remaining Balance for Extra Khoros — ${target.title}`,
    `<p style="font-size:12.5px;color:var(--muted);margin-top:0">Extra Khoros on <b>${target.title}</b>: <b style="color:var(--amber)">BDT ${extraNeeded.toLocaleString()}</b>. Selected source fund-er available remaining balance-er cheye beshi newa jabe na.</p>
     <div class="form-grid">
       <div class="field full">
         <label>Source Fund with Remaining Balance</label>
         <select id="m_srcFund" onchange="updateCoverRemainMax('${targetFundId}')">${opts}</select>
       </div>
       <div class="field full">
         <label id="m_coverAmtLabel">Amount from Remaining Balance (Available Remaining: <b>BDT ${firstRemain.toLocaleString()}</b> · Max usable here: <b>BDT ${initialMax.toLocaleString()}</b>)</label>
         <input id="m_coverAmt" type="number" min="1" max="${firstRemain}" value="${initialMax}" oninput="if(Number(this.value) > Number(this.max)) this.value = this.max;">
       </div>
     </div>`,
    `<button type="button" class="btn light" onclick="closeModal()">Cancel</button>
     <button type="button" class="btn teal" onclick="applyRemainToExtraExpense('${targetFundId}')"><i class="fa-solid fa-check"></i> Use Remaining Balance</button>`
  );
}

function applyRemainToExtraExpense(targetFundId){
  const target = fundPosts.find(x => x.id === targetFundId);
  const f = readModal();
  const src = fundPosts.find(x => x.id === f.srcFund);
  if(!target || !src) return;
  const srcRemain = rawRemainOf(src);
  const extraNeeded = extraExpenseOf(target);
  const amt = Math.min(srcRemain, extraNeeded, Math.max(0, Number(f.coverAmt || 0)));
  if(amt <= 0){
    toast('Enter a valid amount within available remaining balance and extra khoros.');
    return;
  }
  src.remainUsedOut = Number(src.remainUsedOut || 0) + amt;
  target.coveredFromRemain = Number(target.coveredFromRemain || 0) + amt;
  notifications.unshift(`Used BDT ${amt.toLocaleString()} remaining balance from "${src.title}" to cover Extra Khoros on "${target.title}".`);
  closeModal();
  render();
  toast(`BDT ${amt.toLocaleString()} remaining balance used to cover Extra Khoros!`);
}

function sendFundToDept(id){
  const fp = fundPosts.find(f => f.id === id);
  if(!fp) return;
  const target = Number(fp.target || 0);
  const collected = Number(fp.collected || 0);
  if(collected <= 0 || (target > 0 && collected < target * 0.5)){
    showWarningModal(`Cannot dispatch to Department yet. At least 50% of the target (BDT ${Math.ceil(target * 0.5).toLocaleString()}) must be collected first.`);
    return;
  }
  fp.dispatchedToDept = true;
  notifications.unshift(`Fund campaign "${fp.title}" dispatched to Department.`);
  toast(`Fund details (${fp.title}) dispatched to Department!`);
  render();
}

function submitDonor(){
  const f = readModal();
  currentUser.isRegisteredDonor = true;
  currentUser.donorBlood = f.blood;
  currentUser.donorArea = f.area;
  currentUser.donorAvailable = 'Available';
  const existing = donors.find(d => d.phone === (f.phone || currentUser.phone) || d.name === (f.name || currentUser.name));
  if(existing){
    existing.blood = f.blood;
    existing.area = f.area;
    existing.available = 'Available';
  } else {
    donors.unshift({ id: 'DN-' + (donors.length + 1), name: f.name || currentUser.name, blood: f.blood, area: f.area, phone: f.phone || currentUser.phone, available: 'Available' });
  }
  closeModal(); render(); toast('Registered as Blood Donor!');
}

function submitDonorReq(){
  const f = readModal();
  donorRequests.unshift({ id: 'DR-' + (600 + donorRequests.length + 1), requester: f.requester || currentUser.name, requesterPhone: f.phone || currentUser.phone, blood: f.blood, area: f.area, need: f.need, status: 'Pending Admin Approval', match: 'Sakib Hasan (01700000001)', adminNote: '' });
  closeModal(); render(); toast('Urgent blood request sent to Admin!');
}

function submitCampaign(){
  const f = readModal();
  if(!f.title || !f.orgTeam || !f.memberName || !f.memberPhone || !f.location){
    toast('Please fill Title, Location, Organization Team Name, Member Name & Number!');
    return;
  }
  const newId = 'CP-' + (203 + campaigns.length);
  campaigns.unshift({
    id: newId,
    title: f.title.trim(),
    type: f.type,
    location: f.location.trim(),
    date: f.date || '2026-12-25',
    deadline: f.deadline || f.date || '2026-12-24',
    capacity: Math.max(1, Number(f.capacity || 50)),
    registered: 0,
    status: 'Pending Admin Approval',
    desc: (f.desc || '').trim(),
    creatorName: currentUser.name,
    creatorPhone: currentUser.phone,
    orgTeam: f.orgTeam.trim(),
    memberName: f.memberName.trim(),
    memberPhone: f.memberPhone.trim(),
    campaignOutcome: '',
    outcomePendingAdmin: ''
  });
  notifications.unshift(`Citizen ${currentUser.name} sent campaign "${f.title}" (${newId}) to Admin for publishing approval.`);
  closeModal();
  render();
  toast('Campaign publish request sent to Admin!');
}

function submitDonation(id){
  const tf = fundPosts.find(x => x.id === id) || fundPosts[0];
  if(!tf || isFundCompleted(tf)){
    closeModal();
    showWarningModal('This donation/fund campaign is already completed. You cannot donate to a completed fund.');
    return;
  }
  const f = readModal();
  if(!f.name || !f.amount || !f.tx){ toast('Fill all donation details'); return; }
  currentUser.donatedFunds[tf.id] = true;
  donations.unshift({ name: f.name, amount: f.amount, method: f.method, tx: f.tx, fundId: tf.id, fund: tf.title, status: 'Pending' });
  closeModal(); render(); toast('Donation submitted for Admin verification!');
}

function submitFund(){
  const f = readModal();
  if(!f.title) return;
  fundPosts.unshift({ id: 'FD-' + (303 + fundPosts.length), title: f.title, purpose: f.purpose, location: f.location, target: Number(f.target || 0), collected: 0, donors: 0, expense: 0, status: 'Active', dispatchedToDept: false });
  closeModal(); render(); toast('Fund post created!');
}
