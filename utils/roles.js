// 角色与权限的唯一来源（纯数据 + 纯函数，不依赖 wx / store）
// 文档 2.1「四类角色」、3.非功能设计「馆员按岗位访问对应业务模块」的落地

var ROLES = {
  reader: {
    key: 'reader', label: '读者（学生）', short: '读者', staff: false,
    duty: '检索、借阅、续借、预约图书；座位预约、签到、暂离、续约与申诉；查看本人记录。',
    scope: '仅可查看与操作本人数据，无任何管理入口。'
  },
  circulation: {
    key: 'circulation', label: '流通馆员', short: '流通馆员', staff: true,
    duty: '柜台借还登记、逾期处理、遗失赔偿；座位巡检、违约申诉审核、暂存物品清理。',
    scope: '面向读者与馆藏流转，不能修改规则参数、账号权限或查看全局审计。'
  },
  acquisition: {
    key: 'acquisition', label: '采编馆员', short: '采编馆员', staff: true,
    duty: '书目维护、采购验收、入库上架、馆藏条码与馆藏点管理。',
    scope: '只面向书目与馆藏资源，不能办理借还、审核申诉或配置规则。'
  },
  admin: {
    key: 'admin', label: '系统管理员', short: '系统管理员', staff: true,
    duty: '账号与角色权限、规则参数、统计报表、审计日志，并可代行全部业务模块。',
    scope: '最高权限，可访问全部管理功能，所有关键操作均留痕。'
  }
};

// 权限点：管理侧可被校验的最小操作单元
var PERMISSIONS = {
  'borrow.manage': '柜台借还登记与逾期处理',
  'fine.manage': '逾期催还与遗失赔偿登记',
  'catalog.manage': '书目信息维护',
  'acquisition.manage': '采购验收与入库上架',
  'seat.patrol': '座位巡检与实时状态确认',
  'seat.appeal': '违约申诉审核',
  'seat.locker': '暂存物品清理',
  'seat.config': '座位规则参数配置',
  'stats.view': '统计报表查看',
  'audit.view': '审计日志查看',
  'account.manage': '账号与角色权限维护',
  'reader.manage': '读者档案与人员信息维护',
  'notice.manage': '通知发送与消息中心维护'
};

// 权限矩阵：权限点 -> 允许的角色
var MATRIX = {
  'borrow.manage': ['circulation', 'admin'],
  'fine.manage': ['circulation', 'admin'],
  'catalog.manage': ['acquisition', 'admin'],
  'acquisition.manage': ['acquisition', 'admin'],
  'seat.patrol': ['circulation', 'admin'],
  'seat.appeal': ['circulation', 'admin'],
  'seat.locker': ['circulation', 'admin'],
  'seat.config': ['admin'],
  'stats.view': ['admin'],
  'audit.view': ['admin'],
  'account.manage': ['admin'],
  'reader.manage': ['admin'],
  'notice.manage': ['admin']
};

// 管理入口：path 与 perm 一一对应，由 getEntries 按角色裁剪
var ENTRIES = [
  { key: 'borrow', icon: '借', text: '借还处理', path: '/pages/admin-borrow/admin-borrow', perm: 'borrow.manage', desc: '柜台借出、归还、逾期登记' },
  { key: 'fine', icon: '赔', text: '逾期赔偿', path: '/pages/admin-fine/admin-fine', perm: 'fine.manage', desc: '逾期催还、遗失赔偿登记' },
  { key: 'catalog', icon: '书', text: '书目维护', path: '/pages/admin-catalog/admin-catalog', perm: 'catalog.manage', desc: '修改题名、作者、出版社' },
  { key: 'acquisition', icon: '采', text: '采购入库', path: '/pages/admin-acquisition/admin-acquisition', perm: 'acquisition.manage', desc: '验收采购批次、新增馆藏副本' },
  { key: 'seat', icon: '座', text: '座位巡检', path: '/pages/admin-seat/admin-seat', perm: 'seat.patrol', desc: '实时状态、申诉审核、暂存清理' },
  { key: 'config', icon: '参', text: '规则参数', path: '/pages/admin-config/admin-config', perm: 'seat.config', desc: '场次、签到、违约与封禁参数' },
  { key: 'stats', icon: '数', text: '统计报表', path: '/pages/admin-stats/admin-stats', perm: 'stats.view', desc: '借阅与座位运行指标' },
  { key: 'audit', icon: '审', text: '审计日志', path: '/pages/admin-audit/admin-audit', perm: 'audit.view', desc: '操作人、角色、动作与结果' },
  { key: 'reader', icon: '人', text: '人员管理', path: '/pages/admin-reader/admin-reader', perm: 'reader.manage', desc: '读者档案、办证与批量导入' },
  { key: 'notice', icon: '讯', text: '通知中心', path: '/pages/admin-notice/admin-notice', perm: 'notice.manage', desc: '消息推送、定时任务与公告' }
];

// 页面守卫表：页面路径 -> 进入所需权限（null 表示任意已登录馆员/管理员）
var PAGE_GUARD = {
  '/pages/admin/admin': null,
  '/pages/admin-borrow/admin-borrow': 'borrow.manage',
  '/pages/admin-fine/admin-fine': 'fine.manage',
  '/pages/admin-catalog/admin-catalog': 'catalog.manage',
  '/pages/admin-acquisition/admin-acquisition': 'acquisition.manage',
  '/pages/admin-seat/admin-seat': 'seat.patrol',
  '/pages/admin-config/admin-config': 'seat.config',
  '/pages/admin-stats/admin-stats': 'stats.view',
  '/pages/admin-audit/admin-audit': 'audit.view',
  '/pages/admin-reader/admin-reader': 'reader.manage',
  '/pages/admin-notice/admin-notice': 'notice.manage'
};

function has(role, perm) {
  var allowed = MATRIX[perm];
  return !!allowed && allowed.indexOf(role) !== -1;
}

function isStaff(role) {
  return !!(ROLES[role] && ROLES[role].staff);
}

function roleText(role) {
  return ROLES[role] ? ROLES[role].short : '读者';
}

function getRole(role) {
  return ROLES[role] || ROLES.reader;
}

function listRoles() {
  return [ROLES.reader, ROLES.circulation, ROLES.acquisition, ROLES.admin];
}

function getEntries(role) {
  var out = [];
  for (var i = 0; i < ENTRIES.length; i++) {
    if (has(role, ENTRIES[i].perm)) out.push(ENTRIES[i]);
  }
  return out;
}

function getPermissions(role) {
  var out = [];
  for (var perm in MATRIX) {
    if (MATRIX.hasOwnProperty(perm) && has(role, perm)) {
      out.push({ key: perm, text: PERMISSIONS[perm] });
    }
  }
  return out;
}

function permissionText(perm) {
  return PERMISSIONS[perm] || perm;
}

function guardFor(path) {
  return PAGE_GUARD.hasOwnProperty(path) ? PAGE_GUARD[path] : undefined;
}

module.exports = {
  ROLES: ROLES,
  PERMISSIONS: PERMISSIONS,
  MATRIX: MATRIX,
  ENTRIES: ENTRIES,
  has: has,
  isStaff: isStaff,
  roleText: roleText,
  getRole: getRole,
  listRoles: listRoles,
  getEntries: getEntries,
  getPermissions: getPermissions,
  permissionText: permissionText,
  guardFor: guardFor
};
