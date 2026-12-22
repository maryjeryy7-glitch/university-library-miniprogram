var store = require('../../utils/store.js');
var roles = require('../../utils/roles.js');
var permission = require('../../utils/permission.js');

Page({
  data: {
    keyword: '',
    quickEntries: [
      { key: 'borrow', icon: '借', text: '借阅' },
      { key: 'renew', icon: '续', text: '续借' },
      { key: 'reserve', icon: '预', text: '预约' },
      { key: 'record', icon: '记', text: '记录' }
    ],
    hotBooks: [],
    role: 'reader',
    roleText: '读者',
    roleDuty: '',
    isStaff: false,
    staffEntries: [],
    noticeText: '消息通知'
  },

  onShow: function () {
    var books = store.searchBooks('', '全部馆藏点', '全部');
    var user = store.getUser();
    var role = user.loggedIn ? (user.role || 'reader') : 'reader';
    var meta = roles.getRole(role);
    this.setData({
      hotBooks: books.slice(0, 3),
      role: role,
      roleText: meta.short,
      roleDuty: meta.duty,
      isStaff: user.loggedIn && roles.isStaff(role),
      staffEntries: user.loggedIn ? roles.getEntries(role) : [],
      noticeText: user.loggedIn && store.getUnreadCount() > 0
        ? ('消息通知 · 未读 ' + store.getUnreadCount() + ' 条')
        : '消息通知'
    });
  },

  onKeywordInput: function (e) {
    this.setData({ keyword: e.detail.value });
  },

  onSearch: function () {
    var kw = this.data.keyword || '';
    wx.navigateTo({ url: '/pages/search/search?keyword=' + encodeURIComponent(kw) });
  },

  onQuickTap: function (e) {
    var key = e.currentTarget.dataset.key;
    var user = store.getUser();
    if ((key === 'borrow' || key === 'renew' || key === 'record') && !user.loggedIn) {
      wx.navigateTo({ url: '/pages/login/login' });
      return;
    }
    if (key === 'borrow' || key === 'renew') {
      wx.switchTab({ url: '/pages/borrows/borrows' });
    } else if (key === 'reserve') {
      wx.navigateTo({ url: '/pages/search/search?status=' + encodeURIComponent('预约中') });
    } else if (key === 'record') {
      wx.navigateTo({ url: '/pages/history/history' });
    }
  },

  goDetail: function (e) {
    wx.navigateTo({ url: '/pages/detail/detail?id=' + e.currentTarget.dataset.id });
  },

  goSeat: function () {
    wx.switchTab({ url: '/pages/seat/seat' });
  },

  goNotice: function () {
    wx.navigateTo({ url: '/pages/notice/notice' });
  },

  goStaff: function (e) {
    var path = e.currentTarget.dataset.path;
    var perm = roles.guardFor(path);
    if (!permission.guard(perm)) return;
    wx.navigateTo({ url: path });
  }
});
