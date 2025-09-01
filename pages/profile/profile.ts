// pages/profile/profile.ts
Page({
  data: {
    // 用户信息
    userInfo: null,
    // 是否已登录
    isLoggedIn: false,
    // 页面加载状态
    loading: true,
    // 功能列表
    functionList: [
      {
        id: 'my-courses',
        title: '我的课程',
        icon: '/images/icon-courses.png',
        url: '/pages/my-courses/my-courses'
      },
      {
        id: 'my-homework',
        title: '我的作业',
        icon: '/images/icon-homework.png',
        url: '/pages/my-homework/my-homework'
      },
      {
        id: 'my-questions',
        title: '我的问题',
        icon: '/images/icon-questions.png',
        url: '/pages/my-questions/my-questions'
      },
      {
        id: 'study-stats',
        title: '学习统计',
        icon: '/images/icon-stats.png',
        url: '/pages/study-stats/study-stats'
      },
      {
        id: 'settings',
        title: '设置',
        icon: '/images/icon-settings.png',
        url: '/pages/settings/settings'
      }
    ]
  },

  onLoad() {
    this.checkLoginStatus()
  },

  onShow() {
    // 每次显示页面时检查登录状态
    this.checkLoginStatus()
  },

  // 检查登录状态
  checkLoginStatus() {
    const app = getApp() as any
    this.setData({
      isLoggedIn: app.globalData.isLoggedIn,
      userInfo: app.globalData.userInfo
    })
    
    if (app.globalData.isLoggedIn) {
      this.setData({
        loading: false
      })
    } else {
      this.setData({
        loading: false
      })
    }
  },

  // 登录
  login() {
    wx.showLoading({
      title: '登录中...'
    })

    wx.login({
      success: res => {
        if (res.code) {
          // 获取用户信息
          wx.getUserProfile({
            desc: '用于完善会员资料',
            success: userRes => {
              // 调用云函数登录
              wx.cloud.callFunction({
                name: 'login',
                data: {
                  code: res.code,
                  userInfo: userRes.userInfo
                },
                success: loginRes => {
                  if (loginRes.result && loginRes.result.code === 0) {
                    const app = getApp() as any
                    app.globalData.isLoggedIn = true
                    app.globalData.userInfo = userRes.userInfo
                    app.globalData.openid = loginRes.result.data.openid
                    
                    this.setData({
                      isLoggedIn: true,
                      userInfo: userRes.userInfo
                    })
                    
                    wx.showToast({
                      title: '登录成功',
                      icon: 'success'
                    })
                  } else {
                    wx.showToast({
                      title: loginRes.result?.message || '登录失败',
                      icon: 'none'
                    })
                  }
                },
                fail: err => {
                  console.error('登录失败', err)
                  wx.showToast({
                    title: '登录失败',
                    icon: 'none'
                  })
                },
                complete: () => {
                  wx.hideLoading()
                }
              })
            },
            fail: err => {
              console.error('获取用户信息失败', err)
              wx.hideLoading()
              wx.showToast({
                title: '获取用户信息失败',
                icon: 'none'
              })
            }
          })
        } else {
          wx.hideLoading()
          wx.showToast({
            title: '登录失败',
            icon: 'none'
          })
        }
      },
      fail: err => {
        console.error('wx.login失败', err)
        wx.hideLoading()
        wx.showToast({
          title: '登录失败',
          icon: 'none'
        })
      }
    })
  },

  // 退出登录
  logout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: res => {
        if (res.confirm) {
          const app = getApp() as any
          app.globalData.isLoggedIn = false
          app.globalData.userInfo = null
          
          this.setData({
            isLoggedIn: false,
            userInfo: null
          })
          
          wx.showToast({
            title: '已退出登录',
            icon: 'success'
          })
        }
      }
    })
  },

  // 跳转到功能页面
  navigateToFunction(e: any) {
    const { url } = e.currentTarget.dataset
    if (url) {
      wx.navigateTo({
        url
      })
    }
  }
})