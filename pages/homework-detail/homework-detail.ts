// pages/homework-detail/homework-detail.ts
Page({
  data: {
    // 作业ID
    homeworkId: '',
    // 作业详情
    homeworkDetail: null,
    // 页面加载状态
    loading: true,
    // 是否已提交
    isSubmitted: false,
    // 提交记录
    submissionRecords: []
  },

  onLoad(options) {
    // 获取作业ID
    const { id } = options
    if (id) {
      this.setData({
        homeworkId: id
      })
      this.loadData()
    } else {
      wx.showToast({
        title: '作业ID不存在',
        icon: 'none'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }
  },

  // 加载页面数据
  loadData() {
    this.setData({
      loading: true
    })

    // 并行请求作业详情和提交记录
    Promise.all([
      this.getHomeworkDetail(),
      this.getSubmissionRecords()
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

  // 获取作业详情
  getHomeworkDetail() {
    return new Promise((resolve, reject) => {
      // 从云开发获取作业详情
      wx.cloud.callFunction({
        name: 'getHomeworkDetail',
        data: {
          homeworkId: this.data.homeworkId
        },
        success: res => {
          if (res.result && res.result.code === 0) {
            this.setData({
              homeworkDetail: res.result.data
            })
            resolve(res.result.data)
          } else {
            reject(new Error(res.result?.message || '获取作业详情失败'))
          }
        },
        fail: err => {
          console.error('获取作业详情失败', err)
          reject(err)
        }
      })
    })
  },

  // 获取提交记录
  getSubmissionRecords() {
    return new Promise((resolve, reject) => {
      const app = getApp() as any
      // 从云开发获取提交记录
      wx.cloud.callFunction({
        name: 'getSubmissionRecords',
        data: {
          homeworkId: this.data.homeworkId,
          openid: app.globalData.openid
        },
        success: res => {
          if (res.result && res.result.code === 0) {
            const records = res.result.data || []
            this.setData({
              submissionRecords: records,
              isSubmitted: records.length > 0
            })
            resolve(res.result.data)
          } else {
            reject(new Error(res.result?.message || '获取提交记录失败'))
          }
        },
        fail: err => {
          console.error('获取提交记录失败', err)
          reject(err)
        }
      })
    })
  },

  // 跳转到作业提交页面
  navigateToHomeworkSubmit() {
    wx.navigateTo({
      url: `/pages/homework-submit/homework-submit?id=${this.data.homeworkId}`
    })
  },

  // 查看提交详情
  viewSubmissionDetail(e: any) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/submission-detail/submission-detail?id=${id}`
    })
  },

  // 分享作业
  onShareAppMessage() {
    return {
      title: this.data.homeworkDetail ? this.data.homeworkDetail.title : '作业详情',
      path: `/pages/homework-detail/homework-detail?id=${this.data.homeworkId}`
    }
  }
})