var store = require('../../utils/store.js');
var permission = require('../../utils/permission.js');

Page({
  data: {
    purchases: [],
    pending: 0,
    shelving: 0,
    bookCount: 0,
    roleText: '',
    showForm: false,
    pTitle: '', pAuthor: '', pPublisher: '', pSupplier: '', pQty: '1', pBudget: ''
  },

  onLoad: function () {
    if (!permission.guardPage()) return;
  },

  onShow: function () {
    if (!permission.guard('acquisition.manage')) return;
    this.setData({ roleText: permission.current().text });
    this.refresh();
  },

  refresh: function () {
    var list = store.getPurchases();
    var pending = 0;
    var shelving = 0;
    for (var i = 0; i < list.length; i++) {
      if (list[i].status === '待验收') pending++;
      if (list[i].status === '待上架') shelving++;
    }
    this.setData({
      purchases: list,
      pending: pending,
      shelving: shelving,
      bookCount: store.getState().books.length
    });
  },

  onAccept: function (e) {
    var res = store.acceptPurchase(e.currentTarget.dataset.id);
    wx.showToast({
      title: res.error ? (res.message || '验收失败') : '已生成 ' + res.data.qty + ' 条馆藏条码，待上架',
      icon: res.error ? 'none' : 'success'
    });
    this.refresh();
  },

  onShelve: function (e) {
    var res = store.shelvePurchase(e.currentTarget.dataset.id);
    wx.showToast({
      title: res.error ? (res.message || '上架失败') : '已上架 ' + res.data.count + ' 册',
      icon: res.error ? 'none' : 'success'
    });
    this.refresh();
  },

  toggleForm: function () { this.setData({ showForm: !this.data.showForm }); },
  onPTitle: function (e) { this.setData({ pTitle: e.detail.value }); },
  onPAuthor: function (e) { this.setData({ pAuthor: e.detail.value }); },
  onPPublisher: function (e) { this.setData({ pPublisher: e.detail.value }); },
  onPSupplier: function (e) { this.setData({ pSupplier: e.detail.value }); },
  onPQty: function (e) { this.setData({ pQty: e.detail.value }); },
  onPBudget: function (e) { this.setData({ pBudget: e.detail.value }); },

  onAdd: function () {
    var res = store.addPurchase({
      title: this.data.pTitle, author: this.data.pAuthor, publisher: this.data.pPublisher,
      supplier: this.data.pSupplier, qty: this.data.pQty, budget: this.data.pBudget
    });
    if (res.error) {
      wx.showToast({ title: res.message || '登记失败', icon: 'none' });
      return;
    }
    wx.showToast({ title: '采购批次已登记', icon: 'success' });
    this.setData({ showForm: false, pTitle: '', pAuthor: '', pPublisher: '', pSupplier: '', pQty: '1', pBudget: '' });
    this.refresh();
  }
});
