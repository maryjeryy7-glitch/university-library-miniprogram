var store = require('../../utils/store.js');
var roles = require('../../utils/roles.js');

Page({
  data: {
    account: '20231021',
    password: '',
    cardNo: '',
    roles: [],
    roleIndex: 0,
    roleDuty: '',
    roleScope: '',
    rolePerms: [],
    roleShort: '',
    readerHint: '',
    demoAccounts: {}
  },

  onLoad: function () {
    var list = roles.listRoles();
    var options = [];
    var demo = { reader: '20231021', circulation: 'LIB001', acquisition: 'LIB002', admin: 'ADM001' };
    for (var i = 0; i < list.length; i++) {
      options.push({ key: list[i].key, label: list[i].label, account: demo[list[i].key] });
    }
    this.setData({ roles: options, demoAccounts: demo });
    this.updateRoleHint(options[0].key);
  },

  updateRoleHint: function (key) {
    var meta = roles.getRole(key);
    var reader = store.getReader(this.data.demoAccounts[key]);
    this.setData({
      roleShort: meta.short,
      roleDuty: meta.duty,
      roleScope: meta.scope,
      rolePerms: roles.getPermissions(meta.key),
      readerHint: reader
        ? (reader.name + ' · ' + reader.type + ' · ' + reader.dept + ' · 可借 ' + reader.maxBooks + ' 册/' + reader.loanDays + ' 天 · 账户' + reader.status)
        : '该身份的演示账号尚未录入人员目录'
    });
  },

  onAccountInput: function (e) { this.setData({ account: e.detail.value }); },
  onPasswordInput: function (e) { this.setData({ password: e.detail.value }); },
  onCardInput: function (e) { this.setData({ cardNo: e.detail.value }); },
  onRoleChange: function (e) {
    var idx = parseInt(e.detail.value, 10);
    var key = this.data.roles[idx].key;
    this.setData({ roleIndex: idx, account: this.data.demoAccounts[key] });
    this.updateRoleHint(key);
  },

  onLogin: function () {
    if (!this.data.account || !this.data.password) {
      wx.showToast({ title: '请填写校园账号和密码', icon: 'none' });
      return;
    }
    var res = store.authenticate(this.data.account, this.data.password);
    if (res.error) {
      wx.showToast({ title: res.message, icon: 'none' });
      return;
    }
    var r = res.data;
    store.login({ account: r.account, cardNo: this.data.cardNo });
    wx.showToast({ title: '认证成功 · ' + roles.roleText(r.role), icon: 'success' });
    setTimeout(function () { wx.navigateBack(); }, 600);
  },

  onQuickLogin: function () {
    var res = store.authenticate('20231021', 'wechat-auth');
    if (res.error) {
      wx.showToast({ title: res.message, icon: 'none' });
      return;
    }
    store.login({ account: '20231021' });
    wx.showToast({ title: '已通过微信授权登录', icon: 'success' });
    setTimeout(function () { wx.navigateBack(); }, 600);
  }
});
