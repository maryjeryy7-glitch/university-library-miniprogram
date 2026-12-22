var store = require('../../utils/store.js');

Page({
  data: {
    keyword: '',
    locations: ['全部馆藏点', '中心馆', '东区分馆', '西区分馆'],
    statuses: ['全部', '可借', '已借出', '预约中'],
    sorts: ['默认排序', '索书号排序'],
    locationIndex: 0,
    statusIndex: 0,
    sortIndex: 0,
    results: []
  },

  onLoad: function (options) {
    this.setData({
      keyword: options.keyword ? decodeURIComponent(options.keyword) : '',
      statusIndex: options.status === '预约中' ? 3 : 0
    });
    this.applyFilters();
  },

  onShow: function () {
    this.applyFilters();
  },

  onKeywordInput: function (e) {
    this.setData({ keyword: e.detail.value });
  },

  onSearch: function () {
    this.applyFilters();
  },

  onLocationTap: function () {
    var next = (this.data.locationIndex + 1) % this.data.locations.length;
    this.setData({ locationIndex: next }, this.applyFilters);
  },

  onStatusTap: function () {
    var next = (this.data.statusIndex + 1) % this.data.statuses.length;
    this.setData({ statusIndex: next }, this.applyFilters);
  },

  onSortTap: function () {
    var next = (this.data.sortIndex + 1) % this.data.sorts.length;
    this.setData({ sortIndex: next }, this.applyFilters);
  },

  applyFilters: function () {
    var location = this.data.locations[this.data.locationIndex];
    var status = this.data.statuses[this.data.statusIndex];
    var results = store.searchBooks(this.data.keyword, location, status);
    for (var i = 0; i < results.length; i++) {
      results[i].actionText = results[i].available > 0 ? '查看详情' : '预约';
    }
    if (this.data.sortIndex === 1) {
      results.sort(function (a, b) {
        var ca = a.copies.length ? a.copies[0].callNo : '';
        var cb = b.copies.length ? b.copies[0].callNo : '';
        return ca > cb ? 1 : (ca < cb ? -1 : 0);
      });
    }
    this.setData({ results: results });
  },

  goDetail: function (e) {
    wx.navigateTo({ url: '/pages/detail/detail?id=' + e.currentTarget.dataset.id });
  }
});
