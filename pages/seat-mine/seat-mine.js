var store = require('../../utils/store.js');

Page({
  data: {
    res: null,
    statusText: '',
    secondText: '',
    canFirst: false,
    canSecond: false,
    canLeave: false,
    canReturn: false,
    canRelease: false,
    canRenew: false,
    violations: 0,
    locker: null
  },

  onShow: function () {
    this.refresh();
  },

  refresh: function () {
    var res = store.getActiveSeatReservation();
    var stats = store.getSeatStats();
    var statusText = '';
    if (res) {
      if (res.status === 'reserved') statusText = '已预约 · 待首次签到';
      if (res.status === 'using') statusText = '使用中';
      if (res.status === 'temporary_leave') statusText = '暂离中 · 30分钟内返回';
    }
    this.setData({
      res: res,
      statusText: statusText,
      secondText: res && res.secondRequired ? (res.secondChecked ? '已于 15:00—15:20 完成二次签到' : '待二次签到：15:00—15:20') : '本次无需二次签到',
      canFirst: !!res && res.status === 'reserved' && !res.firstChecked,
      canSecond: !!res && res.secondRequired && !res.secondChecked && res.status === 'using',
      canLeave: !!res && res.status === 'using',
      canReturn: !!res && res.status === 'temporary_leave',
      canRelease: !!res && (res.status === 'using' || res.status === 'temporary_leave'),
      canRenew: !!res && (res.status === 'using' || res.status === 'temporary_leave'),
      violations: stats.violations,
      locker: stats.locker
    });
  },

  onFirst: function () {
    var res = store.firstCheckIn(this.data.res.id);
    wx.showToast({ title: res.error ? '签到失败' : '首次签到成功', icon: res.error ? 'none' : 'success' });
    this.refresh();
  },

  onSecond: function () {
    var res = store.secondCheckIn(this.data.res.id);
    wx.showToast({ title: res.error ? '当前无需二次签到' : '二次签到成功', icon: res.error ? 'none' : 'success' });
    this.refresh();
  },

  onLeave: function () {
    store.temporaryLeave(this.data.res.id);
    wx.showToast({ title: '已暂离，30分钟内返回', icon: 'none' });
    this.refresh();
  },

  onReturn: function () {
    store.returnToSeat(this.data.res.id);
    wx.showToast({ title: '已返回座位', icon: 'success' });
    this.refresh();
  },

  onRelease: function () {
    store.releaseSeat(this.data.res.id);
    wx.showToast({ title: '已退座', icon: 'success' });
    this.refresh();
  },

  onRenew: function () {
    var res = store.renewSeat(this.data.res.id);
    wx.showToast({ title: res.error ? '已达10小时上限' : '已续约2小时', icon: res.error ? 'none' : 'success' });
    this.refresh();
  },

  onLocker: function () {
    if (!this.data.res) return;
    store.openLocker(this.data.res.id);
    wx.showToast({ title: '已开启暂存格 A12', icon: 'success' });
    this.refresh();
  },

  goSeat: function () {
    wx.switchTab({ url: '/pages/seat/seat' });
  },

  goRecord: function () {
    wx.navigateTo({ url: '/pages/seat-record/seat-record' });
  }
});
