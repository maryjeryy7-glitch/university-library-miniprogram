var store = require('../../utils/store.js');
var permission = require('../../utils/permission.js');

Page({
  data: {
    fines: [],
    pending: 0,
    overdueLoans: [],
    roleText: '',
    showForm: false,
    readerOptions: [],
    readerIndex: 0,
    fTitle: '', fTypeIndex: 0, fDays: '0', fAmount: '0',
    typeOptions: ['逾期', '遗失', '损坏'],
    bookOptions: []
  },

  onLoad: function () {
    if (!permission.guardPage()) return;
  },

  onShow: function () {
    if (!permission.guard('fine.manage')) return;
    var readers = store.getReaders();
    var opts = [];
    for (var i = 0; i < readers.length; i++) {
      if (readers[i].role === 'reader') opts.push({ key: readers[i].account, label: readers[i].name + '（' + readers[i].account + '）' });
    }
    var loans = store.getState().loans;
    var books = [];
    for (var j = 0; j < loans.length; j++) books.push({ key: loans[j].id, label: loans[j].title });
    this.setData({ roleText: permission.current().text, readerOptions: opts, bookOptions: books });
    this.refresh();
  },

  refresh: function () {
    var list = store.getFines();
    var pending = 0;
    var views = [];
    for (var i = 0; i < list.length; i++) {
      var f = list[i];
      if (f.status === '待处理') pending++;
      views.push({
        id: f.id, title: f.title, reader: f.reader, type: f.type,
        days: f.days, amount: f.amount, status: f.status,
        createdAt: f.createdAt || '', channel: f.channel || '校园缴费渠道',
        metaText: f.type === '逾期' ? ('逾期 ' + f.days + ' 天') : ('赔偿 ¥' + f.amount)
      });
    }
    this.setData({ fines: views, pending: pending, overdueLoans: store.getOverdueLoans() });
  },

  onSettle: function (e) {
    var id = e.currentTarget.dataset.id;
    var action = e.currentTarget.dataset.action;
    var res = store.settleFine(id, action);
    wx.showToast({ title: res.error ? (res.message || '操作失败') : '已登记 ' + action, icon: res.error ? 'none' : 'success' });
    this.refresh();
  },

  toggleForm: function () { this.setData({ showForm: !this.data.showForm }); },
  onReader: function (e) { this.setData({ readerIndex: parseInt(e.detail.value, 10) }); },
  onType: function (e) { this.setData({ fTypeIndex: parseInt(e.detail.value, 10) }); },
  onFTitle: function (e) { this.setData({ fTitle: e.detail.value }); },
  onFDays: function (e) { this.setData({ fDays: e.detail.value }); },
  onFAmount: function (e) { this.setData({ fAmount: e.detail.value }); },
  onBook: function (e) {
    var idx = parseInt(e.detail.value, 10);
    this.setData({ fTitle: this.data.bookOptions[idx].label });
  },

  onAdd: function () {
    var reader = this.data.readerOptions[this.data.readerIndex];
    var res = store.addFine({
      account: reader ? reader.key : '',
      title: this.data.fTitle,
      type: this.data.typeOptions[this.data.fTypeIndex],
      days: this.data.fDays,
      amount: this.data.fAmount
    });
    if (res.error) {
      wx.showToast({ title: res.message || '登记失败', icon: 'none' });
      return;
    }
    wx.showToast({ title: '待缴记录已生成', icon: 'success' });
    this.setData({ showForm: false, fTitle: '', fDays: '0', fAmount: '0' });
    this.refresh();
  },

  onAutoOverdue: function (e) {
    var idx = parseInt(e.currentTarget.dataset.index, 10);
    var loan = this.data.overdueLoans[idx];
    if (!loan) return;
    var res = store.addFine({
      account: '', title: loan.title, type: '逾期',
      days: loan.days, amount: loan.amount
    });
    wx.showToast({ title: res.error ? (res.message || '生成失败') : '已生成待缴记录', icon: res.error ? 'none' : 'success' });
    this.refresh();
  }
});
