var store = require('../../utils/store.js');
var permission = require('../../utils/permission.js');

Page({
  data: {
    config: null,
    zones: [],
    violations: [],
    locker: null,
    seats: [],
    roleText: '',
    perm: null,
    busyCount: 0
  },

  onShow: function () {
    if (!permission.guard('seat.patrol')) return;
    this.setData({ perm: permission.flags() });
    this.refresh();
  },

  refresh: function () {
    var config = store.getSeatConfig();
    var records = store.getSeatRecords();
    var stats = store.getSeatStats();
    var seats = store.getSeats('', '');
    var busy = 0;
    for (var i = 0; i < seats.length; i++) {
      if (seats[i].status !== 'available') busy++;
    }
    this.setData({
      config: config,
      zones: store.getSeatZones('3F'),
      violations: records.violations,
      locker: stats.locker,
      seats: seats,
      busyCount: busy,
      roleText: permission.current().text
    });
  },

  onApprove: function (e) {
    if (!permission.guard('seat.appeal')) return;
    var res = store.reviewViolation(e.currentTarget.dataset.id, true);
    wx.showToast({ title: res.error ? (res.message || '操作失败') : '申诉已通过', icon: res.error ? 'none' : 'success' });
    this.refresh();
  },

  onReject: function (e) {
    if (!permission.guard('seat.appeal')) return;
    var res = store.reviewViolation(e.currentTarget.dataset.id, false);
    wx.showToast({ title: res.error ? (res.message || '操作失败') : '申诉已驳回', icon: res.error ? 'none' : 'success' });
    this.refresh();
  },

  onClearLocker: function () {
    if (!permission.guard('seat.locker')) return;
    var res = store.clearLocker();
    wx.showToast({ title: res.error ? (res.message || '操作失败') : '暂存格已清理', icon: res.error ? 'none' : 'success' });
    this.refresh();
  },

  // 现场巡检：核实无人使用后释放座位
  onPatrolRelease: function (e) {
    if (!permission.guard('seat.patrol')) return;
    var id = e.currentTarget.dataset.id;
    var res = store.patrolRelease(id);
    wx.showToast({ title: res.error ? (res.message || '释放失败') : '已释放 ' + id, icon: res.error ? 'none' : 'success' });
    this.refresh();
  },

  goConfig: function () {
    if (!permission.guard('seat.config')) return;
    wx.navigateTo({ url: '/pages/admin-config/admin-config' });
  }
});
