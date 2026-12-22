// 页面守卫与越权拦截（依赖 store + roles）
// 三层防护：UI 入口裁剪 -> 页面守卫 -> store 写操作校验，任何一层被绕过都会被拦下

var roles = require('./roles.js');
var store = require('./store.js');

function current() {
  var user = store.getUser();
  var role = user.role || 'reader';
  return { loggedIn: !!user.loggedIn, role: role, name: user.name || '未登录', text: roles.roleText(role) };
}

// 纯判断，不产生副作用
function check(perm) {
  var c = current();
  if (!c.loggedIn) return { ok: false, code: 'NOT_LOGIN', message: '请先完成校园统一身份认证', role: c.role };
  if (perm && !roles.has(c.role, perm)) {
    return {
      ok: false, code: 'NO_PERMISSION',
      message: '当前角色「' + c.text + '」无权执行：' + roles.permissionText(perm),
      role: c.role, perm: perm
    };
  }
  return { ok: true, code: 'OK', role: c.role, name: c.name, text: c.text };
}

function can(perm) {
  return check(perm).ok;
}

function isStaff() {
  var c = current();
  return c.loggedIn && roles.isStaff(c.role);
}

// 供页面 setData 使用的一组权限标志（wxml 不能直接调用 JS 函数）
function flags() {
  var c = current();
  var out = { isStaff: c.loggedIn && roles.isStaff(c.role), role: c.role, roleText: c.text, loggedIn: c.loggedIn };
  var keys = ['borrow.manage', 'fine.manage', 'catalog.manage', 'acquisition.manage', 'seat.patrol', 'seat.appeal', 'seat.locker', 'seat.config', 'stats.view', 'audit.view', 'account.manage', 'reader.manage', 'notice.manage'];
  for (var i = 0; i < keys.length; i++) {
    out[keys[i].replace('.', '_')] = roles.has(c.role, keys[i]);
  }
  return out;
}

function goBack() {
  var pages = getCurrentPages();
  if (pages.length > 1) {
    wx.navigateBack();
  } else {
    wx.switchTab({ url: '/pages/index/index' });
  }
}

// 页面守卫：在 onLoad 调用。返回 true 表示可继续渲染，false 表示已拦截
function guard(perm) {
  var r = check(perm);
  if (r.ok) return true;

  // 越权访问写入审计日志，可追溯
  store.logAudit('访问被拦截：' + (perm ? roles.permissionText(perm) : '管理视图'), '页面守卫', '拒绝', r.message);

  if (r.code === 'NOT_LOGIN') {
    wx.showModal({
      title: '需要登录', content: r.message, confirmText: '去登录', showCancel: false,
      success: function () { wx.navigateTo({ url: '/pages/login/login' }); }
    });
  } else {
    wx.showModal({
      title: '无访问权限', content: r.message, confirmText: '返回', showCancel: false,
      success: function () { goBack(); }
    });
  }
  return false;
}

// 管理首页守卫：必须已登录且为馆员/管理员
function guardStaff() {
  if (!guard(null)) return false;
  if (!isStaff()) {
    store.logAudit('访问被拦截：管理视图', '页面守卫', '拒绝', '读者账号不得进入管理首页');
    wx.showModal({
      title: '无访问权限', content: '当前为读者账号，管理视图仅向馆员与管理员开放。',
      confirmText: '返回', showCancel: false,
      success: function () { goBack(); }
    });
    return false;
  }
  return true;
}

// 根据当前页面路径自动取守卫规则
function guardPage() {
  var pages = getCurrentPages();
  if (!pages.length) return true;
  var path = '/' + pages[pages.length - 1].route;
  var perm = roles.guardFor(path);
  if (perm === undefined) return true; // 未登记的管理页不自动拦截
  return guard(perm);
}

module.exports = {
  current: current,
  check: check,
  can: can,
  isStaff: isStaff,
  flags: flags,
  guard: guard,
  guardStaff: guardStaff,
  guardPage: guardPage
};
