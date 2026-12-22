var store = require('../../utils/store.js');

Page({
  data: {
    floors: ['3F', '4F'],
    floorIndex: 0,
    zones: [],
    user: null,
    bannedText: '',
    stats: null
  },

  onShow: function () {
    this.refresh();
  },

  refresh: function () {
    var floor = this.data.floors[this.data.floorIndex];
    var stats = store.getSeatStats();
    this.setData({
      zones: store.getSeatZones(floor),
      user: store.getUser(),
      stats: stats,
      bannedText: stats.banned ? ('预约资格暂停至 ' + stats.bannedUntil) : ''
    });
  },

  onFloorTap: function () {
    var next = (this.data.floorIndex + 1) % this.data.floors.length;
    this.setData({ floorIndex: next }, this.refresh);
  },

  goSeat: function (e) {
    var user = store.getUser();
    if (!user.loggedIn) {
      wx.navigateTo({ url: '/pages/login/login' });
      return;
    }
    var id = e.currentTarget.dataset.id;
    var kind = e.currentTarget.dataset.kind;
    if (kind === 'free') {
      var res = store.occupyFreeSeat(id);
      if (res.error) {
        wx.showToast({ title: '该座位不可使用', icon: 'none' });
        return;
      }
      wx.showToast({ title: '已扫码入座', icon: 'success' });
      wx.navigateTo({ url: '/pages/seat-mine/seat-mine' });
    } else {
      wx.navigateTo({ url: '/pages/seat-book/seat-book?seatId=' + id });
    }
  },

  goMine: function () {
    wx.navigateTo({ url: '/pages/seat-mine/seat-mine' });
  },

  goRecord: function () {
    wx.navigateTo({ url: '/pages/seat-record/seat-record' });
  }
});
