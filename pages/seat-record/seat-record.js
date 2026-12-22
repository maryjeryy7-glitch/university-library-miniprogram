var store = require('../../utils/store.js');

Page({
  data: {
    reservations: [],
    violations: [],
    bannedText: ''
  },

  onShow: function () {
    this.refresh();
  },

  refresh: function () {
    var records = store.getSeatRecords();
    var stats = store.getSeatStats();
    this.setData({
      reservations: records.reservations,
      violations: records.violations,
      bannedText: stats.banned ? ('预约资格暂停至 ' + stats.bannedUntil + '，期间可使用自由座。') : ''
    });
  },

  onAppeal: function (e) {
    var res = store.appealViolation(e.currentTarget.dataset.id);
    wx.showToast({ title: res.error ? '提交失败' : '申诉已提交', icon: res.error ? 'none' : 'success' });
    this.refresh();
  },

  onDemoViolation: function () {
    store.addSeatViolation('演示：未完成二次签到');
    wx.showToast({ title: '已记录一次违约（演示）', icon: 'none' });
    this.refresh();
  }
});
