var STORAGE_KEY = 'library_state_v1';
var roles = require('./roles.js');

function pad(n) {
  return n < 10 ? '0' + n : '' + n;
}

function formatDate(date) {
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
}

function addDays(days) {
  var d = new Date();
  d.setDate(d.getDate() + days);
  return formatDate(d);
}

function today() {
  return formatDate(new Date());
}

function defaultBooks() {
  return [
    {
      id: 'B001',
      title: '大学图书馆服务与创新',
      author: '李文博',
      isbn: '978-7-04-052118-3',
      publisher: '高等教育出版社',
      year: '2024',
      subject: '图书馆学',
      summary: '本书围绕高校图书馆的读者服务、馆藏建设与数字资源利用展开，适合作为图书馆学课程参考读物。',
      copies: [
        { id: 'C202400128', location: '中心馆 · 三层', callNo: 'G258/12', status: 'available' },
        { id: 'C202400129', location: '东区分馆 · 二层', callNo: 'G258/12', status: 'borrowed', due: '2026-12-05' },
        { id: 'C202400130', location: '中心馆 · 三层', callNo: 'G258/12', status: 'available' }
      ]
    },
    {
      id: 'B002',
      title: '信息检索与学术素养',
      author: '张宁',
      isbn: '978-7-301-29518-4',
      publisher: '北京大学出版社',
      year: '2023',
      subject: '信息检索',
      summary: '介绍信息检索方法、学术规范与文献管理，帮助读者提升查找和利用学术资源的能力。',
      copies: [
        { id: 'C202300071', location: '东区分馆 · 二层', callNo: 'G254/7', status: 'available' },
        { id: 'C202300072', location: '中心馆 · 三层', callNo: 'G254/7', status: 'borrowed', due: '2026-12-18' }
      ]
    },
    {
      id: 'B003',
      title: '数字图书馆建设实务',
      author: '王岚',
      isbn: '978-7-5013-6821-0',
      publisher: '国家图书馆出版社',
      year: '2024',
      subject: '数字图书馆',
      summary: '结合高校数字图书馆建设案例，讲解资源采购、平台整合与读者服务设计。',
      copies: [
        { id: 'C202400201', location: '中心馆 · 四层', callNo: 'G250/36', status: 'borrowed', due: '2026-12-10' },
        { id: 'C202400202', location: '西区分馆 · 一层', callNo: 'G250/36', status: 'reserved' }
      ]
    },
    {
      id: 'B004',
      title: '高校馆藏资源评价研究',
      author: '陈静',
      isbn: '978-7-5119-1128-6',
      publisher: '中国藏书出版社',
      year: '2022',
      subject: '馆藏评价',
      summary: '从利用率、周转率和读者满意度等角度讨论高校馆藏资源的评价方法。',
      copies: [
        { id: 'C202200088', location: '中心馆 · 三层', callNo: 'G253/19', status: 'available' },
        { id: 'C202200089', location: '东区分馆 · 二层', callNo: 'G253/19', status: 'borrowed', due: '2026-12-01' }
      ]
    },
    {
      id: 'B005',
      title: '阅读推广与读者服务',
      author: '赵敏',
      isbn: '978-7-301-31022-7',
      publisher: '北京大学出版社',
      year: '2023',
      subject: '读者服务',
      summary: '围绕高校阅读推广活动设计、社群运营和读者反馈机制展开论述。',
      copies: [
        { id: 'C202300121', location: '中心馆 · 二层', callNo: 'G252/9', status: 'available' },
        { id: 'C202300122', location: '西区分馆 · 一层', callNo: 'G252/9', status: 'available' }
      ]
    },
    {
      id: 'B006',
      title: '图书馆数据分析与应用',
      author: '刘洋',
      isbn: '978-7-121-45018-2',
      publisher: '电子工业出版社',
      year: '2025',
      subject: '数据分析',
      summary: '介绍流通数据、馆藏数据和用户行为数据的分析方法及其在图书馆决策中的应用。',
      copies: [
        { id: 'C202500011', location: '中心馆 · 四层', callNo: 'G250/42', status: 'available' },
        { id: 'C202500012', location: '东区分馆 · 二层', callNo: 'G250/42', status: 'borrowed', due: '2026-12-22' }
      ]
    }
  ];
}

function defaultSeats() {
  var defs = [
    { floor: '3F', area: '静音自习区', kind: 'reservation', prefix: 'A', count: 8 },
    { floor: '3F', area: '研讨区', kind: 'reservation', prefix: 'B', count: 4 },
    { floor: '3F', area: '自由座区', kind: 'free', prefix: 'C', count: 6 },
    { floor: '4F', area: '静音自习区', kind: 'reservation', prefix: 'A', count: 8 },
    { floor: '4F', area: '自由座区', kind: 'free', prefix: 'C', count: 6 }
  ];
  var seats = [];
  for (var i = 0; i < defs.length; i++) {
    var d = defs[i];
    for (var n = 1; n <= d.count; n++) {
      var no = d.prefix + ('00' + n).slice(-3);
      var status = 'available';
      if (d.kind === 'free' && (n === 2 || n === 5)) status = 'occupied';
      if (d.kind === 'reservation' && d.floor === '4F' && n === 3) status = 'reserved';
      seats.push({
        id: d.floor + '-' + no,
        floor: d.floor,
        area: d.area,
        kind: d.kind,
        no: no,
        status: status
      });
    }
  }
  return seats;
}

// 读者与人员档案：文档 F01「统一认证与读者信息」、架构「身份与读者信息」模块的核心实体
// role 由校园统一身份认证下发，系统不保存密码；status 控制账户能否办理业务
function defaultReaders() {
  return [
    { id: 'RD20231021', account: '20231021', name: '李明', type: '本科生', dept: '计算机学院', cardNo: 'C20231021', role: 'reader', status: '正常', maxBooks: 10, loanDays: 30, validUntil: '2027-07-01', createdAt: '2026-09-01' },
    { id: 'RD20222014', account: '20222014', name: '周雪', type: '研究生', dept: '信息管理学院', cardNo: 'C20222014', role: 'reader', status: '正常', maxBooks: 15, loanDays: 60, validUntil: '2027-07-01', createdAt: '2025-09-01' },
    { id: 'RDT00913', account: 'T00913', name: '吴昊', type: '教师', dept: '文学院', cardNo: 'CT00913', role: 'reader', status: '正常', maxBooks: 20, loanDays: 90, validUntil: '2028-07-01', createdAt: '2024-03-01' },
    { id: 'RDLIB001', account: 'LIB001', name: '王芳', type: '馆员', dept: '流通部', cardNo: 'CLIB001', role: 'circulation', status: '正常', maxBooks: 0, loanDays: 0, validUntil: '2028-12-31', createdAt: '2023-02-01' },
    { id: 'RDLIB002', account: 'LIB002', name: '陈静', type: '馆员', dept: '采编部', cardNo: 'CLIB002', role: 'acquisition', status: '正常', maxBooks: 0, loanDays: 0, validUntil: '2028-12-31', createdAt: '2023-02-01' },
    { id: 'RDADM001', account: 'ADM001', name: '赵敏', type: '管理员', dept: '信息技术部', cardNo: 'CADM001', role: 'admin', status: '正常', maxBooks: 0, loanDays: 0, validUntil: '2028-12-31', createdAt: '2022-08-01' }
  ];
}

// 消息通知：文档 F09「通知与审计」、F04「图书到馆后接收通知」、架构「通知审计模块」
function defaultMessages() {
  return [
    { id: 'M2026112901', account: '20231021', type: '到期提醒', title: '图书即将到期', content: '《信息检索与学术素养》将于 2026-12-20 到期，请及时归还或续借。', time: '2026-11-29 08:30', read: false },
    { id: 'M2026112902', account: '20231021', type: '到馆通知', title: '预约图书已到馆', content: '《数字图书馆建设实务》已到馆，请在 3 日内到中心馆办理借阅。', time: '2026-11-29 09:10', read: true }
  ];
}

