var roles = require('../../utils/roles.js');
var permission = require('../../utils/permission.js');

Page({
  data: {
    user: null,
    roleText: '',
    roleDuty: '',
    roleScope: '',
    entries: [],
    perms: [],
    entryCount: 0
  },

  onShow: function () {
    if (!permission.guardStaff()) return;
    var c = permission.current();
    var meta = roles.getRole(c.role);
    var entries = roles.getEntries(c.role);
    this.setData({
      user: { name: c.name },
      roleText: c.text,
      roleDuty: meta.duty,
      roleScope: meta.scope,
      entries: entries,
      entryCount: entries.length,
      perms: roles.getPermissions(c.role)
    });
  },

  go: function (e) {
    var path = e.currentTarget.dataset.path;
    var perm = roles.guardFor(path);
    if (!permission.guard(perm)) return;
    wx.navigateTo({ url: path });
  }
});
