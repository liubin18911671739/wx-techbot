// pages/settings/settings.ts
Page({
  data: {
    // 设置项列表
    settingList: [
      {
        id: 'notification',
        title: '通知设置',
        icon: '/images/icon-notification.png',
        url: '/pages/notification-settings/notification-settings'
      },
      {
        id: 'privacy',
        title: '隐私设置',
        icon: '/images/icon-privacy.png',
        url: '/pages/privacy-settings/privacy-settings'
      },
      {
        id: 'about',
        title: '关于我们',
        icon: '/images/icon-about.png',
        url: '/pages/about/about'
      },
      {
        id: 'feedback',
        title: '意见反馈',
        icon: '/images/icon-feedback.png',
        url: '/pages/feedback/feedback'
      }
    ]
  },

  onLoad() {
    // 页面加载时的逻辑
  },

  // 跳转到设置页面
  navigateToSetting(e: any) {
    const { url } = e.currentTarget.dataset
    if (url) {
      wx.navigateTo({
        url
      })
    }
  },

  // 清除缓存
  clearCache() {
    wx.showModal({
      title: '提示',
      content: '确定要清除缓存吗？',
      success: res => {
        if (res.confirm) {
          wx.showLoading({
            title: '清除中...'
          })

          // 模拟清除缓存
          setTimeout(() => {
            wx.hideLoading()
            wx.showToast({
              title: '清除成功',
              icon: 'success'
            })
          }, 1500)
        }
      }
    })
  },

  // 检查更新
  checkUpdate() {
    wx.showLoading({
      title: '检查中...'
    })

    // 模拟检查更新
    setTimeout(() => {
      wx.hideLoading()
      wx.showModal({
        title: '检查更新',
        content: '当前已是最新版本',
        showCancel: false
      })
    }, 1500)
  }
})