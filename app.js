try {
  require('@tencent-ai/workbuddy-analytics').init({ applicationId: '__WORKBUDDY_APPLICATION_ID__' });
} catch (_) {}

App({
  globalData: {
    appName: '大学图书馆'
  },

  onLaunch() {
    const store = require('./utils/store.js');
    store.initState();
    // 架构「定时任务触发状态迁移，结果通过消息通知服务推送」
    try { store.runScheduledTasks(); } catch (_) {}
  }
});