function defaultState() {
  return {
    user: {
      loggedIn: false,
      name: '',
      account: '',
      cardNo: '',
      type: '本科生',
      role: 'reader',
      readerId: '',
      dept: '',
      maxBooks: 10,
      loanDays: 30,
      accountStatus: ''
    },
    books: defaultBooks(),
    // 读者与人员档案（统一认证目录，管理端可维护）
    readers: defaultReaders(),
    // 消息通知（到期 / 到馆 / 逾期 / 座位 / 申诉 / 系统公告）
    messages: defaultMessages(),
    loans: [
      { id: 'L20261101', bookId: 'B002', copyId: 'C202300071', title: '信息检索与学术素养', author: '张宁', due: '2026-12-20', renewLeft: 1, readerId: 'RD20231021', reader: '李明' },
      { id: 'L20261102', bookId: 'B001', copyId: 'C202400128', title: '大学图书馆服务与创新', author: '李文博', due: '2026-12-29', renewLeft: 1, readerId: 'RD20231021', reader: '李明' }
    ],
    reserves: [
      { id: 'R20261101', bookId: 'B003', title: '数字图书馆建设实务', author: '王岚', status: '到馆待取', readerId: 'RD20231021', reader: '李明' }
    ],
    history: [
      { id: 'H001', title: '图书馆学基础', author: '吴慰慈', returnDate: '2026-10-12', readerId: 'RD20231021', reader: '李明' },
      { id: 'H002', title: '信息资源建设', author: '肖希明', returnDate: '2026-09-28', readerId: 'RD20231021', reader: '李明' }
    ],
    seats: defaultSeats(),
    seatReservations: [],
    seatViolations: [],
    seatLocker: null,
    seatBannedUntil: '',
    seatConfig: {
      zoneRatio: 50,
      maxHours: 10,
      firstWindow: 30,
      secondWindow: '15:00—15:20',
      leaveMinutes: 30,
      violationLimit: 3,
      banDays: 7,
      openTime: '08:00',
      closeTime: '22:00',
      lockerCleanHours: 24,
      renewAheadMinutes: 15,
      violationClearDays: 60
    },
    // 逾期、遗失、损坏与赔偿记录（F07，流通馆员专属）
    fines: [
      { id: 'F20261101', loanId: 'L20261101', title: '信息检索与学术素养', readerId: 'RD20231021', reader: '李明', type: '逾期', days: 3, amount: 1.5, status: '待处理', channel: '校园缴费渠道', createdAt: '2026-11-29' },
      { id: 'F20261102', loanId: 'L20261102', title: '大学图书馆服务与创新', readerId: 'RD20231021', reader: '李明', type: '遗失', days: 0, amount: 58, status: '待处理', channel: '校园缴费渠道', createdAt: '2026-11-28' }
    ],
    // 采购批次（F06）：供应商、预算由采编登记，验收后生成条码并进入上架流程
    purchases: [
      { id: 'P20261101', title: '智能图书馆技术与应用', author: '周航', publisher: '科学出版社', qty: 3, supplier: '高校图书发行公司', budget: 240, status: '待验收', createdAt: '2026-11-25' },
      { id: 'P20261102', title: '文献计量学导论', author: '邱均平', publisher: '武汉大学出版社', qty: 2, supplier: '文献图书供应中心', budget: 136, status: '待验收', createdAt: '2026-11-26' }
    ],
    // 演示用账号目录（兼容旧版，新的人员档案以 readers 为准）
    staffAccounts: [
      { account: 'LIB001', name: '王芳', dept: '流通部', role: 'circulation' },
      { account: 'LIB002', name: '陈静', dept: '采编部', role: 'acquisition' },
      { account: 'ADM001', name: '赵敏', dept: '信息技术部', role: 'admin' },
      { account: '20231021', name: '李明', dept: '本科生', role: 'reader' }
    ],
    // 定时任务执行记录（架构：定时任务触发状态迁移）
    taskLogs: [],
    // 审计日志：所有管理侧写操作留痕
    auditLogs: []
  };
}

function initState() {
  var state = wx.getStorageSync(STORAGE_KEY);
  if (!state || !state.books) {
    state = defaultState();
    wx.setStorageSync(STORAGE_KEY, state);
  }
  return state;
}

function getState() {
  var state = wx.getStorageSync(STORAGE_KEY);
  if (!state || !state.books) {
    return initState();
  }
  var changed = false;
  if (!state.seats) { state.seats = defaultSeats(); changed = true; }
  if (!state.seatReservations) { state.seatReservations = []; changed = true; }
  if (!state.seatViolations) { state.seatViolations = []; changed = true; }
  if (state.seatLocker === undefined) { state.seatLocker = null; changed = true; }
  if (state.seatBannedUntil === undefined) { state.seatBannedUntil = ''; changed = true; }
  if (!state.user.role) { state.user.role = 'reader'; changed = true; }
  if (!state.seatConfig) { state.seatConfig = { zoneRatio: 50, maxHours: 10, firstWindow: 30, secondWindow: '15:00—15:20', leaveMinutes: 30, violationLimit: 3, banDays: 7 }; changed = true; }
  if (!state.seatConfig.openTime) { state.seatConfig.openTime = '08:00'; changed = true; }
  if (!state.seatConfig.closeTime) { state.seatConfig.closeTime = '22:00'; changed = true; }
  if (!state.seatConfig.lockerCleanHours) { state.seatConfig.lockerCleanHours = 24; changed = true; }
  if (!state.seatConfig.renewAheadMinutes) { state.seatConfig.renewAheadMinutes = 15; changed = true; }
  if (!state.seatConfig.violationClearDays) { state.seatConfig.violationClearDays = 60; changed = true; }
  if (!state.fines) { state.fines = []; changed = true; }
  if (!state.purchases) { state.purchases = []; changed = true; }
  if (!state.staffAccounts) { state.staffAccounts = []; changed = true; }
  if (!state.auditLogs) { state.auditLogs = []; changed = true; }
  // 新版本数据结构迁移：人员档案、消息通知、定时任务记录
  if (!state.readers) { state.readers = defaultReaders(); changed = true; }
  if (!state.messages) { state.messages = defaultMessages(); changed = true; }
  if (!state.taskLogs) { state.taskLogs = []; changed = true; }
  if (state.user.readerId === undefined) { state.user.readerId = ''; changed = true; }
  if (state.user.maxBooks === undefined) { state.user.maxBooks = 10; changed = true; }
  if (state.user.loanDays === undefined) { state.user.loanDays = 30; changed = true; }
  if (state.user.accountStatus === undefined) { state.user.accountStatus = ''; changed = true; }
  if (changed) saveState(state);
  return state;
}

function saveState(state) {
  wx.setStorageSync(STORAGE_KEY, state);
}

function getBook(bookId) {
  var state = getState();
  for (var i = 0; i < state.books.length; i++) {
    if (state.books[i].id === bookId) {
      return state.books[i];
    }
  }
  return null;
}

// 馆藏副本状态：可借、借出、预约中、遗失、维修（架构「数据层」）
function copyStatusText(status, due) {
  if (status === 'available') return '可借';
  if (status === 'reserved') return '预约中';
  if (status === 'borrowed') return due ? '借出 · ' + due + '到期' : '已借出';
  if (status === 'lost') return '遗失';
  if (status === 'maintenance') return '编目/维修中';
  return status;
}

function copyStatusClass(status) {
  if (status === 'available') return 'tag-ok';
  if (status === 'reserved') return 'tag-reserve';
  return 'tag-busy';
}

function getBookView(book) {
  if (!book) return null;
  var available = 0;
  var copies = [];
  for (var i = 0; i < book.copies.length; i++) {
    var c = book.copies[i];
    if (c.status === 'available') available++;
    copies.push({
      id: c.id,
      location: c.location,
      callNo: c.callNo,
      status: c.status,
      statusText: copyStatusText(c.status, c.due),
      statusClass: copyStatusClass(c.status)
    });
  }
  return {
    id: book.id,
    title: book.title,
    author: book.author,
    isbn: book.isbn,
    publisher: book.publisher,
    year: book.year,
    subject: book.subject,
    summary: book.summary,
    available: available,
    copies: copies,
    statusText: available > 0 ? '可借 ' + available + ' 册' : (book.copies.some(function(c) { return c.status === 'reserved'; }) ? '预约中' : '已借出'),
    statusClass: available > 0 ? 'tag-ok' : (book.copies.some(function(c) { return c.status === 'reserved'; }) ? 'tag-reserve' : 'tag-busy')
  };
}

function searchBooks(keyword, location, status) {
  var state = getState();
  var kw = (keyword || '').trim().toLowerCase();
  var result = [];
  for (var i = 0; i < state.books.length; i++) {
    var book = state.books[i];
    var haystack = (book.title + book.author + book.isbn + book.subject).toLowerCase();
    if (kw && haystack.indexOf(kw) === -1) continue;
    var view = getBookView(book);
    if (location && location !== '全部馆藏点') {
      var hasLocation = false;
      for (var j = 0; j < book.copies.length; j++) {
        if (book.copies[j].location.indexOf(location) !== -1) hasLocation = true;
      }
      if (!hasLocation) continue;
    }
    if (status === '可借' && view.available === 0) continue;
    if (status === '已借出' && view.available > 0) continue;
    if (status === '预约中' && view.statusText !== '预约中') continue;
    result.push(view);
  }
  return result;
}

function getUser() {
  return getState().user;
}

// 校园统一身份认证：校验人员目录，身份与读者类型由目录下发，系统不保存密码
function authenticate(account, password) {
  var state = getState();
  if (!account || !password) return { error: 'EMPTY', message: '请填写校园账号和密码' };
  var reader = null;
  for (var i = 0; i < state.readers.length; i++) {
    if (state.readers[i].account === account) { reader = state.readers[i]; break; }
  }
  if (!reader) return { error: 'ACCOUNT_NOT_FOUND', message: '账号不在读者目录中，请先由管理员录入人员信息' };
  if (reader.status !== '正常') return { error: 'ACCOUNT_DISABLED', message: '该账号已' + reader.status + '，请联系流通部处理' };
  if (reader.validUntil && reader.validUntil < today()) return { error: 'ACCOUNT_EXPIRED', message: '借书证已过期，请办理续期' };
  return { data: reader };
}

function login(profile) {
  var state = getState();
  var reader = null;
  if (profile && profile.account) {
    for (var i = 0; i < state.readers.length; i++) {
      if (state.readers[i].account === profile.account) { reader = state.readers[i]; break; }
    }
  }
  var r = reader || {};
  state.user = {
    loggedIn: true,
    name: r.name || (profile && profile.name) || '读者',
    account: (profile && profile.account) || '',
    cardNo: r.cardNo || (profile && profile.cardNo) || '',
    type: r.type || (profile && profile.type) || '本科生',
    role: r.role || (profile && profile.role) || 'reader',
    readerId: r.id || '',
    dept: r.dept || '',
    maxBooks: r.maxBooks === undefined ? 10 : r.maxBooks,
    loanDays: r.loanDays === undefined ? 30 : r.loanDays,
    accountStatus: r.status || '正常'
  };
  appendAudit(state, '登录', state.user.account || '微信快捷登录', '成功',
    '身份：' + roles.roleText(state.user.role) + (r.id ? ' · 档案 ' + r.id : ''));
  saveState(state);
  return state.user;
}

