var store = require('../../utils/store.js');

Page({
  data: {
    messages: [],
    unread: 0,
    loggedIn: false,
    filters: ['全部', '到期提醒', '到馆通知', '逾期提醒', '座位提醒', '申诉结果', '系统公告'],
    filterIndex: 0
  },

  onShow: function () {
    store.runScheduledTasks();
    this.refresh();
  },

  refresh: function () {
    var user = store.getUser();
    var all = store.getMessages();
    var f = this.data.filters[this.data.filterIndex];
    var views = [];
    for (var i = 0; i < all.length; i++) {
      if (f !== '全部' && all[i].type !== f) continue;
      views.push(all[i]);
    }
    this.setData({
      messages: views,
      unread: store.getUnreadCount(),
      loggedIn: !!user.loggedIn
    });
  },

  onFilter: function (e) {
    this.setData({ filterIndex: parseInt(e.detail.value, 10) });
    this.refresh();
  },

  onRead: function (e) {
    store.markMessageRead(e.currentTarget.dataset.id);
    this.refresh();
  },

  onReadAll: function () {
    var res = store.markAllRead();
    wx.showToast({ title: '已标记 ' + res.data.count + ' 条为已读', icon: 'success' });
    this.refresh();
  },

  goLogin: function () {
    wx.navigateTo({ url: '/pages/login/login' });
  }
});
