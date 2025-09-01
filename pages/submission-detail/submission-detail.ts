// pages/submission-detail/submission-detail.ts
Page({
  data: {
    // 提交ID
    submissionId: '',
    // 提交详情
    submissionDetail: null,
    // 作业详情
    homeworkDetail: null,
    // 页面加载状态
    loading: true
  },

  onLoad(options) {
    // 获取提交ID
    const { id } = options
    if (id) {
      this.setData({
        submissionId: id
      })
      this.loadData()
    } else {
      wx.showToast({
        title: '提交ID不存在',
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

    // 并行请求提交详情和作业详情
    Promise.all([
      this.getSubmissionDetail(),
      this.getHomeworkDetail()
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

  // 获取提交详情
  getSubmissionDetail() {
    return new Promise((resolve, reject) => {
      // 从云开发获取提交详情
      wx.cloud.callFunction({
        name: 'getSubmissionDetail',
        data: {
          submissionId: this.data.submissionId
        },
        success: res => {
          if (res.result && res.result.code === 0) {
            this.setData({
              submissionDetail: res.result.data
            })
            resolve(res.result.data)
          } else {
            reject(new Error(res.result?.message || '获取提交详情失败'))
          }
        },
        fail: err => {
          console.error('获取提交详情失败', err)
          reject(err)
        }
      })
    })
  },

  // 获取作业详情
  getHomeworkDetail() {
    return new Promise((resolve, reject) => {
      if (!this.data.submissionDetail) {
        resolve(null)
        return
      }

      // 从云开发获取作业详情
      wx.cloud.callFunction({
        name: 'getHomeworkDetail',
        data: {
          homeworkId: this.data.submissionDetail.homeworkId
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

  // 下载附件
  downloadAttachment(e: any) {
    const { url, name } = e.currentTarget.dataset
    wx.showLoading({
      title: '下载中...'
    })

    wx.cloud.downloadFile({
      fileID: url,
      success: res => {
        wx.hideLoading()
        // 打开文档
        wx.openDocument({
          filePath: res.tempFilePath,
          success: () => {
            console.log('打开文档成功')
          },
          fail: err => {
            console.error('打开文档失败', err)
            wx.showToast({
              title: '打开文档失败',
              icon: 'none'
            })
          }
        })
      },
      fail: err => {
        wx.hideLoading()
        console.error('下载文件失败', err)
        wx.showToast({
          title: '下载文件失败',
          icon: 'none'
        })
      }
    })
  },

  // 返回作业详情
  navigateToHomeworkDetail() {
    wx.navigateBack()
  }
})