function logout() {
  var state = getState();
  var who = state.user.account || state.user.name || '未登录';
  var role = state.user.role;
  state.user.loggedIn = false;
  state.user.name = '';
  state.user.account = '';
  state.user.cardNo = '';
  state.user.role = 'reader';
  appendAudit(state, '退出登录', who, '成功', '退出前身份：' + roles.roleText(role), { name: who, account: who, role: role });
  saveState(state);
}

// 柜台借还：仅供流通馆员/管理员办理，读者自助借书仍走 borrowBook
function counterBorrow(bookId, copyId) {
  var denied = requirePerm('borrow.manage', '柜台借出', bookId);
  if (denied) return denied;
  var res = borrowBook(bookId, copyId);
  if (res.error) {
    logAudit('柜台借出', bookId, '失败', res.error);
    return res;
  }
  logAudit('柜台借出', bookId + ' ' + res.data.title, '成功', '副本 ' + res.data.copyId + '，到期 ' + res.data.due);
  return res;
}

function counterReturn(loanId) {
  var denied = requirePerm('borrow.manage', '柜台归还', loanId);
  if (denied) return denied;
  var state = getState();
  var title = '';
  for (var i = 0; i < state.loans.length; i++) {
    if (state.loans[i].id === loanId) title = state.loans[i].title;
  }
  var res = returnLoan(loanId);
  if (res.error) {
    logAudit('柜台归还', loanId, '失败', res.error);
    return res;
  }
  logAudit('柜台归还', loanId + ' ' + title, '成功', '副本已上架为可借');
  return res;
}

function getStats() {
  var state = getState();
  var overdue = 0;
  for (var i = 0; i < state.loans.length; i++) {
    if (state.loans[i].due < today()) overdue++;
  }
  return {
    loans: state.loans.length,
    reserves: state.reserves.length,
    overdue: overdue
  };
}

function borrowBook(bookId, copyId) {
  var state = getState();
  if (!state.user.loggedIn) return { error: 'LOGIN_REQUIRED' };
  if (state.user.accountStatus && state.user.accountStatus !== '正常') return { error: 'ACCOUNT_DISABLED' };
  if (state.loans.length >= (state.user.maxBooks || 10)) return { error: 'LIMIT_EXCEEDED' };
  var book = null;
  var copy = null;
  for (var i = 0; i < state.books.length; i++) {
    if (state.books[i].id !== bookId) continue;
    book = state.books[i];
    for (var j = 0; j < book.copies.length; j++) {
      if (!copyId && book.copies[j].status === 'available') copy = book.copies[j];
      if (copyId && book.copies[j].id === copyId) copy = book.copies[j];
    }
  }
  if (!book || !copy) return { error: 'BOOK_NOT_FOUND' };
  if (copy.status !== 'available') return { error: 'NOT_AVAILABLE' };
  copy.status = 'borrowed';
  copy.due = addDays(state.user.loanDays || 30);
  var loan = {
    id: 'L' + Date.now(),
    bookId: book.id,
    copyId: copy.id,
    title: book.title,
    author: book.author,
    due: copy.due,
    renewLeft: 1,
    readerId: state.user.readerId || '',
    reader: state.user.name
  };
  state.loans.unshift(loan);
  pushMessage(state, state.user.account, '借阅成功',
    '《' + book.title + '》已借出，到期日 ' + loan.due + '，可续借 1 次。', '业务通知');
  saveState(state);
  return { data: loan };
}

function reserveBook(bookId) {
  var state = getState();
  if (!state.user.loggedIn) return { error: 'LOGIN_REQUIRED' };
  var book = getBook(bookId);
  if (!book) return { error: 'BOOK_NOT_FOUND' };
  for (var i = 0; i < state.reserves.length; i++) {
    if (state.reserves[i].bookId === bookId) return { error: 'ALREADY_RESERVED' };
  }
  var reserve = {
    id: 'R' + Date.now(),
    bookId: book.id,
    title: book.title,
    author: book.author,
    status: '预约中',
    readerId: state.user.readerId || '',
    reader: state.user.name,
    account: state.user.account
  };
  state.reserves.unshift(reserve);
  pushMessage(state, state.user.account, '预约登记成功',
    '《' + book.title + '》已预约，图书到馆后将通过消息通知您。', '到馆通知');
  saveState(state);
  return { data: reserve };
}

function renewLoan(loanId) {
  var state = getState();
  for (var i = 0; i < state.loans.length; i++) {
    var loan = state.loans[i];
    if (loan.id !== loanId) continue;
    if (loan.renewLeft <= 0) return { error: 'NO_RENEW_LEFT' };
    loan.due = addDays(30);
    loan.renewLeft = loan.renewLeft - 1;
    for (var j = 0; j < state.books.length; j++) {
      for (var k = 0; k < state.books[j].copies.length; k++) {
        if (state.books[j].copies[k].id === loan.copyId) {
          state.books[j].copies[k].due = loan.due;
        }
      }
    }
    saveState(state);
    return { data: loan };
  }
  return { error: 'NOT_FOUND' };
}

function returnLoan(loanId) {
  var state = getState();
  for (var i = 0; i < state.loans.length; i++) {
    if (state.loans[i].id !== loanId) continue;
    var loan = state.loans[i];
    state.history.unshift({
      id: 'H' + Date.now(),
      title: loan.title,
      author: loan.author,
      returnDate: today()
    });
    state.loans.splice(i, 1);
    for (var j = 0; j < state.books.length; j++) {
      for (var k = 0; k < state.books[j].copies.length; k++) {
        var copy = state.books[j].copies[k];
        if (copy.id === loan.copyId) {
          copy.status = 'available';
          delete copy.due;
        }
      }
    }
    saveState(state);
    return { data: loan };
  }
  return { error: 'NOT_FOUND' };
}

function nowTime() {
  var d = new Date();
  return pad(d.getHours()) + ':' + pad(d.getMinutes());
}

function minutesOf(time) {
  var parts = time.split(':');
  return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
}

function timeOfMinutes(minutes) {
  return pad(Math.floor(minutes / 60)) + ':' + pad(minutes % 60);
}

function addMinutesToTime(time, minutes) {
  return timeOfMinutes(minutesOf(time) + minutes);
}

function coversSecondWindow(start, end) {
  return start <= '15:20' && end >= '15:00';
}

function getSeatView(seat) {
  var text = '空闲';
  var cls = 'tag-ok';
  if (seat.status === 'reserved') { text = '已预约'; cls = 'tag-reserve'; }
  if (seat.status === 'occupied' || seat.status === 'using') { text = '使用中'; cls = 'tag-busy'; }
  if (seat.status === 'temporary_leave') { text = '暂离中'; cls = 'tag-reserve'; }
  return {
    id: seat.id, floor: seat.floor, area: seat.area, kind: seat.kind, no: seat.no,
    status: seat.status, statusText: text, statusClass: cls,
    typeText: seat.kind === 'reservation' ? '需预约' : '先到先得'
  };
}

function getSeats(floor, kind) {
  var state = getState();
  var list = [];
  for (var i = 0; i < state.seats.length; i++) {
    var s = state.seats[i];
    if (floor && s.floor !== floor) continue;
    if (kind && s.kind !== kind) continue;
    list.push(getSeatView(s));
  }
  return list;
}

function getSeatZones(floor) {
  var all = getSeats(floor, '');
  var zones = [];
  var areas = [];
  for (var i = 0; i < all.length; i++) {
    if (areas.indexOf(all[i].area) === -1) areas.push(all[i].area);
  }
  for (var j = 0; j < areas.length; j++) {
    var items = [];
    for (var k = 0; k < all.length; k++) {
      if (all[k].area === areas[j]) items.push(all[k]);
    }
    var free = 0;
    for (var m = 0; m < items.length; m++) {
      if (items[m].status === 'available') free++;
    }
    zones.push({
      area: areas[j],
      kind: items[0].kind,
      total: items.length,
      free: free,
      statusText: free > 0 ? '空位 ' + free : '已满',
      statusClass: free > 0 ? 'tag-ok' : 'tag-busy',
      seats: items
    });
  }
  return zones;
}

function getActiveSeatReservation() {
  var state = getState();
  for (var i = 0; i < state.seatReservations.length; i++) {
    var r = state.seatReservations[i];
    if (r.status === 'reserved' || r.status === 'using' || r.status === 'temporary_leave') {
      return r;
    }
  }
  return null;
}

function isSeatBanned() {
  var state = getState();
  return !!state.seatBannedUntil && state.seatBannedUntil > today();
}

