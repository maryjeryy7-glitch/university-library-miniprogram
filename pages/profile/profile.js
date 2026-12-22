var store = require('../../utils/store.js');
var roles = require('../../utils/roles.js');

Page({
  data: {
    user: null,
    stats: { loans: 0, reserves: 0, overdue: 0 },
    loans: [],
    reserves: [],
    isStaff: false,
    roleDuty: '',
    permCount: 0,
    unread: 0,
    accountInfo: ''
  },

  onShow: function () {
    this.refresh();
  },

  refresh: function () {
    var state = store.getState();
    var loans = [];
    for (var i = 0; i < state.loans.length; i++) {
      var loan = state.loans[i];
      loans.push({
        id: loan.id,
        title: loan.title,
        author: loan.author,
        due: loan.due,
        renewLeft: loan.renewLeft,
        renewText: loan.renewLeft > 0 ? '续借' : '不可续借'
      });
    }
    var userView = {
      loggedIn: state.user.loggedIn,
      name: state.user.name,
      account: state.user.account,
      cardNo: state.user.cardNo,
      type: state.user.type
    };
    userView.initial = state.user.name ? state.user.name.charAt(0) : '?';
    userView.cardText = state.user.cardNo ? state.user.cardNo : '未绑定';
    userView.roleText = roles.roleText(state.user.role);
    var meta = roles.getRole(state.user.role);
    var accountInfo = state.user.loggedIn
      ? ('可借 ' + (state.user.maxBooks || 10) + ' 册 · 借期 ' + (state.user.loanDays || 30) + ' 天 · 账户' + (state.user.accountStatus || '正常') + (state.user.dept ? ' · ' + state.user.dept : ''))
      : '';
    var seatStats = store.getSeatStats();
    var creditText = seatStats.banned
      ? ('预约资格暂停至 ' + seatStats.bannedUntil)
      : '预约资格正常，封禁期间仍可使用自由座';
    this.setData({
      user: userView,
      stats: store.getStats(),
      seatStats: seatStats,
      creditText: creditText,
      loans: loans,
      reserves: state.reserves,
      isStaff: state.user.loggedIn && meta.staff,
      roleDuty: meta.duty,
      permCount: roles.getPermissions(state.user.role).length,
      unread: state.user.loggedIn ? store.getUnreadCount() : 0,
      noticeText: state.user.loggedIn
        ? ('消息通知' + (store.getUnreadCount() > 0 ? ' · 未读 ' + store.getUnreadCount() + ' 条' : ''))
        : '消息通知',
      accountInfo: accountInfo
    });
  },

  goLogin: function () {
    wx.navigateTo({ url: '/pages/login/login' });
  },

  onRenew: function (e) {
    var res = store.renewLoan(e.currentTarget.dataset.id);
    if (res.error) {
      wx.showToast({ title: '续借失败，次数已用完', icon: 'none' });
      return;
    }
    wx.showToast({ title: '续借成功，到期日 ' + res.data.due, icon: 'success' });
    this.refresh();
  },

  goHistory: function () {
    wx.navigateTo({ url: '/pages/history/history' });
  },

  goNotice: function () {
    wx.navigateTo({ url: '/pages/notice/notice' });
  },

  goSeatRecord: function () {
    wx.navigateTo({ url: '/pages/seat-record/seat-record' });
  },

  goAdmin: function () {
    wx.navigateTo({ url: '/pages/admin/admin' });
  },

  onLogout: function () {
    store.logout();
    wx.showToast({ title: '已退出登录', icon: 'none' });
    this.refresh();
  }
});
