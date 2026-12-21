
const roles = {
  Citizen: [
    ['Dashboard', 'fa-chart-pie'],
    ['Report a Problem', 'fa-circle-plus'],
    ['My Complaints', 'fa-clipboard-list'],
    ['Notice Board', 'fa-bullhorn'],
    ['Blood Donation', 'fa-droplet'],
    ['Campaigns', 'fa-hand-holding-heart'],
    ['Donate', 'fa-sack-dollar'],
    ['Help Requests', 'fa-hand-holding-hand'],
    ['Notifications', 'fa-bell']
  ],
  Admin: [
    ['Dashboard', 'fa-chart-pie'],
    ['Review Reports', 'fa-clipboard-check'],
    ['Notice Management', 'fa-bullhorn'],
    ['Donor Connections', 'fa-droplet'],
    ['Campaign Posts', 'fa-hand-holding-heart'],
    ['Donation & Fund Posts', 'fa-sack-dollar'],
    ['Citizen Requests', 'fa-hand-holding-hand'],
    ['Notifications', 'fa-bell']
  ],
  Department: [
    ['Dashboard', 'fa-chart-pie'],
    ['Departments & Queue', 'fa-building-shield'],
    ['Notice Requests', 'fa-bullhorn'],
    ['Fund Tasks', 'fa-boxes-packing'],
    ['Notifications', 'fa-bell']
  ],
  'Field Worker': [
    ['Dashboard', 'fa-chart-pie'],
    ['Field Tasks', 'fa-list-check'],
    ['Notifications', 'fa-bell']
  ],
  Supervisor: [
    ['Dashboard', 'fa-chart-pie'],
    ['Verification', 'fa-square-check'],
    ['Fund & Item Verification', 'fa-file-invoice-dollar'],
    ['Report Discrepancy', 'fa-triangle-exclamation'],
    ['Final Reports', 'fa-file-shield'],
    ['Notifications', 'fa-bell']
  ]
};

let role = 'Citizen';
let page = 'Dashboard';
let nextId = 104;
let analyticsChart = null;

const categoryToDept = {
  'Road Maintenance': 'Road Maintenance Department',
  'Drainage': 'Drainage Department',
  'Electricity': 'Electricity Department',
  'Waste Management': 'Waste Management Department'
};

const currentUser = {
  name: 'Demo Citizen',
  phone: '01700000000',
  isRegisteredDonor: false,
  donorBlood: 'O+',
  donorArea: 'Mirpur',
  donorAvailable: 'Available',
  registeredCampaigns: {},
  donatedFunds: {}
};

let complaints = [
  {
    id: 101,
    title: 'Waterlogging near Main Gate',
    category: 'Drainage',
    location: 'UIU Main Gate, Dhaka',
    desc: 'Stagnant rainwater on road causing severe traffic congestion.',
    status: 'In Progress',
    department: 'Drainage Department',
    workerNames: ['Rahim Ahmed'],
    priority: 'High',
    date: 'Today',
    workReport: '',
    history: [
      ['Submitted', 'Citizen submitted complaint'],
      ['Approved', 'Admin verified and approved report with High priority'],
      ['Assigned', 'Assigned to Drainage Department'],
      ['In Progress', 'Field worker started repair work on site']
    ]
  },
  {
    id: 102,
    title: 'Broken Streetlight Pole #12',
    category: 'Electricity',
    location: 'Bashundhara R/A, Road 4',
    desc: 'Streetlight pole dark at night creating serious safety risk.',
    status: 'Submitted',
    department: 'Electricity Department',
    workerNames: [],
    priority: 'Medium',
    date: 'Today',
    workReport: '',
    history: [
      ['Submitted', 'Citizen submitted complaint']
    ]
  },
  {
    id: 103,
    title: 'Overflowing Waste Bins in Block C',
    category: 'Waste Management',
    location: 'Block C, Main Lane',
    desc: 'Waste bins overflowing for 3 days without collection.',
    status: 'Completed',
    department: 'Waste Management Department',
    workerNames: ['Karim Uddin'],
    priority: 'Low',
    date: 'Yesterday',
    workReport: 'Cleared all 4 overflowing garbage containers, sanitized the roadside perimeter, and transported waste to the transfer station.',
    history: [
      ['Submitted', 'Citizen submitted complaint'],
      ['Approved', 'Admin approved and routed report'],
      ['Assigned', 'Assigned to Waste Management Department'],
      ['In Progress', 'Field team dispatched for cleanup'],
      ['Completed', 'Worker completed cleanup and submitted report']
    ]
  }
];

let notifications = [
  'Your complaint #101 is currently In Progress.',
  'Complaint #103 has been completed and is awaiting supervisor verification.'
];

let workers = [
  { name: 'Rahim Ahmed', dept: 'Drainage Department' },
  { name: 'Karim Uddin', dept: 'Waste Management Department' },
  { name: 'Sakib Hasan', dept: 'Road Maintenance Department' },
  { name: 'Tanvir Hossain', dept: 'Electricity Department' }
];

let notices = [
  {id:'NT-1',title:'Community Clean-up Drive',dept:'Waste Management Department',date:'25 Nov 2026',status:'Published',body:'Residents are requested to join the community clean-up activity on Friday morning.'},
  {id:'NT-2',title:'Water Supply & Drainage Maintenance',dept:'Drainage Department',date:'23 Nov 2026',status:'Published',body:'Temporary drainage clearing work will take place in Block B & C.'}
];