function getSeatStats() {
  var state = getState();
  var active = getActiveSeatReservation();
  var count = 0;
  var since = addDays(-30);
  for (var i = 0; i < state.seatViolations.length; i++) {
    var v = state.seatViolations[i];
    if (v.status !== '已撤销' && v.status !== '已清零' && v.date >= since) count++;
  }
  // F14：利用率、兑现率、爽约率、投诉量
  var occupied = 0;
  for (var s = 0; s < state.seats.length; s++) {
    if (state.seats[s].status !== 'available') occupied++;
  }
  var total = state.seats.length || 1;
  var checked = 0;
  var missed = 0;
  var appeals = 0;
  for (var r = 0; r < state.seatReservations.length; r++) {
    var res = state.seatReservations[r];
    if (res.firstChecked) checked++;
    if (res.status === 'released') missed++;
  }
  for (var a = 0; a < state.seatViolations.length; a++) {
    if (state.seatViolations[a].status === '申诉中') appeals++;
  }
  var resTotal = state.seatReservations.length || 1;
  return {
    active: active,
    violations: count,
    bannedUntil: state.seatBannedUntil || '',
    banned: isSeatBanned(),
    locker: state.seatLocker,
    totalSeats: state.seats.length,
    occupied: occupied,
    utilization: Math.round(occupied / total * 100),
    fulfillment: Math.round(checked / resTotal * 100),
    noShowRate: Math.round(missed / resTotal * 100),
    appeals: appeals
  };
}

function reserveSeat(seatId, start, end) {
  var state = getState();
  if (!state.user.loggedIn) return { error: 'LOGIN_REQUIRED' };
  if (isSeatBanned()) return { error: 'BANNED' };
  if (!start || !end || minutesOf(end) <= minutesOf(start)) return { error: 'INVALID_TIME' };
  if (minutesOf(end) - minutesOf(start) > 600) return { error: 'LIMIT_EXCEEDED' };
  var seat = null;
  for (var i = 0; i < state.seats.length; i++) {
    if (state.seats[i].id === seatId) seat = state.seats[i];
  }
  if (!seat) return { error: 'SEAT_NOT_FOUND' };
  if (seat.status !== 'available') return { error: 'NOT_AVAILABLE' };
  seat.status = 'reserved';
  var res = {
    id: 'S' + Date.now(),
    seatId: seat.id,
    seatNo: seat.no,
    floor: seat.floor,
    area: seat.area,
    kind: 'reservation',
    start: start,
    end: end,
    firstChecked: false,
    secondRequired: coversSecondWindow(start, end),
    secondChecked: false,
    status: 'reserved',
    readerId: state.user.readerId || '',
    account: state.user.account,
    createdAt: today() + ' ' + nowTime()
  };
  state.seatReservations.unshift(res);
  pushMessage(state, state.user.account, '座位预约成功',
    seat.floor + ' ' + seat.no + '（' + seat.area + '）' + start + '—' + end +
    (res.secondRequired ? '，该时段覆盖 15:00—15:20，须完成二次签到。' : '，请在开始后 30 分钟内扫码签到。'), '座位提醒');
  saveState(state);
  return { data: res };
}

function occupyFreeSeat(seatId) {
  var state = getState();
  if (!state.user.loggedIn) return { error: 'LOGIN_REQUIRED' };
  var seat = null;
  for (var i = 0; i < state.seats.length; i++) {
    if (state.seats[i].id === seatId) seat = state.seats[i];
  }
  if (!seat) return { error: 'SEAT_NOT_FOUND' };
  if (seat.status !== 'available') return { error: 'NOT_AVAILABLE' };
  seat.status = 'occupied';
  var start = nowTime();
  var res = {
    id: 'S' + Date.now(),
    seatId: seat.id,
    seatNo: seat.no,
    floor: seat.floor,
    area: seat.area,
    kind: 'free',
    start: start,
    end: addMinutesToTime(start, 180),
    firstChecked: true,
    secondRequired: false,
    secondChecked: true,
    status: 'using',
    readerId: state.user.readerId || '',
    account: state.user.account,
    createdAt: today() + ' ' + start
  };
  state.seatReservations.unshift(res);
  saveState(state);
  return { data: res };
}

function findSeat(state, seatId) {
  for (var i = 0; i < state.seats.length; i++) {
    if (state.seats[i].id === seatId) return state.seats[i];
  }
  return null;
}

function firstCheckIn(resId) {
  var state = getState();
  var res = getActiveSeatReservation();
  if (!res || res.id !== resId) return { error: 'NOT_FOUND' };
  res.firstChecked = true;
  res.status = 'using';
  var seat = findSeat(state, res.seatId);
  if (seat) seat.status = 'using';
  saveState(state);
  return { data: res };
}

function secondCheckIn(resId) {
  var state = getState();
  var res = getActiveSeatReservation();
  if (!res || res.id !== resId) return { error: 'NOT_FOUND' };
  if (!res.secondRequired) return { error: 'NOT_REQUIRED' };
  res.secondChecked = true;
  saveState(state);
  return { data: res };
}

function markSecondViolation(resId) {
  var state = getState();
  var res = getActiveSeatReservation();
  if (!res || res.id !== resId) return { error: 'NOT_FOUND' };
  addSeatViolation('未在15:00—15:20完成二次签到');
  var seat = findSeat(state, res.seatId);
  if (seat) seat.status = 'available';
  res.status = 'released';
  saveState(state);
  return { data: res };
}

function temporaryLeave(resId) {
  var state = getState();
  var res = getActiveSeatReservation();
  if (!res || res.id !== resId) return { error: 'NOT_FOUND' };
  res.status = 'temporary_leave';
  var seat = findSeat(state, res.seatId);
  if (seat) seat.status = 'temporary_leave';
  saveState(state);
  return { data: res };
}

function returnToSeat(resId) {
  var state = getState();
  var res = getActiveSeatReservation();
  if (!res || res.id !== resId) return { error: 'NOT_FOUND' };
  res.status = 'using';
  var seat = findSeat(state, res.seatId);
  if (seat) seat.status = 'using';
  saveState(state);
  return { data: res };
}

function releaseSeat(resId) {
  var state = getState();
  var res = getActiveSeatReservation();
  if (!res || res.id !== resId) return { error: 'NOT_FOUND' };
  res.status = 'finished';
  res.end = nowTime();
  var seat = findSeat(state, res.seatId);
  if (seat) seat.status = 'available';
  if (state.seatLocker && state.seatLocker.resId === res.id) state.seatLocker = null;
  saveState(state);
  return { data: res };
}

function renewSeat(resId) {
  var state = getState();
  var res = getActiveSeatReservation();
  if (!res || res.id !== resId) return { error: 'NOT_FOUND' };
  var used = minutesOf(res.end) - minutesOf(res.start);
  if (used + 120 > 600) return { error: 'LIMIT_EXCEEDED' };
  res.end = addMinutesToTime(res.end, 120);
  if (coversSecondWindow(res.start, res.end) && !res.secondChecked) res.secondRequired = true;
  saveState(state);
  return { data: res };
}

function addSeatViolation(reason) {
  var state = getState();
  var v = {
    id: 'V' + Date.now(),
    date: today(),
    readerId: state.user.readerId || '',
    reason: reason,
    status: '有效'
  };
  state.seatViolations.unshift(v);
  pushMessage(state, state.user.account, '违约记录',
    '已记录一次违约：' + reason + '。可在「违约记录」中提交申诉。', '座位提醒');
  var count = 0;
  var since = addDays(-30);
  for (var i = 0; i < state.seatViolations.length; i++) {
    if (state.seatViolations[i].status !== '已撤销' && state.seatViolations[i].date >= since) count++;
  }
  if (count >= 3) state.seatBannedUntil = addDays(7);
  saveState(state);
  return { data: v };
}

function appealViolation(id) {
  var state = getState();
  for (var i = 0; i < state.seatViolations.length; i++) {
    if (state.seatViolations[i].id !== id) continue;
    state.seatViolations[i].status = '申诉中';
    saveState(state);
    return { data: state.seatViolations[i] };
  }
  return { error: 'NOT_FOUND' };
}

function reviewViolation(id, approve) {
  var denied = requirePerm('seat.appeal', approve ? '通过违约申诉' : '驳回违约申诉', id);
  if (denied) return denied;
  var state = getState();
  for (var i = 0; i < state.seatViolations.length; i++) {
    if (state.seatViolations[i].id !== id) continue;
    state.seatViolations[i].status = approve ? '已撤销' : '有效';
    appendAudit(state, approve ? '通过违约申诉' : '驳回违约申诉', id + ' ' + state.seatViolations[i].reason,
      '成功', '结果：' + state.seatViolations[i].status);
    var acc = state.seatViolations[i].account || '';
    if (!acc && state.seatViolations[i].readerId) {
      for (var k = 0; k < state.readers.length; k++) {
        if (state.readers[k].id === state.seatViolations[i].readerId) acc = state.readers[k].account;
      }
    }
    pushMessage(state, acc, '申诉处理结果',
      '违约记录「' + state.seatViolations[i].reason + '」申诉' + (approve ? '已通过，记录撤销。' : '未通过，记录保留。'), '申诉结果');
    saveState(state);
    return { data: state.seatViolations[i] };
  }
  return { error: 'NOT_FOUND' };
}

// ---------- 审计日志与权限校验 ----------
function buildAudit(user, action, target, result, note) {
  return {
    id: 'A' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    time: today() + ' ' + nowTime(),
    actor: (user && user.name) || '未登录',
    account: (user && user.account) || '',
    role: roles.roleText(user && user.role),
    action: action,
    target: target,
    result: result,
    note: note || ''
  };
}

function appendAudit(state, action, target, result, note, user) {
  if (!state.auditLogs) state.auditLogs = [];
  state.auditLogs.unshift(buildAudit(user || state.user, action, target, result, note));
  if (state.auditLogs.length > 200) state.auditLogs.length = 200;
}

// 独立写日志（供页面守卫、越权拦截调用）
function logAudit(action, target, result, note) {
  var state = getState();
  appendAudit(state, action, target, result, note);
  saveState(state);
}

function getAuditLogs() {
  return getState().auditLogs;
}

