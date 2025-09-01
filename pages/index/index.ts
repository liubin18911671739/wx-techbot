// pages/index/index.ts
const app = getApp()

Page({
  data: {
    // 用户信息
    userInfo: null,
    // 学习概览数据
    studyOverview: {
      todayStudyTime: 0, // 今日学习时长（分钟）
      weekProgress: 0, // 本周学习进度（百分比）
      completedHomework: 0 // 完成作业数量
    },
    // 今日课程列表
    todayCourses: [],
    // 作业提醒列表
    homeworkReminders: [],
    // 页面加载状态
    loading: true
  },

  onLoad() {
    // 检查登录状态
    this.checkLogin()
  },

  onShow() {
    // 每次显示页面时刷新数据
    if (this.data.userInfo) {
      this.loadData()
    }
  },

  // 检查登录状态
  checkLogin() {
    if (app.globalData.isLoggedIn) {
      this.setData({
        userInfo: app.globalData.userInfo
      })
      this.loadData()
    } else {
      // 未登录，尝试登录
      app.login((success) => {
        if (success) {
          this.setData({
            userInfo: app.globalData.userInfo
          })
          this.loadData()
        } else {
          this.setData({
            loading: false
          })
        }
      })
    }
  },

  // 加载页面数据
  loadData() {
    this.setData({
      loading: true
    })

    // 并行请求多个数据
    Promise.all([
      this.getStudyOverview(),
      this.getTodayCourses(),
      this.getHomeworkReminders()
    ]).then(() => {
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

  // 获取学习概览数据
  getStudyOverview() {
    return new Promise((resolve, reject) => {
      // 从云开发获取学习概览数据
      wx.cloud.callFunction({
        name: 'getStudyOverview',
        data: {
          openid: app.globalData.openid
        },
        success: res => {
          if (res.result && res.result.code === 0) {
            this.setData({
              'studyOverview.todayStudyTime': res.result.data.todayStudyTime || 0,
              'studyOverview.weekProgress': res.result.data.weekProgress || 0,
              'studyOverview.completedHomework': res.result.data.completedHomework || 0
            })
            resolve(res.result.data)
          } else {
            reject(new Error(res.result?.message || '获取学习概览数据失败'))
          }
        },
        fail: err => {
          console.error('获取学习概览数据失败', err)
          reject(err)
        }
      })
    })
  },

  // 获取今日课程列表
  getTodayCourses() {
    return new Promise((resolve, reject) => {
      // 从云开发获取今日课程列表
      wx.cloud.callFunction({
        name: 'getTodayCourses',
        data: {
          openid: app.globalData.openid
        },
        success: res => {
          if (res.result && res.result.code === 0) {
            this.setData({
              todayCourses: res.result.data || []
            })
            resolve(res.result.data)
          } else {
            reject(new Error(res.result?.message || '获取今日课程列表失败'))
          }
        },
        fail: err => {
          console.error('获取今日课程列表失败', err)
          reject(err)
        }
      })
    })
  },

  // 获取作业提醒列表
  getHomeworkReminders() {
    return new Promise((resolve, reject) => {
      // 从云开发获取作业提醒列表
      wx.cloud.callFunction({
        name: 'getHomeworkReminders',
        data: {
          openid: app.globalData.openid
        },
        success: res => {
          if (res.result && res.result.code === 0) {
            this.setData({
              homeworkReminders: res.result.data || []
            })
            resolve(res.result.data)
          } else {
            reject(new Error(res.result?.message || '获取作业提醒列表失败'))
          }
        },
        fail: err => {
          console.error('获取作业提醒列表失败', err)
          reject(err)
        }
      })
    })
  },

  // 跳转到课程详情页
  navigateToCourseDetail(e: any) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/course-detail/course-detail?id=${id}`
    })
  },

  // 跳转到作业详情页
  navigateToHomeworkDetail(e: any) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/homework-detail/homework-detail?id=${id}`
    })
  },

  // 跳转到课程页面
  navigateToCourses() {
    wx.switchTab({
      url: '/pages/courses/courses'
    })
  },

  // 跳转到作业页面
  navigateToHomework() {
    wx.switchTab({
      url: '/pages/homework/homework'
    })
  },

  // 跳转到答疑页面
  navigateToQA() {
    wx.switchTab({
      url: '/pages/qa/qa'
    })
  },

  // 跳转到学习统计页面
  navigateToStudyStats() {
    wx.navigateTo({
      url: '/pages/study-stats/study-stats'
    })
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadData().then(() => {
      wx.stopPullDownRefresh()
    }).catch(() => {
      wx.stopPullDownRefresh()
    })
  },

  // 分享
  onShareAppMessage() {
    return {
      title: '学习助手 - 让学习更高效',
      path: '/pages/index/index'
    }
  }
})