let campaigns = [
  {
    id:'CP-201',
    title:'Free Medical Camp',
    type:'Health',
    location:'Mirpur Community Centre',
    date:'2026-12-15',
    deadline:'2026-12-12',
    capacity:100,
    registered:42,
    status:'Published',
    desc:'Free basic health check-up for local residents.',
    creatorName:'Azmayen Awosaf',
    creatorPhone:'01700000000',
    orgTeam:'Mirpur Youth Health Volunteers',
    memberName:'Dr. Rafiqul Islam & Team (6 Members)',
    memberPhone:'01711223344',
    campaignOutcome:'42 local residents received free blood pressure, diabetes screening, and primary medicines.',
    outcomePendingAdmin:'',
    campaignUpdates:[
      {
        id:'UPD-1',
        text:'Morning setup completed with 2 doctors and health check-up desk ready.',
        author:'Azmayen Awosaf (Mirpur Youth Health Volunteers)',
        time:'15 Dec 2026, 09:30 AM',
        status:'Published'
      },
      {
        id:'UPD-2',
        text:'42 local residents received free blood pressure, diabetes screening, and primary medicines.',
        author:'Azmayen Awosaf (Mirpur Youth Health Volunteers)',
        time:'15 Dec 2026, 02:15 PM',
        status:'Published'
      }
    ]
  },
  {
    id:'CP-202',
    title:'Winter Clothes Distribution',
    type:'Community Support',
    location:'Pallabi, Dhaka',
    date:'2026-12-20',
    deadline:'2026-12-17',
    capacity:150,
    registered:76,
    status:'Published',
    desc:'Winter clothes distribution for families in need.',
    creatorName:'Nusrat Jahan',
    creatorPhone:'01700000002',
    orgTeam:'Pallabi Care Foundation',
    memberName:'Nusrat Jahan, Tanvir & 4 Volunteers',
    memberPhone:'01700000002',
    campaignOutcome:'',
    outcomePendingAdmin:'',
    campaignUpdates:[]
  }
];

let donors = [
  {id:'DN-1',name:'Sakib Hasan',blood:'B+',area:'Mirpur',phone:'01700000001',available:'Available'},
  {id:'DN-2',name:'Nusrat Jahan',blood:'O+',area:'Pallabi',phone:'01700000002',available:'Available'},
  {id:'DN-3',name:'Tanvir Ahmed',blood:'A-',area:'Kazipara',phone:'01700000003',available:'Unavailable'}
];

let donorRequests = [
  {id:'DR-601',requester:'Azmayen Awosaf',requesterPhone:'01700000000',blood:'B+',area:'Mirpur',need:'Urgent blood for surgery',status:'Pending Admin Approval',match:'Sakib Hasan (01700000001)',adminNote:''}
];

let fundPosts = [
  {id:'FD-301',title:'Flood Relief Support',purpose:'Food, drinking water and medicine for 30 families.',target:50000,collected:32500,donors:18,status:'Active',expense:0,location:'Savar, Dhaka',dispatchedToDept:false},
  {id:'FD-302',title:'Winter Essentials for Children',purpose:'Blankets and warm clothes for children.',target:30000,collected:30000,donors:24,status:'Completed',expense:28500,location:'Pallabi, Dhaka',dispatchedToDept:true}
];

let requests = [
  {id:'RQ-401',title:'Support for a damaged community water pump',type:'Work Request',area:'Mirpur',status:'Pending Admin Review'},
  {id:'RQ-402',title:'Emergency food support for 15 families',type:'Support Request',area:'Pallabi',status:'Approved'}
];

let fundTasks = [
  {
    id:'FT-501',
    title:'Relief: Winter Essentials for Children',
    fundId:'FD-302',
    location:'Pallabi, Dhaka',
    workers:['Sakib Hasan', 'Tanvir Hossain'],
    status:'Submitted',
    details:'Distribute 60 blankets and warm clothes to registered low-income families in Pallabi.',
    allocatedBudget: 30000,
    spentAmount: 28500,
    itemBreakdown: '60 Fleece Blankets (BDT 21,000) + 60 Winter Sweaters (BDT 6,500) + Local Transport (BDT 1,000)',
    voucherRef: 'VCH-2026-884',
    evidence:'Distributed all 60 packages with signed beneficiary list and store purchase receipts.'
  }
];

let supervisorDiscrepancies = [];
let registrations = [];
let donations = [];

/* --- UTILITIES --- */
function toast(msg){
  const t = document.getElementById('toast');
  if(!t) return;
  t.textContent = msg;
  t.className = 'toast show';
  setTimeout(() => { if(t) t.className = 'toast'; }, 2800);
}


/* --- ACCOUNT, LOGIN & PERSISTENT REGISTERED ACCOUNTS --- */
const ACCOUNT_KEY = 'citycare_accounts_v1';
const LEGACY_STATE_KEY = 'citycare_workspace_v1';
const OLD_ACCOUNT_STATE_PREFIX = 'citycare_workspace_account_';
const SHARED_STATE_KEY = 'citycare_shared_workspace_v2';
let loggedAccount = null;
let authTab = 'login';