// 所有管理侧写操作的统一前置校验：拒绝时自动留痕
function requirePerm(perm, action, target) {
  var state = getState();
  var role = state.user.role || 'reader';
  if (!state.user.loggedIn) return { error: 'NOT_LOGIN', message: '请先完成校园统一身份认证' };
  if (!roles.has(role, perm)) {
    logAudit(action, target, '拒绝', '越权：当前角色「' + roles.roleText(role) + '」缺少权限「' + roles.permissionText(perm) + '」');
    return { error: 'PERMISSION_DENIED', message: '当前角色无权执行：' + roles.permissionText(perm) };
  }
  return null;
}

// ---------- 逾期催还与遗失赔偿（流通馆员 / 管理员）----------
function getFines() {
  return getState().fines;
}

function settleFine(id, action) {
  var denied = requirePerm('fine.manage', action === '催还' ? '登记逾期催还' : '办理遗失赔偿', id);
  if (denied) return denied;
  var state = getState();
  for (var i = 0; i < state.fines.length; i++) {
    var f = state.fines[i];
    if (f.id !== id) continue;
    if (f.status !== '待处理') return { error: 'ALREADY_DONE', message: '该记录已处理' };
    f.status = action === '催还' ? '已催还' : '已赔偿';
    var acc = '';
    for (var k = 0; k < state.readers.length; k++) {
      if (state.readers[k].id === f.readerId) acc = state.readers[k].account;
    }
    pushMessage(state, acc, '赔偿处理通知',
      '《' + f.title + '》' + f.type + '记录已' + f.status + (f.amount ? '，金额 ¥' + f.amount : '') + '。', '逾期提醒');
    appendAudit(state, action === '催还' ? '登记逾期催还' : '办理遗失赔偿',
      id + ' ' + f.title, '成功', f.type + ' · 读者 ' + f.reader + (f.amount ? ' · ¥' + f.amount : ''));
    saveState(state);
    return { data: f };
  }
  return { error: 'NOT_FOUND' };
}

// ---------- 采购验收与入库（采编馆员 / 管理员）----------
function getPurchases() {
  return getState().purchases;
}

function acceptPurchase(id) {
  var denied = requirePerm('acquisition.manage', '采购验收入库', id);
  if (denied) return denied;
  var state = getState();
  for (var i = 0; i < state.purchases.length; i++) {
    var p = state.purchases[i];
    if (p.id !== id) continue;
    if (p.status !== '待验收') return { error: 'ALREADY_DONE', message: '该批次已处理' };
    var bookId = 'B' + Date.now().toString().slice(-6);
    var copies = [];
    for (var n = 1; n <= p.qty; n++) {
      copies.push({
        id: 'C' + Date.now().toString().slice(-7) + n,
        location: '中心馆 · 三层', callNo: 'G25/' + n, status: 'maintenance'
      });
    }
    state.books.push({
      id: bookId, title: p.title, author: p.author, isbn: '978-7-待补',
      publisher: p.publisher, year: String(new Date().getFullYear()),
      subject: '新书入库', summary: '由采购批次 ' + p.id + ' 验收入库。', copies: copies
    });
    p.status = '待上架';
    p.bookId = bookId;
    appendAudit(state, '采购验收入库', p.id + ' ' + p.title, '成功',
      '新增书目 ' + bookId + '，生成 ' + p.qty + ' 条馆藏条码，进入上架流程');
    saveState(state);
    return { data: { bookId: bookId, qty: p.qty, status: p.status } };
  }
  return { error: 'NOT_FOUND' };
}

// 上架流程：验收生成的副本由编目中转为可借
function shelvePurchase(id) {
  var denied = requirePerm('acquisition.manage', '馆藏上架', id);
  if (denied) return denied;
  var state = getState();
  for (var i = 0; i < state.purchases.length; i++) {
    var p = state.purchases[i];
    if (p.id !== id) continue;
    if (p.status !== '待上架') return { error: 'INVALID_STATUS', message: '该批次不在待上架状态' };
    var n = 0;
    for (var b = 0; b < state.books.length; b++) {
      if (state.books[b].id !== p.bookId) continue;
      for (var c = 0; c < state.books[b].copies.length; c++) {
        if (state.books[b].copies[c].status === 'maintenance') {
          state.books[b].copies[c].status = 'available';
          n++;
        }
      }
    }
    p.status = '已上架';
    appendAudit(state, '馆藏上架', p.id + ' ' + p.title, '成功', '上架 ' + n + ' 册，副本转为可借');
    saveState(state);
    return { data: { count: n } };
  }
  return { error: 'NOT_FOUND' };
}

// ---------- 账号与角色权限（系统管理员）----------
function getStaffAccounts() {
  return getState().staffAccounts;
}

function setStaffRole(account, role) {
  var denied = requirePerm('account.manage', '调整账号角色', account);
  if (denied) return denied;
  if (!roles.ROLES[role]) return { error: 'INVALID_ROLE', message: '角色不存在' };
  var state = getState();
  if (state.user.account === account) return { error: 'SELF_DENIED', message: '不能修改当前登录账号的角色' };
  for (var i = 0; i < state.staffAccounts.length; i++) {
    if (state.staffAccounts[i].account !== account) continue;
    var oldRole = state.staffAccounts[i].role;
    state.staffAccounts[i].role = role;
    appendAudit(state, '调整账号角色', account + ' ' + state.staffAccounts[i].name, '成功',
      roles.roleText(oldRole) + ' → ' + roles.roleText(role));
    saveState(state);
    return { data: state.staffAccounts[i] };
  }
  return { error: 'NOT_FOUND' };
}

// ---------- 座位巡检（流通馆员 / 管理员）----------
function patrolRelease(seatId) {
  var denied = requirePerm('seat.patrol', '巡检释放座位', seatId);
  if (denied) return denied;
  var state = getState();
  var seat = findSeat(state, seatId);
  if (!seat) return { error: 'NOT_FOUND' };
  if (seat.status === 'available') return { error: 'NOT_OCCUPIED', message: '该座位当前空闲' };
  var before = seat.status;
  seat.status = 'available';
  // 释放时同步作废关联的有效预约
  for (var i = 0; i < state.seatReservations.length; i++) {
    var r = state.seatReservations[i];
    if (r.seatId === seatId && (r.status === 'reserved' || r.status === 'using' || r.status === 'temporary_leave')) {
      r.status = 'released';
    }
  }
  appendAudit(state, '巡检释放座位', seatId + '（' + before + '）', '成功', '现场核实无人使用，释放座位');
  saveState(state);
  return { data: seat };
}

function updateBook(bookId, fields) {
  var denied = requirePerm('catalog.manage', '修改书目', bookId);
  if (denied) return denied;
  var state = getState();
  for (var i = 0; i < state.books.length; i++) {
    if (state.books[i].id !== bookId) continue;
    var changed = [];
    if (fields.title && fields.title !== state.books[i].title) { changed.push('题名'); state.books[i].title = fields.title; }
    if (fields.author && fields.author !== state.books[i].author) { changed.push('作者'); state.books[i].author = fields.author; }
    if (fields.publisher && fields.publisher !== state.books[i].publisher) { changed.push('出版社'); state.books[i].publisher = fields.publisher; }
    appendAudit(state, '修改书目', bookId + ' ' + state.books[i].title, '成功', changed.length ? '变更：' + changed.join('、') : '无字段变更');
    saveState(state);
    return { data: state.books[i] };
  }
  return { error: 'NOT_FOUND' };
}

function getSeatConfig() {
  return getState().seatConfig;
}

function setSeatConfig(config) {
  var denied = requirePerm('seat.config', '修改座位规则参数', '全局规则');
  if (denied) return denied;
  var state = getState();
  var before = '比例' + state.seatConfig.zoneRatio + '%/最长' + state.seatConfig.maxHours + 'h';
  state.seatConfig.zoneRatio = config.zoneRatio;
  state.seatConfig.maxHours = config.maxHours;
  if (config.firstWindow) state.seatConfig.firstWindow = config.firstWindow;
  if (config.secondWindow) state.seatConfig.secondWindow = config.secondWindow;
  if (config.leaveMinutes) state.seatConfig.leaveMinutes = config.leaveMinutes;
  if (config.violationLimit) state.seatConfig.violationLimit = config.violationLimit;
  if (config.banDays) state.seatConfig.banDays = config.banDays;
  if (config.openTime) state.seatConfig.openTime = config.openTime;
  if (config.closeTime) state.seatConfig.closeTime = config.closeTime;
  if (config.lockerCleanHours) state.seatConfig.lockerCleanHours = config.lockerCleanHours;
  if (config.renewAheadMinutes) state.seatConfig.renewAheadMinutes = config.renewAheadMinutes;
  if (config.violationClearDays) state.seatConfig.violationClearDays = config.violationClearDays;
  appendAudit(state, '修改座位规则参数', '全局规则', '成功',
    before + ' → 比例' + state.seatConfig.zoneRatio + '%/最长' + state.seatConfig.maxHours + 'h');
  saveState(state);
  return { data: state.seatConfig };
}

function clearLocker() {
  var denied = requirePerm('seat.locker', '清理暂存物品', '图书暂存区');
  if (denied) return denied;
  var state = getState();
  var had = !!state.seatLocker;
  state.seatLocker = null;
  appendAudit(state, '清理暂存物品', '图书暂存区', '成功', had ? '暂存格已清空并释放' : '暂存格本就空闲');
  saveState(state);
  return { data: null };
}

