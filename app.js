// app.js
// Debug configuration: set to true to bypass auth for front-end debugging
const DEBUG_DISABLE_AUTH = true;

// Stub user used when DEBUG_DISABLE_AUTH is true
const DEBUG_STUB = {
  openid: 'debug-openid-12345',
  userInfo: {
    nickName: '调试用户',
    avatarUrl: '/images/avatar-default.png',
    gender: 0,
    country: 'CN',
    province: 'Beijing',
    city: 'Beijing'
  }
}

App({
  onLaunch: function () {
    // 初始化云开发
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
    } else {
      wx.cloud.init({
        traceUser: true,
        env: 'your-env-id' // 替换为你的云环境ID
      })
    }

    // 获取系统信息
    this.getSystemInfo();

    // 若开启调试免认证，直接注入调试用户并跳过登录流程
    if (DEBUG_DISABLE_AUTH) {
      this.globalData.openid = DEBUG_STUB.openid;
      this.globalData.userInfo = DEBUG_STUB.userInfo;
      this.globalData.isLoggedIn = true;
    } else {
      // 检查登录状态与用户信息
      this.checkLoginStatus();
      this.getUserInfo();
    }
  },

  // 获取系统信息
  getSystemInfo: function() {
    wx.getSystemInfo({
      success: res => {
        this.globalData.systemInfo = res;
        // 设置状态栏高度
        this.globalData.statusBarHeight = res.statusBarHeight;
        // 设置导航栏高度
        this.globalData.navigationBarHeight = 44;
        // 设置胶囊按钮位置信息
        if (res.platform === 'android') {
          this.globalData.menuButtonHeight = 32;
        } else {
          this.globalData.menuButtonHeight = 32;
        }
      }
    });
  },

  // 检查登录状态
  checkLoginStatus: function() {
    if (DEBUG_DISABLE_AUTH) {
      this.globalData.isLoggedIn = true;
      return true;
    }
    const openid = wx.getStorageSync('openid');
    if (openid) {
      this.globalData.openid = openid;
      this.globalData.isLoggedIn = true;
      return true;
    } else {
      this.globalData.isLoggedIn = false;
      return false;
    }
  },

  // 获取用户信息
  getUserInfo: function() {
    if (DEBUG_DISABLE_AUTH) {
      this.globalData.userInfo = DEBUG_STUB.userInfo;
      return;
    }
    if (!this.globalData.isLoggedIn) return;
    
    // 从本地存储获取用户信息
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.globalData.userInfo = userInfo;
    }
  },

  // 登录
  login: function(callback) {
    if (DEBUG_DISABLE_AUTH) {
      this.globalData.isLoggedIn = true;
      this.globalData.openid = DEBUG_STUB.openid;
      this.globalData.userInfo = DEBUG_STUB.userInfo;
      callback && callback(true);
      return;
    }
    if (this.globalData.isLoggedIn) {
      callback && callback(true);
      return;
    }

    wx.showLoading({
      title: '登录中...'
    });

    wx.login({
      success: res => {
        if (res.code) {
          // 调用云函数获取openid
          wx.cloud.callFunction({
            name: 'login',
            data: {},
            success: res => {
              const openid = res.result.openid;
              // 保存openid到本地存储
              wx.setStorageSync('openid', openid);
              // 更新全局数据
              this.globalData.openid = openid;
              this.globalData.isLoggedIn = true;
              
              wx.hideLoading();
              callback && callback(true);
            },
            fail: err => {
              console.error('[云函数] [login] 调用失败', err);
              wx.hideLoading();
              callback && callback(false);
            }
          });
        } else {
          wx.hideLoading();
          callback && callback(false);
        }
      },
      fail: () => {
        wx.hideLoading();
        callback && callback(false);
      }
    });
  },

  // 退出登录
  logout: function() {
    if (DEBUG_DISABLE_AUTH) {
      // 在免认证调试模式下，保持调试用户，提示即可
      wx.showToast({ title: '调试模式，忽略退出', icon: 'none' });
      return;
    }
    // 清除本地存储
    wx.removeStorageSync('openid');
    wx.removeStorageSync('userInfo');
    // 更新全局数据
    this.globalData.openid = '';
    this.globalData.userInfo = null;
    this.globalData.isLoggedIn = false;
  },

  // 保存用户信息
  saveUserInfo: function(userInfo) {
    // 保存到本地存储
    wx.setStorageSync('userInfo', userInfo);
    // 更新全局数据
    this.globalData.userInfo = userInfo;
  },

  // 全局数据
  globalData: {
    openid: '',
    userInfo: null,
    isLoggedIn: false,
    systemInfo: null,
    statusBarHeight: 0,
    navigationBarHeight: 0,
    menuButtonHeight: 0
  }
})