function getAccounts(){
  try{
    const saved = JSON.parse(localStorage.getItem(ACCOUNT_KEY) || '[]');
    if(Array.isArray(saved)){
      // Only accounts created through registration are allowed to authenticate.
      // Remove legacy demo accounts from older versions.
      const realAccounts = saved.filter(a => a && !a.demo &&
        !['C001','A001','D001','W001','S001'].includes(String(a.id || '').toUpperCase()));
      realAccounts.forEach(a=>{
        if(a.role === 'Worker') a.role = 'Field Worker';
      });
      if(realAccounts.length !== saved.length){
        localStorage.setItem(ACCOUNT_KEY, JSON.stringify(realAccounts));
      }
      return realAccounts;
    }
  }catch(e){}
  localStorage.setItem(ACCOUNT_KEY, '[]');
  return [];
}

function showAuthError(message){
  const el=document.getElementById('authError');
  el.textContent=message; el.classList.add('show');
}

function clearAuthError(){
  const el=document.getElementById('authError');
  el.textContent=''; el.classList.remove('show');
}

function updateRoleCodeField(){
  const selected=document.getElementById('regRole').value;
  const wrap=document.getElementById('roleCodeWrap');
  const input=document.getElementById('regRoleCode');
  const protectedRoles={Admin:'admin101',Department:'dept101',Supervisor:'super101',Worker:'work102'};
  const needsCode=Object.prototype.hasOwnProperty.call(protectedRoles,selected);
  wrap.style.display=needsCode?'grid':'none';
  input.required=needsCode;
  if(!needsCode) input.value='';
  document.getElementById('roleCodeLabel').textContent=selected+' verification code';
}

function switchAuthTab(tab){
  authTab=tab;
  document.getElementById('loginTab').classList.toggle('active',tab==='login');
  document.getElementById('registerTab').classList.toggle('active',tab==='register');
  document.getElementById('loginForm').style.display=tab==='login'?'grid':'none';
  document.getElementById('registerForm').style.display=tab==='register'?'grid':'none';
  document.getElementById('registrationSuccess').style.display='none';
  document.getElementById('authHeading').textContent=tab==='login'?'Welcome back':'Create your CityCare account';
  document.getElementById('authSubheading').textContent=tab==='login'?'Sign in to access your CityCare workspace.':'Register with your details to create a CityCare account.';
  clearAuthError();
  if(tab==='register') updateRoleCodeField();
}

function enterWorkspace(account){
  loggedAccount=account;
  role=account.role || 'Citizen';
  currentUser.name=account.name;
  currentUser.phone=account.phone || '';
  currentUser.area=account.area || '';
  currentUser.email=account.email || '';
  currentUser.registrationId=account.id || '';
  currentUser.role=role;
  const app=document.getElementById('cityApp');
  app.classList.add('authenticated');
  document.getElementById('authScreen').style.display='none';
  document.getElementById('currentRole').textContent=role;
  document.getElementById('avatar').textContent=(account.name || 'User').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
  page='Dashboard';
  resetWorkspaceData();
}

function handleLogin(e){
  e.preventDefault();
  const id=document.getElementById('loginId').value.trim().toUpperCase();
  const password=document.getElementById('loginPassword').value;
  const account=getAccounts().find(a=>(a.id || '').toUpperCase()===id && a.password===password);
  if(!account){showAuthError('Incorrect Registration ID or password. Please try again.');return;}
  clearAuthError();
  enterWorkspace(account);
  restoreWorkspace(account);
  render();
}

function makeNameCode(name){
  const words=String(name).trim().split(/\s+/).filter(Boolean);
  const first=words[0] || 'Us';
  const last=words.length>1 ? words[words.length-1] : first;
  const part=(first.slice(0,2).toLowerCase().replace(/^./,c=>c.toUpperCase())+
              last.slice(0,3).toLowerCase().replace(/^./,c=>c.toUpperCase()));
  return part.replace(/[^A-Za-z0-9]/g,'') || 'UsUs';
}

function generateRegistrationId(name, selectedRole, accounts){
  const roleInfo={Citizen:['C','Citizen'],Admin:['A','Admin'],Department:['D','Department'],Supervisor:['S','Supervisor'],Worker:['W','Field Worker']}[selectedRole];
  const base=makeNameCode(name)+'-'+roleInfo[0];
  let number=1, candidate='';
  do{
    candidate=base+String(number).padStart(2,'0');
    number++;
  }while(accounts.some(a=>(a.id||'').toUpperCase()===candidate.toUpperCase()));
  return candidate;
}

function handleRegister(e){
  e.preventDefault();
  clearAuthError();
  const name=document.getElementById('regName').value.trim();
  const phone=document.getElementById('regPhone').value.trim();
  const area=document.getElementById('regArea').value.trim();
  const selectedRole=document.getElementById('regRole').value;
  const roleCode=document.getElementById('regRoleCode').value.trim();
  const password=document.getElementById('regPassword').value;
  const confirm=document.getElementById('regConfirm').value;
  const expectedCodes={Admin:'admin101',Department:'dept101',Supervisor:'super101',Worker:'work102'};
  if(!name||!phone||!area||!selectedRole||!password||!confirm){showAuthError('Please complete every required field.');return;}
  if(password!==confirm){showAuthError('Password and confirm password do not match.');return;}
  if(password.length<8){showAuthError('Password must be at least 8 characters.');return;}
  if(expectedCodes[selectedRole] && roleCode!==expectedCodes[selectedRole]){
    showAuthError('Incorrect '+selectedRole+' verification code. Registration was rejected.');
    return;
  }
  const accounts=getAccounts();
  const storedRole=selectedRole==='Worker'?'Field Worker':selectedRole;
  const id=generateRegistrationId(name,selectedRole,accounts);
  const account={id,name,phone,area,password,role:storedRole,demo:false,createdAt:new Date().toISOString()};
  accounts.push(account);
  localStorage.setItem(ACCOUNT_KEY,JSON.stringify(accounts));
  document.getElementById('registerForm').reset();
  document.getElementById('successName').textContent='Full Name: '+name;
  document.getElementById('successId').textContent=id;
  document.getElementById('successRole').textContent='Role: '+selectedRole;
  document.getElementById('registerForm').style.display='none';
  document.getElementById('registrationSuccess').style.display='block';
  document.getElementById('authHeading').textContent='Your account is ready';
  document.getElementById('authSubheading').textContent='Registration completed. Sign in with your new Registration ID.';
}

