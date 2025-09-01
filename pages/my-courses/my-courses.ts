// pages/my-courses/my-courses.ts
Page({
  data: {
    // 课程列表
    courseList: [],
    // 页面加载状态
    loading: true,
    // 是否为空
    isEmpty: false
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

    // 获取我的课程列表
    this.getMyCourses().then(() => {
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

  // 获取我的课程列表
  getMyCourses() {
    return new Promise((resolve, reject) => {
      const app = getApp() as any
      // 从云开发获取我的课程列表
      wx.cloud.callFunction({
        name: 'getMyCourses',
        data: {
          openid: app.globalData.openid
        },
        success: res => {
          if (res.result && res.result.code === 0) {
            this.setData({
              courseList: res.result.data || [],
              isEmpty: res.result.data && res.result.data.length === 0
            })
            resolve(res.result.data)
          } else {
            reject(new Error(res.result?.message || '获取课程列表失败'))
          }
        },
        fail: err => {
          console.error('获取课程列表失败', err)
          reject(err)
        }
      })
    })
  },

  // 跳转到课程详情
  navigateToCourseDetail(e: any) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/course-detail/course-detail?id=${id}`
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