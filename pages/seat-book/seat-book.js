var store = require('../../utils/store.js');

Page({
  data: {
    seat: null,
    timeOptions: [],
    startIndex: 0,
    endIndex: 20,
    start: '08:00',
    end: '18:00',
    durationText: '10小时',
    secondRequired: true,
    bannedText: ''
  },

  onLoad: function (options) {
    var optionsTime = [];
    for (var h = 8; h <= 21; h++) {
      optionsTime.push((h < 10 ? '0' : '') + h + ':00');
      if (h < 21) optionsTime.push((h < 10 ? '0' : '') + h + ':30');
    }
    var all = store.getSeats('', '');
    var seat = null;
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === options.seatId) seat = all[i];
    }
    var stats = store.getSeatStats();
    this.setData({
      seat: seat,
      timeOptions: optionsTime,
      bannedText: stats.banned ? ('预约资格暂停至 ' + stats.bannedUntil + '，期间仅可使用自由座。') : ''
    });
    this.updateDerived();
  },

  updateDerived: function () {
    var start = this.data.timeOptions[this.data.startIndex];
    var end = this.data.timeOptions[this.data.endIndex];
    var sm = parseInt(start.slice(0, 2), 10) * 60 + parseInt(start.slice(3), 10);
    var em = parseInt(end.slice(0, 2), 10) * 60 + parseInt(end.slice(3), 10);
    var mins = em - sm;
    var hours = Math.floor(mins / 60);
    var rest = mins % 60;
    var text = hours + '小时' + (rest ? (rest + '分钟') : '');
    this.setData({
      start: start,
      end: end,
      durationText: text,
      secondRequired: store.coversSecondWindow(start, end)
    });
  },

  onStartChange: function (e) {
    var idx = parseInt(e.detail.value, 10);
    var endIdx = this.data.endIndex;
    if (endIdx <= idx) endIdx = idx + 1;
    this.setData({ startIndex: idx, endIndex: endIdx }, this.updateDerived);
  },

  onEndChange: function (e) {
    var idx = parseInt(e.detail.value, 10);
    if (idx <= this.data.startIndex) {
      wx.showToast({ title: '结束时间须晚于开始时间', icon: 'none' });
      return;
    }
    this.setData({ endIndex: idx }, this.updateDerived);
  },

  onConfirm: function () {
    if (!this.data.seat) return;
    var res = store.reserveSeat(this.data.seat.id, this.data.start, this.data.end);
    if (res.error) {
      var map = {
        LOGIN_REQUIRED: '请先登录',
        BANNED: '预约资格暂停中，请使用自由座',
        INVALID_TIME: '时间选择无效',
        LIMIT_EXCEEDED: '单次预约最长10小时',
        NOT_AVAILABLE: '该座位已被占用'
      };
      wx.showToast({ title: map[res.error] || '预约失败', icon: 'none' });
      return;
    }
    wx.showToast({ title: '预约成功', icon: 'success' });
    wx.navigateTo({ url: '/pages/seat-mine/seat-mine' });
  }
});