function openLocker(resId) {
  var state = getState();
  var locker = { resId: resId, code: 'A12', books: 2, expire: addDays(1) };
  state.seatLocker = locker;
  saveState(state);
  return { data: locker };
}

function getSeatRecords() {
  var state = getState();
  return {
    reservations: state.seatReservations,
    violations: state.seatViolations
  };
}

// ==================== 文档 F01/F05/F06/F07/F08/F09/F14 补全 ====================

// ---------- 消息通知（F09 通知与审计模块、F04 到馆通知）----------
function pushMessage(state, account, title, content, type) {
  if (!account) return null;
  if (!state.messages) state.messages = [];
  var msg = {
    id: 'M' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    account: account,
    type: type || '业务通知',
    title: title,
    content: content,
    time: today() + ' ' + nowTime(),
    read: false
  };
  state.messages.unshift(msg);
  if (state.messages.length > 200) state.messages.length = 200;
  return msg;
}

function getMessages(account) {
  var state = getState();
  var who = account || state.user.account;
  var out = [];
  for (var i = 0; i < state.messages.length; i++) {
    if (!who || state.messages[i].account === who) out.push(state.messages[i]);
  }
  return out;
}

function getUnreadCount(account) {
  var list = getMessages(account);
  var n = 0;
  for (var i = 0; i < list.length; i++) if (!list[i].read) n++;
  return n;
}

function markMessageRead(id) {
  var state = getState();
  for (var i = 0; i < state.messages.length; i++) {
    if (state.messages[i].id !== id) continue;
    state.messages[i].read = true;
    saveState(state);
    return { data: state.messages[i] };
  }
  return { error: 'NOT_FOUND' };
}

function markAllRead() {
  var state = getState();
  var who = state.user.account;
  var n = 0;
  for (var i = 0; i < state.messages.length; i++) {
    if (state.messages[i].account === who && !state.messages[i].read) {
      state.messages[i].read = true;
      n++;
    }
  }
  saveState(state);
  return { data: { count: n } };
}

// 管理员/馆员发送通知（notice.manage），统一留痕
function sendNotice(account, title, content, type) {
  var denied = requirePerm('notice.manage', '发送通知', account || '全体');
  if (denied) return denied;
  if (!title || !content) return { error: 'EMPTY', message: '请填写通知标题与内容' };
  var state = getState();
  var targets = [];
  if (!account || account === '全体') {
    for (var i = 0; i < state.readers.length; i++) targets.push(state.readers[i].account);
  } else {
    targets.push(account);
  }
  for (var j = 0; j < targets.length; j++) {
    pushMessage(state, targets[j], title, content, type || '系统公告');
  }
  appendAudit(state, '发送通知', (account || '全体') + ' · ' + title, '成功', '触达 ' + targets.length + ' 人');
  saveState(state);
  return { data: { count: targets.length } };
}

// ---------- 定时任务：状态迁移 + 消息推送（架构「定时任务触发状态迁移」）----------
function runScheduledTasks() {
  var state = getState();
  var events = [];
  var cfg = state.seatConfig;
  var now = nowTime();

  // 1) 到期前 3 天提醒；2) 逾期提醒并生成待缴赔偿记录（F07 计算逾期天数）
  for (var i = 0; i < state.loans.length; i++) {
    var loan = state.loans[i];
    var days = daysBetween(today(), loan.due);
    if (days === 3) {
      if (notifyOnce(state, loan.account || loan.reader, 'due-' + loan.id,
        '图书即将到期', '《' + loan.title + '》将于 ' + loan.due + ' 到期，请及时归还或续借。', '到期提醒')) {
        events.push('到期提醒：' + loan.title);
      }
    }
    if (days < 0) {
      var overdue = -days;
      var exists = false;
      for (var f = 0; f < state.fines.length; f++) {
        if (state.fines[f].loanId === loan.id && state.fines[f].type === '逾期') exists = true;
      }
      if (!exists) {
        state.fines.unshift({
          id: 'F' + Date.now() + '-' + i,
          loanId: loan.id, title: loan.title,
          readerId: loan.readerId || '', reader: loan.reader || state.user.name,
          type: '逾期', days: overdue, amount: Math.round(overdue * 0.5 * 100) / 100,
          status: '待处理', channel: '校园缴费渠道', createdAt: today()
        });
        events.push('自动生成逾期赔偿：' + loan.title + '（' + overdue + ' 天）');
      }
      if (notifyOnce(state, loan.account || loan.reader, 'overdue-' + loan.id,
        '图书已逾期', '《' + loan.title + '》已逾期 ' + overdue + ' 天，请尽快归还并办理赔偿。', '逾期提醒')) {
        events.push('逾期提醒：' + loan.title);
      }
    }
  }

  // 3) 预约到馆通知（F04）
  for (var r = 0; r < state.reserves.length; r++) {
    var reserve = state.reserves[r];
    if (reserve.status === '到馆待取') {
      if (notifyOnce(state, reserve.account || reserve.reader, 'arrive-' + reserve.id,
        '预约图书已到馆', '《' + reserve.title + '》已到馆，请在 3 日内到馆办理借阅。', '到馆通知')) {
        events.push('到馆通知：' + reserve.title);
      }
    }
  }

  // 4) 座位首次签到窗口超时、二次签到窗口超时（F11）
  for (var s = 0; s < state.seatReservations.length; s++) {
    var res = state.seatReservations[s];
    if (res.status !== 'reserved' && res.status !== 'using' && res.status !== 'temporary_leave') continue;
    if (res.status === 'reserved' && !res.firstChecked && minutesOf(now) > minutesOf(res.start) + cfg.firstWindow) {
      res.status = 'released';
      var seat = findSeat(state, res.seatId);
      if (seat) seat.status = 'available';
      pushMessage(state, res.account, '预约已释放', '未在首次签到窗口内扫码，座位已释放并记一次违约。', '座位提醒');
      state.seatViolations.unshift({ id: 'V' + Date.now() + '-' + s, date: today(), readerId: res.readerId || '', reason: '未在30分钟内首次签到', status: '有效' });
      events.push('定时任务释放座位：' + res.seatNo);
    }
    if (res.status === 'using' && res.secondRequired && !res.secondChecked && minutesOf(now) > minutesOf('15:20')) {
      res.status = 'released';
      var seat2 = findSeat(state, res.seatId);
      if (seat2) seat2.status = 'available';
      pushMessage(state, res.account, '二次签到超时', '未在 15:00—15:20 完成二次签到，座位已释放并记一次违约。', '座位提醒');
      state.seatViolations.unshift({ id: 'V' + Date.now() + '-' + s, date: today(), readerId: res.readerId || '', reason: '未在15:00—15:20完成二次签到', status: '有效' });
      events.push('定时任务二次签到违约：' + res.seatNo);
    }
  }

  // 5) 违约记录 60 天自动清零（1.4 解决方法）
  var clearBefore = addDays(-(cfg.violationClearDays || 60));
  for (var v = 0; v < state.seatViolations.length; v++) {
    if (state.seatViolations[v].date < clearBefore && state.seatViolations[v].status !== '已清零') {
      state.seatViolations[v].status = '已清零';
      events.push('违约记录自动清零：' + state.seatViolations[v].id);
    }
  }

  // 6) 暂存物品超过清理周期未取，通知馆员清理（F12 / 参数化模板）
  if (state.seatLocker && state.seatLocker.expire && state.seatLocker.expire < today()) {
    if (notifyOnce(state, 'LIB001', 'locker-' + state.seatLocker.resId,
      '暂存物品超时', '图书暂存格 A12 已超过 ' + cfg.lockerCleanHours + ' 小时未取，请馆员清理。', '座位提醒')) {
      events.push('暂存物品超时提醒');
    }
  }

  // 7) 预约结束未续约则释放（F12）
  for (var e = 0; e < state.seatReservations.length; e++) {
    var endRes = state.seatReservations[e];
    if ((endRes.status === 'using' || endRes.status === 'temporary_leave') && minutesOf(now) > minutesOf(endRes.end)) {
      endRes.status = 'finished';
      var endSeat = findSeat(state, endRes.seatId);
      if (endSeat) endSeat.status = 'available';
      events.push('预约到期释放：' + endRes.seatNo);
    }
  }

  // 8) 30 天滚动周期违约封禁复核
  var cnt = 0;
  var since = addDays(-30);
  for (var c = 0; c < state.seatViolations.length; c++) {
    if (state.seatViolations[c].status !== '已撤销' && state.seatViolations[c].status !== '已清零' && state.seatViolations[c].date >= since) cnt++;
  }
  if (cnt >= cfg.violationLimit) state.seatBannedUntil = addDays(cfg.banDays);

  if (events.length) {
    if (!state.taskLogs) state.taskLogs = [];
    for (var t = 0; t < events.length; t++) {
      state.taskLogs.unshift({ id: 'T' + Date.now() + '-' + t, time: today() + ' ' + now, event: events[t] });
    }
    if (state.taskLogs.length > 100) state.taskLogs.length = 100;
    saveState(state);
  }
  return { data: { events: events } };
}

function notifyOnce(state, account, key, title, content, type) {
  if (!account) return false;
  for (var i = 0; i < state.messages.length; i++) {
    if (state.messages[i].key === key) return false;
  }
  var msg = pushMessage(state, account, title, content, type);
  if (msg) msg.key = key;
  return !!msg;
}

function daysBetween(from, to) {
  var a = new Date(from.replace(/-/g, '/'));
  var b = new Date(to.replace(/-/g, '/'));
  return Math.round((b - a) / 86400000);
}

// ---------- 读者与人员档案维护（F01，reader.manage）----------
function getReaders() {
  return getState().readers;
}