function continueToLogin(){
  const id=document.getElementById('successId').textContent;
  document.getElementById('registrationSuccess').style.display='none';
  switchAuthTab('login');
  document.getElementById('loginId').value=id;
}

function resetWorkspaceData(){
  complaints=[];
  notifications=[];
  workers=[];
  notices=[];
  campaigns=[];
  donors=[];
  donorRequests=[];
  fundPosts=[];
  requests=[];
  fundTasks=[];
  supervisorDiscrepancies=[];
  registrations=[];
  donations=[];
  nextId=104;
}

function logout(){
  persistWorkspace();
  loggedAccount=null;
  resetWorkspaceData();
  document.getElementById('cityApp').classList.remove('authenticated');
  document.getElementById('authScreen').style.display='flex';
  document.getElementById('loginForm').reset();
  document.getElementById('registerForm').reset();
  switchAuthTab('login');
}

function deleteCurrentAccount(){
  if(!loggedAccount)return;
  const accountName=loggedAccount.name || 'this account';
  const accountId=loggedAccount.id;
  if(!window.confirm('Delete '+accountName+' account permanently? Your login account will be deleted. Shared CityCare records and campaigns will remain available to the relevant roles. This cannot be undone.'))return;
  const remaining=getAccounts().filter(a=>String(a.id).toUpperCase()!==String(accountId).toUpperCase());
  localStorage.setItem(ACCOUNT_KEY,JSON.stringify(remaining));
  loggedAccount=null;
  resetWorkspaceData();
  document.getElementById('cityApp').classList.remove('authenticated');
  document.getElementById('authScreen').style.display='flex';
  document.getElementById('loginForm').reset();
  document.getElementById('registerForm').reset();
  switchAuthTab('login');
  toast('Account deleted. Shared CityCare records were kept.');
}

function persistWorkspace(){
  if(!loggedAccount)return;
  try{
    // Operational records are shared across roles, not isolated per login.
    const state={complaints,notifications,workers,notices,campaigns,donors,donorRequests,fundPosts,requests,fundTasks,supervisorDiscrepancies,registrations,donations,nextId};
    localStorage.setItem(SHARED_STATE_KEY,JSON.stringify(state));
  }catch(e){console.warn('CityCare could not save shared workspace data',e);}
}

function restoreWorkspace(account){
  resetWorkspaceData();
  try{
    const s=JSON.parse(localStorage.getItem(SHARED_STATE_KEY)||'null');
    if(!s)return;
    if(Array.isArray(s.complaints)) complaints=s.complaints;
    if(Array.isArray(s.notifications)) notifications=s.notifications;
    if(Array.isArray(s.workers)) workers=s.workers;
    if(Array.isArray(s.notices)) notices=s.notices;
    if(Array.isArray(s.campaigns)) campaigns=s.campaigns;
    if(Array.isArray(s.donors)) donors=s.donors;
    if(Array.isArray(s.donorRequests)) donorRequests=s.donorRequests;
    if(Array.isArray(s.fundPosts)) fundPosts=s.fundPosts;
    if(Array.isArray(s.requests)) requests=s.requests;
    if(Array.isArray(s.fundTasks)) fundTasks=s.fundTasks;
    if(Array.isArray(s.supervisorDiscrepancies)) supervisorDiscrepancies=s.supervisorDiscrepancies;
    if(Array.isArray(s.registrations)) registrations=s.registrations;
    if(Array.isArray(s.donations)) donations=s.donations;
    if(Number.isFinite(s.nextId)) nextId=s.nextId;
  }catch(e){console.warn('Shared CityCare data could not be restored',e);}
}

function updateClock(){
  const now = new Date();
  const timeStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' · ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const el = document.getElementById('liveClock');
  if(el) el.innerHTML = `<i class="fa-regular fa-clock"></i> ${timeStr}`;
}
setInterval(updateClock, 1000);

function toggleMenu(){
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('overlay').classList.toggle('open');
}

function go(p){
  page = p;
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('overlay').classList.remove('open');
  render();
}

function setNav(){
  const list = roles[role] || roles.Citizen;
  const el = document.getElementById('nav');
  if(!el) return;
  el.innerHTML = list.map(([name, icon]) =>
    `<button type="button" class="${page === name ? 'active' : ''}" onclick="go('${name}')"><span class="ico"><i class="fa-solid ${icon}"></i></span>${name}</button>`
  ).join('');
}

const ALL_DEPARTMENTS = [
  'Road Maintenance Department',
  'Drainage Department',
  'Electricity Department',
  'Waste Management Department',
  'Community Relief Department'
];

