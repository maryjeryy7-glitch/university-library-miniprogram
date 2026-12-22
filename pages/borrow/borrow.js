var store = require('../../utils/store.js');

Page({
  data: {
    book: null,
    action: 'borrow',
    actionTitle: '借阅确认',
    copy: null,
    user: null,
    agree: true,
    result: null,
    error: ''
  },

  onLoad: function (options) {
    var book = store.getBookView(options.bookId);
    var action = options.action || 'borrow';
    if (action === 'borrow' && book && book.available === 0) {
      action = 'reserve';
    }
    var copy = null;
    for (var i = 0; i < (book ? book.copies.length : 0); i++) {
      if (action === 'borrow' && book.copies[i].status === 'available') {
        copy = book.copies[i];
        break;
      }
      if (action === 'reserve' && !copy) {
        copy = book.copies[i];
      }
    }
    this.setData({
      book: book,
      action: action,
      actionTitle: action === 'borrow' ? '借阅确认' : '预约确认',
      copy: copy,
      user: {
        loggedIn: store.getUser().loggedIn,
        type: store.getUser().type,
        borrowCount: store.getState().loans.length
      }
    });
    wx.setNavigationBarTitle({ title: action === 'borrow' ? '借阅确认' : '预约确认' });
  },

  onAgreeTap: function () {
    this.setData({ agree: !this.data.agree });
  },

  onConfirm: function () {
    var user = store.getUser();
    if (!user.loggedIn) {
      wx.navigateTo({ url: '/pages/login/login' });
      return;
    }
    if (!this.data.agree) {
      wx.showToast({ title: '请先同意业务规则', icon: 'none' });
      return;
    }
    var res;
    if (this.data.action === 'borrow') {
      res = store.borrowBook(this.data.book.id, this.data.copy ? this.data.copy.id : '');
    } else {
      res = store.reserveBook(this.data.book.id);
    }
    if (res.error) {
      var message = res.error === 'ALREADY_RESERVED' ? '该书已在预约列表中' : '办理失败，请稍后重试';
      this.setData({ error: message });
      wx.showToast({ title: message, icon: 'none' });
      return;
    }
    this.setData({
      error: '',
      result: {
        title: this.data.action === 'borrow' ? '借阅成功' : '预约成功',
        detail: this.data.action === 'borrow'
          ? '图书已借出，请于 ' + res.data.due + ' 前归还'
          : '已加入预约队列，到馆后将通过消息通知提醒',
        due: res.data.due || ''
      },
      book: store.getBookView(this.data.book.id)
    });
    wx.showToast({ title: this.data.action === 'borrow' ? '借阅成功' : '预约成功', icon: 'success' });
  },

  goBack: function () {
    wx.navigateBack();
  }
});
