var store = require('../../utils/store.js');
var permission = require('../../utils/permission.js');

Page({
  data: {
    books: [],
    loans: [],
    stats: null,
    roleText: '',
    perm: null
  },

  onShow: function () {
    if (!permission.guard('borrow.manage')) return;
    this.setData({ perm: permission.flags() });
    this.refresh();
  },

  refresh: function () {
    var state = store.getState();
    var books = [];
    for (var i = 0; i < state.books.length; i++) {
      var b = state.books[i];
      var available = 0;
      for (var j = 0; j < b.copies.length; j++) {
        if (b.copies[j].status === 'available') available++;
      }
      books.push({ id: b.id, title: b.title, author: b.author, available: available, statusText: available > 0 ? '可借 ' + available : '暂无可借' });
    }
    this.setData({ books: books, loans: state.loans, stats: store.getStats(), roleText: permission.current().text });
  },

  onBorrow: function (e) {
    var res = store.counterBorrow(e.currentTarget.dataset.id);
    wx.showToast({ title: res.error ? (res.message || '借出失败') : '借出成功', icon: res.error ? 'none' : 'success' });
    this.refresh();
  },

  onReturn: function (e) {
    var res = store.counterReturn(e.currentTarget.dataset.id);
    wx.showToast({ title: res.error ? (res.message || '归还失败') : '归还成功', icon: res.error ? 'none' : 'success' });
    this.refresh();
  }
});