function getWorkerName(w){
  return typeof w === 'string' ? w : (w && w.name ? w.name : '');
}

function getWorkerDept(w){
  if(typeof w === 'object' && w && w.dept) return w.dept;
  const found = workers.find(x => getWorkerName(x) === getWorkerName(w));
  return found && found.dept ? found.dept : 'General Department';
}

function getBusyWorkerMap(){
  const busy = {}; // workerName -> task label
  complaints.forEach(c => {
    if(!['Resolved', 'Rejected'].includes(c.status)){
      (c.workerNames || []).forEach(wn => {
        const name = getWorkerName(wn);
        if(name && !busy[name]) busy[name] = `Complaint #${c.id} (${c.title})`;
      });
    }
  });
  fundTasks.forEach(t => {
    if(!['Approved', 'Rejected'].includes(t.status)){
      (t.workers || []).forEach(wn => {
        const name = getWorkerName(wn);
        if(name && !busy[name]) busy[name] = `Relief Task ${t.id} (${t.title})`;
      });
    }
  });
  return busy;
}

function isWorkerBusy(name){
  return Boolean(getBusyWorkerMap()[name]);
}

function formatWorkers(arr){
  const names = (arr || []).map(getWorkerName).filter(Boolean);
  if(names.length === 0) return 'Not assigned';
  if(names.length === 1) return names[0];
  if(names.length === 2) return names[0] + ' and ' + names[1];
  return names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
}

function statusBadge(s){
  const c = String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return `<span class="status ${c}">${s}</span>`;
}

function stat(label, val, icon){
  return `<div class="stat"><div><div class="stat-label">${label}</div><div class="stat-value">${val}</div></div><div class="stat-icon"><i class="fa-solid ${icon}"></i></div></div>`;
}

function panel(title, sub, body, act = ''){
  return `<div class="panel"><div class="panel-head"><div><h2>${title}</h2>${sub ? `<div class="panel-sub">${sub}</div>` : ''}</div>${act}</div>${body}</div>`;
}

function welcome(title, desc, btn = ''){
  return `<div class="welcome"><div><div class="eyebrow">${role} workspace · ${loggedAccount ? loggedAccount.id : ''}</div><h1>Welcome, ${loggedAccount ? loggedAccount.name : role}</h1><p>${desc}</p>${loggedAccount ? `<p style="margin-top:6px"><b>Registration ID:</b> ${loggedAccount.id} &nbsp; <b>Role:</b> ${loggedAccount.role}</p>` : ''}</div><div>${btn}</div></div>`;
}

function table(headers, rows){
  const ths = headers.map(h => `<th>${h}</th>`).join('');
  const body = rows.length ? rows.join('') : `<tr><td colspan="${headers.length}" class="empty">No records found</td></tr>`;
  return `<div class="table-wrap"><table><thead><tr>${ths}</tr></thead><tbody>${body}</tbody></table></div>`;
}

function row(cells){
  return `<tr>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`;
}

function find(id){ return complaints.find(c => c.id === Number(id)); }

function addHistory(c, s, msg){
  c.status = s;
  c.history.push([s, msg]);
  notifications.unshift(`Complaint #${c.id}: ${msg}.`);
}

function sumCollected(){
  return fundPosts.reduce((acc, f) => acc + Number(f.collected || 0), 0);
}

function sumExpenses(){
  return fundPosts.reduce((acc, f) => acc + Number(f.expense || 0), 0);
}

function leftOverFromCompletedWork(f){
  // Only leftover/saved balance from completed work (collected minus expense minus any leftover already used elsewhere)
  if(!isFundCompleted(f) && Number(f.expense || 0) <= 0) return 0;
  return Math.max(0, Number(f.collected || 0) - Number(f.expense || 0) - Number(f.remainUsedOut || 0));
}

function sumRemaining(){
  return fundPosts.reduce((acc, f) => acc + leftOverFromCompletedWork(f), 0);
}

function rawRemainOf(f){
  return leftOverFromCompletedWork(f);
}

function rawExtraOf(f){
  return Math.max(0, Number(f.expense || 0) - Number(f.collected || 0));
}

function coveredExtraOf(f){
  return Math.min(rawExtraOf(f), Number(f.coveredFromRemain || 0));
}

function extraExpenseOf(f){
  return Math.max(0, rawExtraOf(f) - coveredExtraOf(f));
}

function sumExtraExpenses(){
  return fundPosts.reduce((acc, f) => acc + extraExpenseOf(f), 0);
}

function totalAvailableRemainingPool(excludeId = null){
  return fundPosts
    .filter(f => f.id !== excludeId)
    .reduce((acc, f) => acc + rawRemainOf(f), 0);
}

function sumDueTarget(){
  return fundPosts.reduce((acc, f) => acc + Math.max(0, Number(f.target || 0) - Number(f.collected || 0)), 0);
}

function sumDebtBalance(){
  return sumExtraExpenses();
}

function availableFund(f){
  return rawRemainOf(f);
}

function isFundCompleted(f){
  const target = Number(f.target || 0);
  const collected = Number(f.collected || 0);
  return f.status === 'Completed' || (target > 0 && collected >= target);
}

