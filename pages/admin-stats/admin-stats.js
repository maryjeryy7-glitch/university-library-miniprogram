var store = require('../../utils/store.js');
var permission = require('../../utils/permission.js');

Page({
  data: {
    borrowStats: null,
    seatStats: null,
    report: null,
    auditCount: 0,
    roleText: ''
  },

  onLoad: function () {
    if (!permission.guardPage()) return;
  },

  onShow: function () {
    if (!permission.guard('stats.view')) return;
    this.setData({
      borrowStats: store.getStats(),
      seatStats: store.getSeatStats(),
      report: store.getReport(),
      auditCount: store.getAuditLogs().length,
      roleText: permission.current().text
    });
  }
});
