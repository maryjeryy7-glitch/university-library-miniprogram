var store = require('../../utils/store.js');
var permission = require('../../utils/permission.js');

Page({
  data: {
    messages: [],
    taskLogs: [],
    total: 0,
    unread: 0,
    roleText: '',
    readerOptions: [],
    targetIndex: 0,
    title: '',
    content: '',
    typeOptions: ['系统公告', '到期提醒', '到馆通知', '逾期提醒', '座位提醒'],
    typeIndex: 0
  },

  onLoad: function () {
    if (!permission.guardPage()) return;
  },

  onShow: function () {
    if (!permission.guard('notice.manage')) return;
    this.setData({ roleText: permission.current().text, readerOptions: [{ key: '全体', label: '全体人员' }].concat(store.readerOptions()) });
    this.refresh();
  },

  refresh: function () {
    var all = store.getMessages('');
    var logs = store.getTaskLogs();
    this.setData({ messages: all.slice(0, 50), taskLogs: logs.slice(0, 20), total: all.length, unread: store.getUnreadCount('') });
  },

  onTarget: function (e) { this.setData({ targetIndex: parseInt(e.detail.value, 10) }); },
  onType: function (e) { this.setData({ typeIndex: parseInt(e.detail.value, 10) }); },
  onTitle: function (e) { this.setData({ title: e.detail.value }); },
  onContent: function (e) { this.setData({ content: e.detail.value }); },

  onSend: function () {
    var target = this.data.readerOptions[this.data.targetIndex];
    var res = store.sendNotice(target ? target.key : '全体', this.data.title, this.data.content, this.data.typeOptions[this.data.typeIndex]);
    if (res.error) {
      wx.showToast({ title: res.message || '发送失败', icon: 'none' });
      return;
    }
    wx.showToast({ title: '已触达 ' + res.data.count + ' 人', icon: 'success' });
    this.setData({ title: '', content: '' });
    this.refresh();
  },

  onRunTasks: function () {
    var res = store.runScheduledTasks();
    var n = res.data.events.length;
    wx.showToast({ title: n ? ('执行 ' + n + ' 项状态迁移') : '暂无待处理事件', icon: n ? 'success' : 'none' });
    this.refresh();
  }
});
