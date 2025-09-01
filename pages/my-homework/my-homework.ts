// pages/my-homework/my-homework.ts
Page({
  data: {
    // 作业列表
    homeworkList: [],
    // 页面加载状态
    loading: true,
    // 是否为空
    isEmpty: false,
    // 当前选中的状态
    currentStatus: 'all'
  },

  onLoad() {
    this.loadData()
  },

  onShow() {
    // 每次显示页面时刷新数据
    this.loadData()
  },

  // 加载页面数据
  loadData() {
    const app = getApp() as any
    if (!app.globalData.isLoggedIn) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
      return
    }

    this.setData({
      loading: true
    })

    // 获取我的作业列表
    this.getMyHomework().then(() => {
      this.setData({
        loading: false
      })
    }).catch(err => {
      console.error('加载数据失败', err)
      this.setData({
        loading: false
      })
    })
  },

  // 获取我的作业列表
  getMyHomework() {
    return new Promise((resolve, reject) => {
      const app = getApp() as any
      // 从云开发获取我的作业列表
      wx.cloud.callFunction({
        name: 'getMyHomework',
        data: {
          openid: app.globalData.openid,
          status: this.data.currentStatus
        },
        success: res => {
          if (res.result && res.result.code === 0) {
            this.setData({
              homeworkList: res.result.data || [],
              isEmpty: res.result.data && res.result.data.length === 0
            })
            resolve(res.result.data)
          } else {
            reject(new Error(res.result?.message || '获取作业列表失败'))
          }
        },
        fail: err => {
          console.error('获取作业列表失败', err)
          reject(err)
        }
      })
    })
  },

  // 切换状态
  switchStatus(e: any) {
    const { status } = e.currentTarget.dataset
    this.setData({
      currentStatus: status
    })
    this.loadData()
  },

  // 跳转到作业详情
  navigateToHomeworkDetail(e: any) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/homework-detail/homework-detail?id=${id}`
    })
  },

  // 跳转到提交详情
  navigateToSubmissionDetail(e: any) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/submission-detail/submission-detail?id=${id}`
    })
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadData().then(() => {
      wx.stopPullDownRefresh()
    }).catch(() => {
      wx.stopPullDownRefresh()
    })
  }
})