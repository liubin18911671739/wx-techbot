// pages/study-stats/study-stats.ts
Page({
  data: {
    // 学习统计数据
    studyStats: {
      totalStudyTime: 0, // 总学习时长（分钟）
      totalCourses: 0, // 总课程数
      completedCourses: 0, // 已完成课程数
      totalHomework: 0, // 总作业数
      completedHomework: 0, // 已完成作业数
      studyDays: 0, // 学习天数
      averageStudyTime: 0 // 平均学习时长（分钟）
    },
    // 每日学习时长数据
    dailyStudyTime: [],
    // 课程学习进度数据
    courseProgress: [],
    // 页面加载状态
    loading: true,
    // 当前选中的统计类型
    currentTab: 'overview'
  },

  onLoad() {
    this.loadData()
  },

  // 加载页面数据
  loadData() {
    this.setData({
      loading: true
    })

    // 并行请求学习统计数据、每日学习时长数据和课程学习进度数据
    Promise.all([
      this.getStudyStats(),
      this.getDailyStudyTime(),
      this.getCourseProgress()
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

  // 获取学习统计数据
  getStudyStats() {
    return new Promise((resolve, reject) => {
      const app = getApp() as any
      // 从云开发获取学习统计数据
      wx.cloud.callFunction({
        name: 'getStudyStats',
        data: {
          openid: app.globalData.openid
        },
        success: res => {
          if (res.result && res.result.code === 0) {
            this.setData({
              'studyStats.totalStudyTime': res.result.data.totalStudyTime || 0,
              'studyStats.totalCourses': res.result.data.totalCourses || 0,
              'studyStats.completedCourses': res.result.data.completedCourses || 0,
              'studyStats.totalHomework': res.result.data.totalHomework || 0,
              'studyStats.completedHomework': res.result.data.completedHomework || 0,
              'studyStats.studyDays': res.result.data.studyDays || 0,
              'studyStats.averageStudyTime': res.result.data.averageStudyTime || 0
            })
            resolve(res.result.data)
          } else {
            reject(new Error(res.result?.message || '获取学习统计数据失败'))
          }
        },
        fail: err => {
          console.error('获取学习统计数据失败', err)
          reject(err)
        }
      })
    })
  },

  // 获取每日学习时长数据
  getDailyStudyTime() {
    return new Promise((resolve, reject) => {
      const app = getApp() as any
      // 从云开发获取每日学习时长数据
      wx.cloud.callFunction({
        name: 'getDailyStudyTime',
        data: {
          openid: app.globalData.openid
        },
        success: res => {
          if (res.result && res.result.code === 0) {
            this.setData({
              dailyStudyTime: res.result.data || []
            })
            resolve(res.result.data)
          } else {
            reject(new Error(res.result?.message || '获取每日学习时长数据失败'))
          }
        },
        fail: err => {
          console.error('获取每日学习时长数据失败', err)
          reject(err)
        }
      })
    })
  },

  // 获取课程学习进度数据
  getCourseProgress() {
    return new Promise((resolve, reject) => {
      const app = getApp() as any
      // 从云开发获取课程学习进度数据
      wx.cloud.callFunction({
        name: 'getCourseProgress',
        data: {
          openid: app.globalData.openid
        },
        success: res => {
          if (res.result && res.result.code === 0) {
            this.setData({
              courseProgress: res.result.data || []
            })
            resolve(res.result.data)
          } else {
            reject(new Error(res.result?.message || '获取课程学习进度数据失败'))
          }
        },
        fail: err => {
          console.error('获取课程学习进度数据失败', err)
          reject(err)
        }
      })
    })
  },

  // 切换标签页
  switchTab(e: any) {
    const { tab } = e.currentTarget.dataset
    this.setData({
      currentTab: tab
    })
  },

  // 格式化学习时长
  formatStudyTime(minutes: number) {
    if (minutes < 60) {
      return `${minutes}分钟`
    } else {
      const hours = Math.floor(minutes / 60)
      const mins = minutes % 60
      return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
    }
  },

  // 分享学习统计
  onShareAppMessage() {
    return {
      title: '我的学习统计',
      path: '/pages/study-stats/study-stats'
    }
  }
})