function showModal(title, bodyHtml, footerHtml = ''){
  const old = document.getElementById('modal');
  if(old) old.remove();
  const m = document.createElement('div');
  m.id = 'modal';
  m.style.cssText = 'position:fixed;inset:0;background:rgba(16,36,61,.62);z-index:1050;display:flex;align-items:center;justify-content:center;padding:16px;backdrop-filter:blur(2px)';
  m.innerHTML = `<div style="background:#fff;border-radius:16px;padding:22px;width:min(620px,100%);max-height:90vh;overflow-y:auto;box-shadow:0 18px 45px rgba(0,0,0,.25);border:1px solid var(--line)">
    <div class="panel-head" style="margin-bottom:14px"><h2>${title}</h2><button type="button" class="btn light small" onclick="closeModal()"><i class="fa-solid fa-xmark"></i></button></div>
    <div id="modalBody">${bodyHtml}</div>
    ${footerHtml ? `<div class="form-actions">${footerHtml}</div>` : ''}
  </div>`;
  document.body.appendChild(m);
}

function closeModal(){
  const m = document.getElementById('modal');
  if(m) m.remove();
}

function showWarningModal(msg){
  showModal(
    '<i class="fa-solid fa-triangle-exclamation" style="color:var(--amber)"></i> Action Required',
    `<p style="font-size:13px;line-height:1.6;margin:0">${msg}</p>`,
    `<button type="button" class="btn" onclick="closeModal()">OK</button>`
  );
}

function readModal(){
  const out = {};
  document.querySelectorAll('#modalBody input, #modalBody textarea, #modalBody select').forEach(el => {
    out[el.id.replace('m_', '')] = el.value;
  });
  return out;
}

