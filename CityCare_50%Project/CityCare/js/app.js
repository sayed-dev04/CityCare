
function render(){
  persistWorkspace();
  document.getElementById('currentRole').textContent = loggedAccount ? (loggedAccount.role || 'Citizen') : role;
  document.getElementById('avatar').textContent = loggedAccount ? (loggedAccount.name || 'User').trim().split(/\\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase() : role.slice(0, 2).toUpperCase();
  document.getElementById('crumb').textContent = page;
  setNav();

  const views = {
    'Dashboard': dashboard,
    'Report a Problem': reportPage,
    'My Complaints': complaintsPage,
    'Review Reports': complaintsPage,
    'Departments & Queue': departmentsPage,
    'Field Tasks': tasksPage,
    'Verification': verifyPage,
    'Notifications': notificationsPage,
    'Notice Board': noticePage,
    'Notice Management': noticePage,
    'Notice Requests': noticeRequestsPage,
    'Blood Donation': bloodPage,
    'Donor Connections': bloodPage,
    'Campaigns': campaignPage,
    'Campaign Posts': campaignPage,
    'Donate': donatePage,
    'Donation & Fund Posts': fundPage,
    'Fund Tasks': deptFundPage,
    'Help Requests': requestsPage,
    'Citizen Requests': requestsPage,
    'Fund & Item Verification': supervisorFundVerifyPage,
    'Report Discrepancy': reportDiscrepancyPage,
    'Final Reports': reportsPage
  };

  const fn = views[page] || dashboard;
  document.getElementById('content').innerHTML = fn();
  if(page === 'Dashboard') setTimeout(initCategoryChart, 50);
}

localStorage.removeItem(LEGACY_STATE_KEY);
for(let i=localStorage.length-1;i>=0;i--){
  const key=localStorage.key(i);
  if(key && key.startsWith(OLD_ACCOUNT_STATE_PREFIX)) localStorage.removeItem(key);
}
updateClock();
getAccounts();
updateRoleCodeField();