function getReader(account) {
  var list = getState().readers;
  for (var i = 0; i < list.length; i++) if (list[i].account === account) return list[i];
  return null;
}

function readerOptions() {
  var out = [];
  var list = getState().readers;
  for (var i = 0; i < list.length; i++) {
    out.push({ key: list[i].account, label: list[i].name + '（' + list[i].account + '）' });
  }
  return out;
}

function addReader(fields) {
  var denied = requirePerm('reader.manage', '录入人员信息', (fields && fields.account) || '');
  if (denied) return denied;
  if (!fields || !fields.account || !fields.name) return { error: 'EMPTY', message: '请填写学号/工号与姓名' };
  var state = getState();
  for (var i = 0; i < state.readers.length; i++) {
    if (state.readers[i].account === fields.account) return { error: 'DUPLICATE', message: '该账号已存在' };
  }
  var r = {
    id: 'RD' + Date.now().toString().slice(-8),
    account: fields.account,
    name: fields.name,
    type: fields.type || '本科生',
    dept: fields.dept || '',
    cardNo: fields.cardNo || ('C' + fields.account),
    role: roles.ROLES[fields.role] ? fields.role : 'reader',
    status: '正常',
    maxBooks: parseInt(fields.maxBooks, 10) || 10,
    loanDays: parseInt(fields.loanDays, 10) || 30,
    validUntil: fields.validUntil || addDays(365),
    createdAt: today()
  };
  state.readers.push(r);
  syncStaffAccounts(state);
  pushMessage(state, r.account, '借书证已开通', r.name + '，您的校园统一认证已开通借阅权限，可借 ' + r.maxBooks + ' 册，借期 ' + r.loanDays + ' 天。', '业务通知');
  appendAudit(state, '录入人员信息', r.account + ' ' + r.name, '成功',
    r.type + ' · ' + r.dept + ' · 角色 ' + roles.roleText(r.role) + ' · 可借 ' + r.maxBooks + ' 册/' + r.loanDays + ' 天');
  saveState(state);
  return { data: r };
}

function updateReader(account, fields) {
  var denied = requirePerm('reader.manage', '修改人员档案', account);
  if (denied) return denied;
  var state = getState();
  for (var i = 0; i < state.readers.length; i++) {
    var r = state.readers[i];
    if (r.account !== account) continue;
    var changed = [];
    if (fields.name && fields.name !== r.name) { changed.push('姓名'); r.name = fields.name; }
    if (fields.type && fields.type !== r.type) { changed.push('身份'); r.type = fields.type; }
    if (fields.dept !== undefined && fields.dept !== r.dept) { changed.push('院系/部门'); r.dept = fields.dept; }
    if (fields.cardNo && fields.cardNo !== r.cardNo) { changed.push('借书证号'); r.cardNo = fields.cardNo; }
    if (fields.maxBooks) { r.maxBooks = parseInt(fields.maxBooks, 10) || r.maxBooks; changed.push('可借上限'); }
    if (fields.loanDays) { r.loanDays = parseInt(fields.loanDays, 10) || r.loanDays; changed.push('借阅期限'); }
    if (fields.validUntil) { r.validUntil = fields.validUntil; changed.push('有效期'); }
    if (fields.role && roles.ROLES[fields.role] && fields.role !== r.role) {
      if (state.user.account === account) return { error: 'SELF_DENIED', message: '不能修改当前登录账号的角色' };
      changed.push('角色');
      r.role = fields.role;
    }
    syncStaffAccounts(state);
    appendAudit(state, '修改人员档案', account + ' ' + r.name, '成功', changed.length ? '变更：' + changed.join('、') : '无字段变更');
    saveState(state);
    return { data: r };
  }
  return { error: 'NOT_FOUND' };
}

function setReaderStatus(account, status) {
  var denied = requirePerm('reader.manage', '变更账户状态', account);
  if (denied) return denied;
  if (['正常', '挂失', '停用'].indexOf(status) === -1) return { error: 'INVALID_STATUS' };
  var state = getState();
  for (var i = 0; i < state.readers.length; i++) {
    if (state.readers[i].account !== account) continue;
    if (state.user.account === account) return { error: 'SELF_DENIED', message: '不能停用当前登录账号' };
    var old = state.readers[i].status;
    state.readers[i].status = status;
    syncStaffAccounts(state);
    pushMessage(state, account, '账户状态变更', '您的借阅账户状态由「' + old + '」变更为「' + status + '」。', '业务通知');
    appendAudit(state, '变更账户状态', account + ' ' + state.readers[i].name, '成功', old + ' → ' + status);
    saveState(state);
    return { data: state.readers[i] };
  }
  return { error: 'NOT_FOUND' };
}

// 批量导入：每行「账号,姓名,身份,院系/部门,可借上限,借阅期限」
function importReaders(text) {
  var denied = requirePerm('reader.manage', '批量导入人员', '批量');
  if (denied) return denied;
  if (!text || !text.trim()) return { error: 'EMPTY', message: '请粘贴导入内容' };
  var lines = text.replace(/\r/g, '').split('\n');
  var state = getState();
  var added = 0;
  var skipped = 0;
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i].trim();
    if (!line || line.indexOf('#') === 0) continue;
    var p = line.split(/[,，\t]/);
    if (p.length < 2 || !p[0].trim() || !p[1].trim()) { skipped++; continue; }
    var account = p[0].trim();
    var dup = false;
    for (var j = 0; j < state.readers.length; j++) if (state.readers[j].account === account) dup = true;
    if (dup) { skipped++; continue; }
    state.readers.push({
      id: 'RD' + Date.now().toString().slice(-8) + '-' + i,
      account: account, name: p[1].trim(),
      type: (p[2] || '本科生').trim(), dept: (p[3] || '').trim(),
      cardNo: 'C' + account, role: 'reader', status: '正常',
      maxBooks: parseInt(p[4], 10) || 10,
      loanDays: parseInt(p[5], 10) || 30,
      validUntil: addDays(365), createdAt: today()
    });
    added++;
  }
  syncStaffAccounts(state);
  appendAudit(state, '批量导入人员', '批量', '成功', '新增 ' + added + ' 人，跳过 ' + skipped + ' 行');
  saveState(state);
  return { data: { added: added, skipped: skipped } };
}

// 发放/补办借书证
function issueCard(account) {
  var denied = requirePerm('reader.manage', '发放借书证', account);
  if (denied) return denied;
  var state = getState();
  for (var i = 0; i < state.readers.length; i++) {
    if (state.readers[i].account !== account) continue;
    var r = state.readers[i];
    r.cardNo = 'C' + Date.now().toString().slice(-8);
    r.status = '正常';
    r.validUntil = addDays(365);
    pushMessage(state, account, '借书证已发放', r.name + '，新借书证号 ' + r.cardNo + '，有效期至 ' + r.validUntil + '。', '业务通知');
    appendAudit(state, '发放借书证', account + ' ' + r.name, '成功', '证号 ' + r.cardNo + '，有效期 ' + r.validUntil);
    saveState(state);
    return { data: r };
  }
  return { error: 'NOT_FOUND' };
}

// staffAccounts 作为旧版角色目录的兼容视图，与 readers 保持同步
function syncStaffAccounts(state) {
  if (!state.staffAccounts) state.staffAccounts = [];
  for (var i = 0; i < state.readers.length; i++) {
    var r = state.readers[i];
    var found = false;
    for (var j = 0; j < state.staffAccounts.length; j++) {
      if (state.staffAccounts[j].account !== r.account) continue;
      found = true;
      state.staffAccounts[j].name = r.name;
      state.staffAccounts[j].dept = r.dept || r.type;
      state.staffAccounts[j].role = r.role;
    }
    if (!found && r.role !== 'reader') {
      state.staffAccounts.push({ account: r.account, name: r.name, dept: r.dept || r.type, role: r.role });
    }
  }
}

// ---------- 书目与馆藏副本维护（F05）----------
function addBook(fields) {
  var denied = requirePerm('catalog.manage', '新增书目', (fields && fields.title) || '');
  if (denied) return denied;
  if (!fields || !fields.title) return { error: 'EMPTY', message: '请填写题名' };
  var state = getState();
  var book = {
    id: 'B' + Date.now().toString().slice(-6),
    title: fields.title, author: fields.author || '佚名',
    isbn: fields.isbn || '978-7-待补', publisher: fields.publisher || '',
    year: fields.year || String(new Date().getFullYear()),
    subject: fields.subject || '未分类',
    summary: fields.summary || '',
    copies: []
  };
  state.books.push(book);
  appendAudit(state, '新增书目', book.id + ' ' + book.title, '成功', fields.author + ' · ' + fields.publisher);
  saveState(state);
  return { data: book };
}

function addCopy(bookId, fields) {
  var denied = requirePerm('catalog.manage', '新增馆藏副本', bookId);
  if (denied) return denied;
  var state = getState();
  for (var i = 0; i < state.books.length; i++) {
    if (state.books[i].id !== bookId) continue;
    var copy = {
      id: fields.barcode || ('C' + Date.now().toString().slice(-8)),
      location: fields.location || '中心馆 · 三层',
      callNo: fields.callNo || 'G25/待编',
      status: fields.status || 'available'
    };
    state.books[i].copies.push(copy);
    appendAudit(state, '新增馆藏副本', bookId + ' ' + copy.id, '成功', copy.location + ' · ' + copy.callNo);
    saveState(state);
    return { data: copy };
  }
  return { error: 'NOT_FOUND' };
}

