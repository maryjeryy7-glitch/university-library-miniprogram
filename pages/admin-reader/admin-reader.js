var store = require('../../utils/store.js');
var roles = require('../../utils/roles.js');
var permission = require('../../utils/permission.js');

Page({
  data: {
    readers: [],
    keyword: '',
    total: 0,
    normal: 0,
    roleText: '',
    roleOptions: [],
    roleKeys: [],
    // 表单
    showForm: false,
    editing: false,
    formAccount: '',
    formName: '',
    formType: '本科生',
    formDept: '',
    formMaxBooks: '10',
    formLoanDays: '30',
    formRoleIndex: 0,
    typeOptions: ['本科生', '研究生', '教师', '馆员', '管理员'],
    // 批量导入
    importText: '',
    showImport: false
  },

  onLoad: function () {
    if (!permission.guardPage()) return;
  },

  onShow: function () {
    if (!permission.guard('reader.manage')) return;
    var list = roles.listRoles();
    var labels = [];
    var keys = [];
    for (var i = 0; i < list.length; i++) { labels.push(list[i].short); keys.push(list[i].key); }
    this.setData({ roleText: permission.current().text, roleOptions: labels, roleKeys: keys });
    this.refresh();
  },

  refresh: function () {
    var all = store.getReaders();
    var kw = (this.data.keyword || '').trim().toLowerCase();
    var views = [];
    var normal = 0;
    for (var i = 0; i < all.length; i++) {
      var r = all[i];
      if (r.status === '正常') normal++;
      if (kw && (r.account + r.name + r.dept + r.type).toLowerCase().indexOf(kw) === -1) continue;
      views.push({
        id: r.id, account: r.account, name: r.name, type: r.type, dept: r.dept,
        cardNo: r.cardNo, role: r.role, roleText: roles.roleText(r.role),
        status: r.status, maxBooks: r.maxBooks, loanDays: r.loanDays,
        validUntil: r.validUntil,
        statusClass: r.status === '正常' ? 'tag-ok' : 'tag-busy'
      });
    }
    this.setData({ readers: views, total: all.length, normal: normal });
  },

  onKeywordInput: function (e) { this.setData({ keyword: e.detail.value }); this.refresh(); },
  onFormAccount: function (e) { this.setData({ formAccount: e.detail.value }); },
  onFormName: function (e) { this.setData({ formName: e.detail.value }); },
  onFormDept: function (e) { this.setData({ formDept: e.detail.value }); },
  onFormMaxBooks: function (e) { this.setData({ formMaxBooks: e.detail.value }); },
  onFormLoanDays: function (e) { this.setData({ formLoanDays: e.detail.value }); },
  onFormRole: function (e) { this.setData({ formRoleIndex: parseInt(e.detail.value, 10) }); },
  onFormType: function (e) { this.setData({ formType: this.data.typeOptions[parseInt(e.detail.value, 10)] }); },
  onImportInput: function (e) { this.setData({ importText: e.detail.value }); },

  openAdd: function () {
    this.setData({
      showForm: true, editing: false,
      formAccount: '', formName: '', formType: '本科生', formDept: '',
      formMaxBooks: '10', formLoanDays: '30', formRoleIndex: 0
    });
  },

  openEdit: function (e) {
    var account = e.currentTarget.dataset.account;
    var r = store.getReader(account);
    if (!r) return;
    this.setData({
      showForm: true, editing: true,
      formAccount: r.account, formName: r.name, formType: r.type, formDept: r.dept,
      formMaxBooks: String(r.maxBooks), formLoanDays: String(r.loanDays),
      formRoleIndex: Math.max(0, this.data.roleKeys.indexOf(r.role))
    });
  },

  closeForm: function () { this.setData({ showForm: false }); },

  onSave: function () {
    var fields = {
      account: this.data.formAccount, name: this.data.formName,
      type: this.data.formType, dept: this.data.formDept,
      maxBooks: this.data.formMaxBooks, loanDays: this.data.formLoanDays,
      role: this.data.roleKeys[this.data.formRoleIndex]
    };
    var res = this.data.editing ? store.updateReader(fields.account, fields) : store.addReader(fields);
    if (res.error) {
      wx.showToast({ title: res.message || '保存失败', icon: 'none' });
      return;
    }
    wx.showToast({ title: this.data.editing ? '档案已更新' : '人员已录入', icon: 'success' });
    this.setData({ showForm: false });
    this.refresh();
  },

  onStatus: function (e) {
    var account = e.currentTarget.dataset.account;
    var status = e.currentTarget.dataset.status;
    var self = this;
    wx.showModal({
      title: '变更账户状态', content: '确认将 ' + account + ' 设为「' + status + '」？',
      success: function (r) {
        if (!r.confirm) return;
        var res = store.setReaderStatus(account, status);
        wx.showToast({ title: res.error ? (res.message || '操作失败') : '状态已更新', icon: res.error ? 'none' : 'success' });
        self.refresh();
      }
    });
  },

  onIssueCard: function (e) {
    var res = store.issueCard(e.currentTarget.dataset.account);
    wx.showToast({ title: res.error ? (res.message || '操作失败') : '借书证已发放', icon: res.error ? 'none' : 'success' });
    this.refresh();
  },

  toggleImport: function () { this.setData({ showImport: !this.data.showImport }); },

  onImport: function () {
    var res = store.importReaders(this.data.importText);
    if (res.error) {
      wx.showToast({ title: res.message || '导入失败', icon: 'none' });
      return;
    }
    wx.showToast({ title: '导入 ' + res.data.added + ' 人，跳过 ' + res.data.skipped + ' 行', icon: 'success' });
    this.setData({ importText: '', showImport: false });
    this.refresh();
  }
});