function dashboard(){
  const totalComplaints = complaints.length;
  const activeCases = complaints.filter(c => !['Resolved', 'Rejected'].includes(c.status)).length;
  const completedCases = complaints.filter(c => ['Completed', 'Resolved'].includes(c.status)).length;
  const pendingAdmin = complaints.filter(c => c.status === 'Submitted').length;

  const statsBy = {
    Citizen: [
      ['Total Complaints', totalComplaints, 'fa-clipboard-list'],
      ['Active Cases', activeCases, 'fa-hourglass-half'],
      ['Available Donors', donors.filter(d => d.available === 'Available').length, 'fa-droplet'],
      ['Open Campaigns', campaigns.filter(c => c.status === 'Published' && !isCampaignClosed(c)).length, 'fa-hand-holding-heart']
    ],
    Admin: [
      ['Verify TK', 'BDT ' + sumCollected().toLocaleString(), 'fa-sack-dollar'],
      ['Expenses', 'BDT ' + sumExpenses().toLocaleString(), 'fa-money-bill-transfer'],
      ['Due', 'BDT ' + sumDueTarget().toLocaleString(), 'fa-hourglass-half'],
      ['Leftover', 'BDT ' + sumRemaining().toLocaleString(), 'fa-wallet'],
      ['Debt Balance', 'BDT ' + sumDebtBalance().toLocaleString(), 'fa-scale-unbalanced'],
      ['Active Funds', fundPosts.filter(f => !isFundCompleted(f)).length + ' / ' + fundPosts.length, 'fa-hand-holding-heart']
    ],
    Department: [
      ['Dept Queue', complaints.filter(c => ['Approved', 'Assigned', 'In Progress', 'On Hold'].includes(c.status)).length, 'fa-building-shield'],
      ['Registered Workers', workers.length, 'fa-hard-hat'],
      ['Site Escalations', complaints.filter(c => c.workerIssue).length, 'fa-triangle-exclamation'],
      ['Dispatched Funds', fundPosts.filter(f => f.dispatchedToDept).length, 'fa-boxes-packing']
    ],
    'Field Worker': [
      ['Assigned Tasks', complaints.filter(c => ['Assigned', 'In Progress', 'Completed', 'On Hold'].includes(c.status)).length, 'fa-list-check'],
      ['In Progress', complaints.filter(c => c.status === 'In Progress').length, 'fa-person-digging'],
      ['On Hold (Site Issue)', complaints.filter(c => c.status === 'On Hold').length, 'fa-hand'],
      ['Sent to Supervisor', completedCases, 'fa-check-double']
    ],
    Supervisor: [
      ['Pending Verification', complaints.filter(c => c.status === 'Completed').length, 'fa-magnifying-glass'],
      ['Resolved Complaints', complaints.filter(c => c.status === 'Resolved').length, 'fa-circle-check'],
      ['Fund Tasks to Verify', fundTasks.filter(t => t.status === 'Submitted').length, 'fa-file-invoice-dollar'],
      ['Discrepancies Flagged', supervisorDiscrepancies.length, 'fa-triangle-exclamation']
    ]
  };

  const quick = {
    Citizen: [
      ['Report a Problem', 'Report a Problem', 'fa-circle-plus', 'Auto-route complaint to department'],
      ['My Complaints', 'My Complaints', 'fa-clipboard-list', 'Track timeline, edit rejected or delete'],
      ['Blood Donation', 'Blood Donation', 'fa-droplet', 'Register donor or request urgent blood'],
      ['Campaigns & Donate', 'Campaigns', 'fa-hand-holding-heart', 'Join community drives & verified funds']
    ],
    Admin: [
      ['Review Reports', 'Review Reports', 'fa-clipboard-check', 'Verify, set priority, edit or reject'],
      ['Manage Notices', 'Notice Management', 'fa-bullhorn', 'Publish or hide public announcements'],
      ['Donor Connections', 'Donor Connections', 'fa-droplet', 'Approve & match urgent blood requests'],
      ['Citizen Requests', 'Citizen Requests', 'fa-hand-holding-hand', 'Review citizen work & support requests']
    ],
    Department: [
      ['Department Queue', 'Departments & Queue', 'fa-building-shield', 'Manage staff registry & assign workers'],
      ['Notice Requests', 'Notice Requests', 'fa-bullhorn', 'Send public notice to Admin'],
      ['Fund Tasks', 'Fund Tasks', 'fa-boxes-packing', 'Assign workers to dispatched relief funds'],
      ['Notifications', 'Notifications', 'fa-bell', 'View escalations and system alerts']
    ],
    'Field Worker': [
      ['Field Tasks', 'Field Tasks', 'fa-list-check', 'Start work, send to supervisor or report site issue'],
      ['Notifications', 'Notifications', 'fa-bell', 'Check department instructions & alerts']
    ],
    Supervisor: [
      ['Verify Complaints', 'Verification', 'fa-square-check', 'Inspect work details, workers & approve/reject'],
      ['Fund & Item Audit', 'Fund & Item Verification', 'fa-file-invoice-dollar', 'Inspect expense receipt & approve/reject'],
      ['Report Discrepancy', 'Report Discrepancy', 'fa-triangle-exclamation', 'Flag major conflicts to Department'],
      ['Final Reports', 'Final Reports', 'fa-file-shield', 'Complete audit & resolution ledger']
    ]
  };

  const intro = {
    Citizen: ['Hello, Citizen', 'Report local city problems, track real-time progress, and participate in community programs.'],
    Admin: ['Admin Governance Dashboard', 'Verify new problem reports, set priorities, handle field alerts, and govern community initiatives.'],
    Department: ['Department Head Workspace', 'Manage field staff registry, assign workers to approved complaints, and handle site issues.'],
    'Field Worker': ['Field Worker Workspace', 'Execute assigned field tasks, report site obstacles, and submit completed work for verification.'],
    Supervisor: ['Supervisor Quality Verification', 'Inspect finished field work and relief expense receipts, approve resolutions, or reject/rework.']
  }[role];

  const statsHtml = (statsBy[role] || statsBy.Citizen).map(s => stat(s[0], s[1], s[2])).join('');
  const quickHtml = (quick[role] || quick.Citizen).map(q =>
    `<button type="button" class="quick" onclick="go('${q[1]}')"><span><i class="fa-solid ${q[2]}"></i></span><b>${q[0]}</b><small>${q[3]}</small></button>`
  ).join('');

  const recentNotes = notifications.slice(0, 5).map((n, idx) =>
    `<div class="activity-item"><span class="dot"></span><div><b>${n}</b><p>${idx === 0 ? 'Latest update' : 'System log'}</p></div></div>`
  ).join('');

  return welcome(intro[0], intro[1], role === 'Citizen' ? `<button type="button" class="btn" onclick="go('Report a Problem')"><i class="fa-solid fa-plus"></i> Report a Problem</button>` : '') +
    `<div class="stats">${statsHtml}</div>` +
    `<div class="grid2">
      <div>
        ${panel('Quick Workspace Shortcuts', 'Direct access to your role actions', `<div class="quick-grid">${quickHtml}</div>`)}
        ${panel('Recent System Notifications', 'Real-time workflow activity', `<div class="activity">${recentNotes || '<div class="empty">No notifications yet.</div>'}</div>`)}
      </div>
      <div>
        ${panel('Category Breakdown Chart', 'Live complaint distribution', '<div class="chart-container"><canvas id="categoryChart"></canvas></div>', '<span class="status published">Live Data</span>')}
        ${panel('CityCare Standard Protocol', '5-Stage End-to-End Resolution Flow', `
          <div class="timeline">
            <div class="event"><b>1. Citizen Report & Auto Routing</b><span>Citizen selects category; system auto-assigns department.</span></div>
            <div class="event"><b>2. Admin Verification</b><span>Admin edits description, adjusts category, and sets priority.</span></div>
            <div class="event"><b>3. Rejection / Resubmission</b><span>Rejected reports include feedback; Citizen can edit & resubmit.</span></div>
            <div class="event"><b>4. Worker Assignment & Escalation</b><span>Dept Head assigns staff; workers can report site problems.</span></div>
            <div class="event"><b>5. Supervisor Verification</b><span>Supervisor inspects full details & receipt before approving or rejecting.</span></div>
          </div>
        `)}
      </div>
    </div>`;
}

function initCategoryChart(){
  const canvas = document.getElementById('categoryChart');
  if(!canvas || typeof Chart === 'undefined') return;
  const counts = {
    'Road Maintenance': complaints.filter(c => c.category === 'Road Maintenance').length,
    'Drainage': complaints.filter(c => c.category === 'Drainage').length,
    'Electricity': complaints.filter(c => c.category === 'Electricity').length,
    'Waste Management': complaints.filter(c => c.category === 'Waste Management').length
  };
  if(analyticsChart) analyticsChart.destroy();
  analyticsChart = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: Object.keys(counts),
      datasets: [{
        data: Object.values(counts),
        backgroundColor: ['#2563eb', '#0f9f91', '#d18a18', '#dc5656'],
        borderWidth: 2,
        borderColor: '#ffffff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } }
      }
    }
  });
}

