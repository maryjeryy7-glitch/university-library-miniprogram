var store = require('../../utils/store.js');
var permission = require('../../utils/permission.js');

Page({
  data: {
    logs: [],
    total: 0,
    denied: 0,
    filter: '全部',
    filters: ['全部', '成功', '拒绝', '失败'],
    roleText: ''
  },

  onShow: function () {
    if (!permission.guard('audit.view')) return;
    this.setData({ roleText: permission.current().text });
    this.applyFilter('全部');
  },

  applyFilter: function (filter) {
    var all = store.getAuditLogs();
    var denied = 0;
    for (var i = 0; i < all.length; i++) {
      if (all[i].result === '拒绝') denied++;
    }
    var list = [];
    for (var j = 0; j < all.length; j++) {
      if (filter === '全部' || all[j].result === filter) {
        var v = all[j];
        v.resultClass = v.result === '成功' ? 'tag-ok' : (v.result === '拒绝' ? 'tag-busy' : 'tag-reserve');
        list.push(v);
      }
    }
    this.setData({ logs: list, total: all.length, denied: denied, filter: filter });
  },

  onFilter: function (e) {
    this.applyFilter(e.currentTarget.dataset.value);
  }
});
