var store = require('../../utils/store.js');
var roles = require('../../utils/roles.js');
var permission = require('../../utils/permission.js');

Page({
  data: {
    config: null,
    ratio: 50,
    maxOptions: [4, 6, 8, 10],
    maxIndex: 3,
    firstWindow: 30,
    secondWindow: '15:00—15:20',
    leaveMinutes: 30,
    violationLimit: 3,
    banDays: 7,
    openTime: '08:00',
    closeTime: '22:00',
    lockerCleanHours: 24,
    renewAheadMinutes: 15,
    violationClearDays: 60,
    accounts: [],
    roleOptions: [],
    roleKeys: [],
    canAccount: false,
    roleText: ''
  },

  onShow: function () {
    if (!permission.guard('seat.config')) return;
    var list = roles.listRoles();
    var labels = [];
    var keys = [];
    for (var i = 0; i < list.length; i++) { labels.push(list[i].short); keys.push(list[i].key); }
    this.setData({
      roleOptions: labels, roleKeys: keys,
      canAccount: permission.can('account.manage'),
      roleText: permission.current().text
    });
    this.refresh();
  },

  refresh: function () {
    var config = store.getSeatConfig();
    var accounts = store.getStaffAccounts();
    var views = [];
    for (var i = 0; i < accounts.length; i++) {
      var a = accounts[i];
      views.push({
        account: a.account, name: a.name, dept: a.dept, role: a.role,
        roleText: roles.roleText(a.role),
        roleIndex: this.data.roleKeys.indexOf(a.role)
      });
    }
    this.setData({
      config: config,
      ratio: config.zoneRatio,
      maxIndex: this.data.maxOptions.indexOf(config.maxHours) >= 0 ? this.data.maxOptions.indexOf(config.maxHours) : 3,
      firstWindow: config.firstWindow,
      secondWindow: config.secondWindow,
      leaveMinutes: config.leaveMinutes,
      violationLimit: config.violationLimit,
      banDays: config.banDays,
      openTime: config.openTime,
      closeTime: config.closeTime,
      lockerCleanHours: config.lockerCleanHours,
      renewAheadMinutes: config.renewAheadMinutes,
      violationClearDays: config.violationClearDays,
      accounts: views
    });
  },

  onRatioChange: function (e) { this.setData({ ratio: e.detail.value }); },
  onMaxChange: function (e) { this.setData({ maxIndex: parseInt(e.detail.value, 10) }); },
  onFirstInput: function (e) { this.setData({ firstWindow: e.detail.value }); },
  onSecondInput: function (e) { this.setData({ secondWindow: e.detail.value }); },
  onLeaveInput: function (e) { this.setData({ leaveMinutes: e.detail.value }); },
  onLimitInput: function (e) { this.setData({ violationLimit: e.detail.value }); },
  onBanInput: function (e) { this.setData({ banDays: e.detail.value }); },
  onOpenInput: function (e) { this.setData({ openTime: e.detail.value }); },
  onCloseInput: function (e) { this.setData({ closeTime: e.detail.value }); },
  onCleanInput: function (e) { this.setData({ lockerCleanHours: e.detail.value }); },
  onRenewAheadInput: function (e) { this.setData({ renewAheadMinutes: e.detail.value }); },
  onClearDaysInput: function (e) { this.setData({ violationClearDays: e.detail.value }); },

  onSaveConfig: function () {
    var res = store.setSeatConfig({
      zoneRatio: this.data.ratio,
      maxHours: this.data.maxOptions[this.data.maxIndex],
      firstWindow: parseInt(this.data.firstWindow, 10) || 30,
      secondWindow: this.data.secondWindow,
      leaveMinutes: parseInt(this.data.leaveMinutes, 10) || 30,
      violationLimit: parseInt(this.data.violationLimit, 10) || 3,
      banDays: parseInt(this.data.banDays, 10) || 7,
      openTime: this.data.openTime,
      closeTime: this.data.closeTime,
      lockerCleanHours: parseInt(this.data.lockerCleanHours, 10) || 24,
      renewAheadMinutes: parseInt(this.data.renewAheadMinutes, 10) || 15,
      violationClearDays: parseInt(this.data.violationClearDays, 10) || 60
    });
    wx.showToast({ title: res.error ? (res.message || '保存失败') : '参数已保存', icon: res.error ? 'none' : 'success' });
    this.refresh();
  },

  onRoleChange: function (e) {
    if (!permission.guard('account.manage')) return;
    var account = e.currentTarget.dataset.account;
    var role = this.data.roleKeys[parseInt(e.detail.value, 10)];
    var res = store.setStaffRole(account, role);
    wx.showToast({ title: res.error ? (res.message || '调整失败') : '角色已更新', icon: res.error ? 'none' : 'success' });
    this.refresh();
  },

  goAudit: function () {
    if (!permission.guard('audit.view')) return;
    wx.navigateTo({ url: '/pages/admin-audit/admin-audit' });
  }
});