function renderComplaintWorkerPoolHtml(complaintId, taskDept){
  const busyMap = getBusyWorkerMap();
  const filteredWorkers = workers.filter(w => {
    if(!taskDept) return true;
    return getWorkerDept(w) === taskDept;
  });
  const opts = `<option value="">-- Select Available ${taskDept || ''} Worker --</option>` + filteredWorkers.map(w => {
    const wName = getWorkerName(w);
    const wDept = getWorkerDept(w);
    const busyTask = busyMap[wName];
    if(busyTask){
      return `<option value="${wName.replace(/"/g, '&quot;')}" disabled>${wName} (${wDept}) — Busy (${busyTask})</option>`;
    }
    return `<option value="${wName.replace(/"/g, '&quot;')}">${wName} (${wDept}) — Available</option>`;
  }).join('');

  return `<select id="complaintWorkerSelect_${complaintId}" class="worker-select-${complaintId}" style="width:100%;border:1px solid #cdd8e6;border-radius:8px;padding:8px 10px;font-size:12px;font-weight:600;background:#fff;color:var(--navy)">
    ${opts}
  </select>`;
}

function notificationsPage(){
  const body = notifications.map(n =>
    `<div class="ticket"><p><i class="fa-solid fa-bell" style="color:var(--blue);margin-right:8px"></i> ${n}</p></div>`
  ).join('');
  return welcome('Notifications Feed', 'Chronological log of all complaint, department, and community updates.') +
    panel('All System Updates', `${notifications.length} Updates`, body || '<div class="empty">No notifications available.</div>');
}

function openExtraForm(type, extra = ''){
  const configs = {
    notice: ['Publish Direct Notice', [['title','Notice Title','text','Heading'],['dept','Department','text','Admin'],['body','Notice Body','textarea','Write notice details']], 'submitNotice'],
    deptnotice: ['Submit Department Notice Request', [['title','Notice Title','text','Heading'],['body','Notice Body','textarea','Write notice details']], 'submitDeptNotice'],
    donor: ['Blood Donor Registration', [['name','Full Name','text',currentUser.name],['blood','Blood Group','select','',['A+','A-','B+','B-','O+','O-','AB+','AB-']],['area','Area','text','Mirpur'],['phone','Phone Number','tel',currentUser.phone]], 'submitDonor'],
    donorReq: ['Urgent Blood Request', [['requester','Your Name','text',currentUser.name],['phone','Your Phone Number','tel',currentUser.phone],['blood','Blood Needed','select','',['A+','A-','B+','B-','O+','O-','AB+','AB-']],['area','Area/Hospital','text','Hospital Name'],['need','Urgency Reason','textarea','Surgery/Emergency']], 'submitDonorReq'],
    campaign: ['Create Campaign & Request Admin Publish', [['title','Campaign Title','text','e.g. Free Eye Check-up Camp'],['type','Category','select','',['Health','Community Support','Education','Environment']],['capacity','Capacity','number','100'],['location','Location','text','Venue / Area'],['orgTeam','Organization Team Name','text','e.g. Dhanmondi Youth Welfare Team'],['memberName','Member Name(s)','text','e.g. Tanvir Ahmed, Sadia Islam'],['memberPhone','Member Contact Number','tel','017XXXXXXXX'],['date','Campaign Date','date',''],['deadline','Registration Deadline','date',''],['desc','Campaign Details','textarea','Describe campaign purpose, schedule & services']], 'submitCampaign'],
    donation: ['Make a Donation', [['name','Donor Name','text',currentUser.name],['amount','Amount (BDT)','number','1000'],['method','Payment Method','select','',['bKash','Nagad','Rocket','Bank Transfer']],['tx','Transaction ID (TxID)','text','TRX123456']], 'submitDonation'],
    fund: ['Post New Fund Campaign', [['title','Campaign Title','text','e.g. Flood Relief Fund'],['purpose','Purpose','textarea','Explain usage'],['location','Target Location','text','Savar'],['target','Target BDT','number','50000']], 'submitFund'],
    citizenReq: ['Request Work / Support', [['title','Request Title','text','e.g. Fix community water pump'],['type','Request Category','select','',['Work Request','Support Request']],['area','Area/Location','text','Mirpur 10']], 'submitCitizenReq'],
    discrepancy: ['Report Discrepancy to Dept', [['title','Discrepancy Summary','text','e.g. Cash amount mismatch'],['details','Details','textarea','Explain issue']], 'submitDiscrepancy']
  };
  const cfg = configs[type];
  if(!cfg) return;
  const fieldsHtml = '<div class="form-grid">' + cfg[1].map(f => {
    const [id, label, kind, ph, opts] = f;
    let ctrl = '';
    if(kind === 'textarea') ctrl = `<textarea id="m_${id}" placeholder="${ph || ''}"></textarea>`;
    else if(kind === 'select') ctrl = `<select id="m_${id}">${opts.map(o => `<option>${o}</option>`).join('')}</select>`;
    else ctrl = `<input id="m_${id}" type="${kind}" value="${ph || ''}" placeholder="${ph || ''}">`;
    return `<div class="field ${kind === 'textarea' ? 'full' : ''}"><label>${label}</label>${ctrl}</div>`;
  }).join('') + '</div>';

  showModal(
    cfg[0],
    fieldsHtml,
    `<button type="button" class="btn light" onclick="closeModal()">Cancel</button>
     <button type="button" class="btn" onclick="${cfg[2]}('${extra}')">Submit</button>`
  );
}