function updateCopy(bookId, copyId, fields) {
  var denied = requirePerm('catalog.manage', '维护馆藏副本', copyId);
  if (denied) return denied;
  var state = getState();
  for (var i = 0; i < state.books.length; i++) {
    if (state.books[i].id !== bookId) continue;
    for (var j = 0; j < state.books[i].copies.length; j++) {
      var c = state.books[i].copies[j];
      if (c.id !== copyId) continue;
      var changed = [];
      if (fields.location && fields.location !== c.location) { changed.push('馆藏点'); c.location = fields.location; }
      if (fields.callNo && fields.callNo !== c.callNo) { changed.push('索书号'); c.callNo = fields.callNo; }
      if (fields.status && fields.status !== c.status) {
        if (c.status === 'borrowed' && fields.status !== 'borrowed') return { error: 'COPY_BORROWED', message: '副本在借，请先办理归还' };
        changed.push('馆藏状态');
        c.status = fields.status;
        if (fields.status !== 'borrowed') delete c.due;
      }
      appendAudit(state, '维护馆藏副本', copyId, '成功', changed.length ? '变更：' + changed.join('、') : '无字段变更');
      saveState(state);
      return { data: c };
    }
  }
  return { error: 'NOT_FOUND' };
}

function copyStatusLabel(status) {
  var map = { available: '可借', borrowed: '借出', reserved: '预约中', lost: '遗失', maintenance: '维修' };
  return map[status] || status;
}

// ---------- 采购批次登记与上架（F06）----------
function addPurchase(fields) {
  var denied = requirePerm('acquisition.manage', '登记采购批次', (fields && fields.title) || '');
  if (denied) return denied;
  if (!fields || !fields.title) return { error: 'EMPTY', message: '请填写书名' };
  var state = getState();
  var p = {
    id: 'P' + Date.now().toString().slice(-8),
    title: fields.title, author: fields.author || '', publisher: fields.publisher || '',
    qty: parseInt(fields.qty, 10) || 1,
    supplier: fields.supplier || '',
    budget: parseFloat(fields.budget) || 0,
    status: '待验收', createdAt: today()
  };
  state.purchases.unshift(p);
  appendAudit(state, '登记采购批次', p.id + ' ' + p.title, '成功',
    '供应商 ' + (p.supplier || '未填') + ' · 预算 ¥' + p.budget + ' · ' + p.qty + ' 册');
  saveState(state);
  return { data: p };
}

// ---------- 逾期、遗失、损坏赔偿登记（F07）----------
function addFine(fields) {
  var denied = requirePerm('fine.manage', '登记赔偿记录', (fields && fields.title) || '');
  if (denied) return denied;
  if (!fields || !fields.title) return { error: 'EMPTY', message: '请填写书名' };
  var state = getState();
  var reader = null;
  for (var i = 0; i < state.readers.length; i++) {
    if (state.readers[i].account === fields.account) reader = state.readers[i];
  }
  var days = parseInt(fields.days, 10) || 0;
  var f = {
    id: 'F' + Date.now().toString().slice(-8),
    loanId: fields.loanId || '',
    title: fields.title,
    readerId: reader ? reader.id : '',
    reader: reader ? reader.name : (fields.reader || '未指定读者'),
    type: fields.type || '遗失',
    days: days,
    amount: parseFloat(fields.amount) || 0,
    status: '待处理',
    channel: '校园缴费渠道（系统仅生成待缴记录，不处理资金结算）',
    createdAt: today()
  };
  state.fines.unshift(f);
  if (reader) pushMessage(state, reader.account, '待缴赔偿记录', '《' + f.title + '》' + f.type + '，待缴 ¥' + f.amount + '，请通过校园缴费渠道办理。', '逾期提醒');
  appendAudit(state, '登记赔偿记录', f.id + ' ' + f.title, '成功',
    f.type + ' · ' + f.reader + ' · 逾期 ' + days + ' 天 · ¥' + f.amount);
  saveState(state);
  return { data: f };
}

function getOverdueLoans() {
  var state = getState();
  var out = [];
  for (var i = 0; i < state.loans.length; i++) {
    var d = daysBetween(today(), state.loans[i].due);
    if (d < 0) out.push({ id: state.loans[i].id, title: state.loans[i].title, reader: state.loans[i].reader || '', days: -d, amount: Math.round(-d * 0.5 * 100) / 100 });
  }
  return out;
}

// ---------- 统计报表增强（F08 / F14）----------
function getReport() {
  var state = getState();
  // 热门图书：按当前借阅 + 历史归还次数计
  var hot = [];
  for (var i = 0; i < state.books.length; i++) {
    var b = state.books[i];
    var times = 0;
    for (var j = 0; j < state.loans.length; j++) if (state.loans[j].bookId === b.id) times++;
    for (var k = 0; k < state.history.length; k++) if (state.history[k].title === b.title) times++;
    hot.push({ title: b.title, times: times, copies: b.copies.length });
  }
  hot.sort(function (a, b2) { return b2.times - a.times; });
  // 馆藏分布
  var dist = [];
  var locs = [];
  for (var m = 0; m < state.books.length; m++) {
    for (var n = 0; n < state.books[m].copies.length; n++) {
      var loc = state.books[m].copies[n].location;
      if (locs.indexOf(loc) === -1) locs.push(loc);
    }
  }
  var totalCopies = 0;
  for (var d = 0; d < locs.length; d++) {
    var c = 0;
    for (var p = 0; p < state.books.length; p++) {
      for (var q = 0; q < state.books[p].copies.length; q++) {
        if (state.books[p].copies[q].location === locs[d]) c++;
      }
    }
    totalCopies += c;
    dist.push({ location: locs[d], count: c });
  }
  var borrowed = 0;
  for (var x = 0; x < state.books.length; x++) {
    for (var y = 0; y < state.books[x].copies.length; y++) {
      if (state.books[x].copies[y].status === 'borrowed') borrowed++;
    }
  }
  var overdue = getOverdueLoans();
  var seat = getSeatStats();
  return {
    hot: hot.slice(0, 5),
    distribution: dist,
    totalCopies: totalCopies,
    turnover: totalCopies ? Math.round(borrowed / totalCopies * 100) : 0,
    overdueList: overdue,
    readers: state.readers.length,
    fines: state.fines.length,
    purchases: state.purchases.length,
    messages: state.messages.length,
    auditCount: state.auditLogs.length,
    seat: seat
  };
}

// ---------- 定时任务日志与账号目录同步 ----------
function getTaskLogs() {
  return getState().taskLogs;
}

module.exports = {
  initState: initState,
  getState: getState,
  getBook: getBook,
  getBookView: getBookView,
  searchBooks: searchBooks,
  getUser: getUser,
  login: login,
  logout: logout,
  getStats: getStats,
  borrowBook: borrowBook,
  reserveBook: reserveBook,
  renewLoan: renewLoan,
  returnLoan: returnLoan,
  getFloors: function () { return ['3F', '4F']; },
  getSeats: getSeats,
  getSeatZones: getSeatZones,
  getSeatView: getSeatView,
  getActiveSeatReservation: getActiveSeatReservation,
  getSeatStats: getSeatStats,
  reserveSeat: reserveSeat,
  occupyFreeSeat: occupyFreeSeat,
  firstCheckIn: firstCheckIn,
  secondCheckIn: secondCheckIn,
  markSecondViolation: markSecondViolation,
  temporaryLeave: temporaryLeave,
  returnToSeat: returnToSeat,
  releaseSeat: releaseSeat,
  renewSeat: renewSeat,
  addSeatViolation: addSeatViolation,
  appealViolation: appealViolation,
  reviewViolation: reviewViolation,
  getSeatRecords: getSeatRecords,
  updateBook: updateBook,
  getSeatConfig: getSeatConfig,
  setSeatConfig: setSeatConfig,
  clearLocker: clearLocker,
  openLocker: openLocker,
  // 权限与审计
  logAudit: logAudit,
  getAuditLogs: getAuditLogs,
  requirePerm: requirePerm,
  counterBorrow: counterBorrow,
  counterReturn: counterReturn,
  // 逾期赔偿
  getFines: getFines,
  settleFine: settleFine,
  // 采购验收
  getPurchases: getPurchases,
  acceptPurchase: acceptPurchase,
  // 账号与角色
  getStaffAccounts: getStaffAccounts,
  setStaffRole: setStaffRole,
  // 座位巡检
  patrolRelease: patrolRelease,
  coversSecondWindow: coversSecondWindow,
  nowTime: nowTime,
  addDays: addDays,
  today: today,
  // 统一认证与人员档案
  authenticate: authenticate,
  getReaders: getReaders,
  getReader: getReader,
  readerOptions: readerOptions,
  addReader: addReader,
  updateReader: updateReader,
  setReaderStatus: setReaderStatus,
  importReaders: importReaders,
  issueCard: issueCard,
  // 消息通知与定时任务
  getMessages: getMessages,
  getUnreadCount: getUnreadCount,
  markMessageRead: markMessageRead,
  markAllRead: markAllRead,
  sendNotice: sendNotice,
  runScheduledTasks: runScheduledTasks,
  getTaskLogs: getTaskLogs,
  // 书目、采购、赔偿、报表
  addBook: addBook,
  addCopy: addCopy,
  updateCopy: updateCopy,
  copyStatusLabel: copyStatusLabel,
  addPurchase: addPurchase,
  shelvePurchase: shelvePurchase,
  addFine: addFine,
  getOverdueLoans: getOverdueLoans,
  getReport: getReport
};
