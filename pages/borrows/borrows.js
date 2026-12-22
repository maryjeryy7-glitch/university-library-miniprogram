var store = require('../../utils/store.js');

Page({
  data: {
    user: null,
    loans: [],
    reserves: []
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
        renewLeft: loan.renewLeft
      });
    }
    this.setData({
      user: state.user,
      loans: loans,
      reserves: state.reserves
    });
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

  goLogin: function () {
    wx.navigateTo({ url: '/pages/login/login' });
  },

  goSearch: function () {
    wx.switchTab({ url: '/pages/search/search' });
  }
});
