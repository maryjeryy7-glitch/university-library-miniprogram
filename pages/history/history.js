var store = require('../../utils/store.js');

Page({
  data: {
    history: []
  },

  onShow: function () {
    this.setData({ history: store.getState().history });
  }
});
