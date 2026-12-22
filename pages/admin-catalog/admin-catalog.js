var store = require('../../utils/store.js');
var permission = require('../../utils/permission.js');

Page({
  data: {
    books: [],
    current: null,
    title: '',
    author: '',
    publisher: '',
    roleText: '',
    showAddBook: false,
    newTitle: '', newAuthor: '', newIsbn: '', newPublisher: '', newSubject: '',
    showCopyForm: false,
    copyBookId: '', copyBarcode: '', copyLocation: '', copyCallNo: '',
    statusOptions: ['可借', '借出', '预约中', '遗失', '编目/维修中'],
    statusKeys: ['available', 'borrowed', 'reserved', 'lost', 'maintenance'],
    statusIndex: 0,
    editCopyId: ''
  },

  onLoad: function () {
    if (!permission.guardPage()) return;
  },

  onShow: function () {
    if (!permission.guard('catalog.manage')) return;
    this.setData({ roleText: permission.current().text });
    this.refresh();
  },

  refresh: function () {
    var state = store.getState();
    var views = [];
    for (var i = 0; i < state.books.length; i++) {
      var b = state.books[i];
      var copies = [];
      for (var j = 0; j < b.copies.length; j++) {
        var c = b.copies[j];
        copies.push({
          id: c.id, location: c.location, callNo: c.callNo, status: c.status,
          statusText: store.copyStatusLabel(c.status)
        });
      }
      views.push({ id: b.id, title: b.title, author: b.author, publisher: b.publisher, isbn: b.isbn, subject: b.subject, copies: copies });
    }
    this.setData({ books: views });
  },

  onSelect: function (e) {
    var id = e.currentTarget.dataset.id;
    var book = null;
    var books = store.getState().books;
    for (var i = 0; i < books.length; i++) {
      if (books[i].id === id) book = books[i];
    }
    if (!book) return;
    this.setData({
      current: { id: book.id, title: book.title },
      title: book.title,
      author: book.author,
      publisher: book.publisher,
      copyBookId: book.id
    });
  },

  onTitleInput: function (e) { this.setData({ title: e.detail.value }); },
  onAuthorInput: function (e) { this.setData({ author: e.detail.value }); },
  onPublisherInput: function (e) { this.setData({ publisher: e.detail.value }); },
  onNewTitle: function (e) { this.setData({ newTitle: e.detail.value }); },
  onNewAuthor: function (e) { this.setData({ newAuthor: e.detail.value }); },
  onNewIsbn: function (e) { this.setData({ newIsbn: e.detail.value }); },
  onNewPublisher: function (e) { this.setData({ newPublisher: e.detail.value }); },
  onNewSubject: function (e) { this.setData({ newSubject: e.detail.value }); },
  onCopyBarcode: function (e) { this.setData({ copyBarcode: e.detail.value }); },
  onCopyLocation: function (e) { this.setData({ copyLocation: e.detail.value }); },
  onCopyCallNo: function (e) { this.setData({ copyCallNo: e.detail.value }); },
  onCopyStatus: function (e) { this.setData({ statusIndex: parseInt(e.detail.value, 10) }); },

  onSave: function () {
    if (!this.data.current) return;
    var res = store.updateBook(this.data.current.id, {
      title: this.data.title,
      author: this.data.author,
      publisher: this.data.publisher
    });
    wx.showToast({ title: res.error ? (res.message || '保存失败') : '保存成功', icon: res.error ? 'none' : 'success' });
    this.refresh();
  },

  toggleAddBook: function () { this.setData({ showAddBook: !this.data.showAddBook }); },

  onAddBook: function () {
    var res = store.addBook({
      title: this.data.newTitle, author: this.data.newAuthor, isbn: this.data.newIsbn,
      publisher: this.data.newPublisher, subject: this.data.newSubject
    });
    if (res.error) {
      wx.showToast({ title: res.message || '新增失败', icon: 'none' });
      return;
    }
    wx.showToast({ title: '书目已新增', icon: 'success' });
    this.setData({ showAddBook: false, newTitle: '', newAuthor: '', newIsbn: '', newPublisher: '', newSubject: '' });
    this.refresh();
  },

  openCopyForm: function (e) {
    var bookId = e.currentTarget.dataset.bookid || this.data.copyBookId;
    var copyId = e.currentTarget.dataset.copyid || '';
    var idx = 0;
    if (copyId) {
      var books = store.getState().books;
      for (var i = 0; i < books.length; i++) {
        if (books[i].id !== bookId) continue;
        for (var j = 0; j < books[i].copies.length; j++) {
          if (books[i].copies[j].id !== copyId) continue;
          var c = books[i].copies[j];
          idx = Math.max(0, this.data.statusKeys.indexOf(c.status));
          this.setData({ copyBarcode: c.id, copyLocation: c.location, copyCallNo: c.callNo });
        }
      }
    } else {
      this.setData({ copyBarcode: '', copyLocation: '中心馆 · 三层', copyCallNo: '' });
    }
    this.setData({ showCopyForm: true, copyBookId: bookId, editCopyId: copyId, statusIndex: idx });
  },

  closeCopyForm: function () { this.setData({ showCopyForm: false }); },

  onSaveCopy: function () {
    var res;
    if (this.data.editCopyId) {
      res = store.updateCopy(this.data.copyBookId, this.data.editCopyId, {
        location: this.data.copyLocation, callNo: this.data.copyCallNo,
        status: this.data.statusKeys[this.data.statusIndex]
      });
    } else {
      res = store.addCopy(this.data.copyBookId, {
        barcode: this.data.copyBarcode, location: this.data.copyLocation,
        callNo: this.data.copyCallNo, status: this.data.statusKeys[this.data.statusIndex]
      });
    }
    if (res.error) {
      wx.showToast({ title: res.message || '保存失败', icon: 'none' });
      return;
    }
    wx.showToast({ title: this.data.editCopyId ? '副本已维护' : '副本已新增', icon: 'success' });
    this.setData({ showCopyForm: false });
    this.refresh();
  }
});
