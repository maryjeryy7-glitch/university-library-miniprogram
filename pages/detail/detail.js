var store = require('../../utils/store.js');

Page({
  data: {
    book: null
  },

  onLoad: function (options) {
    var book = store.getBookView(options.id);
    this.setData({ book: book });
  },

  goAction: function (e) {
    var action = e.currentTarget.dataset.action;
    var user = store.getUser();
    if (!user.loggedIn) {
      wx.navigateTo({ url: '/pages/login/login' });
      return;
    }
    wx.navigateTo({
      url: '/pages/borrow/borrow?bookId=' + this.data.book.id + '&action=' + action
    });
  }
});
