// pages/course-study/course-study.ts
Page({
  data: {
    // 课程ID
    courseId: '',
    // 章节ID
    chapterId: '',
    // 课程信息
    courseInfo: null,
    // 章节信息
    chapterInfo: null,
    // 章节内容
    chapterContent: null,
    // 上一章ID
    prevChapterId: '',
    // 下一章ID
    nextChapterId: '',
    // 页面加载状态
    loading: true,
    // 学习进度
    studyProgress: 0,
    // 是否已学习完成
    isCompleted: false
  },

  onLoad(options) {
    // 获取课程ID和章节ID
    const { courseId, chapterId } = options
    if (courseId && chapterId) {
      this.setData({
        courseId,
        chapterId
      })
      this.loadData()
    } else {
      wx.showToast({
        title: '参数错误',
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

    // 并行请求课程信息、章节信息和章节内容
    Promise.all([
      this.getCourseInfo(),
      this.getChapterInfo(),
      this.getChapterContent()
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

  // 获取课程信息
  getCourseInfo() {
    return new Promise((resolve, reject) => {
      // 从云开发获取课程信息
      wx.cloud.callFunction({
        name: 'getCourseInfo',
        data: {
          courseId: this.data.courseId
        },
        success: res => {
          if (res.result && res.result.code === 0) {
            this.setData({
              courseInfo: res.result.data
            })
            resolve(res.result.data)
          } else {
            reject(new Error(res.result?.message || '获取课程信息失败'))
          }
        },
        fail: err => {
          console.error('获取课程信息失败', err)
          reject(err)
        }
      })
    })
  },

  // 获取章节信息
  getChapterInfo() {
    return new Promise((resolve, reject) => {
      // 从云开发获取章节信息
      wx.cloud.callFunction({
        name: 'getChapterInfo',
        data: {
          chapterId: this.data.chapterId
        },
        success: res => {
          if (res.result && res.result.code === 0) {
            const chapterInfo = res.result.data
            this.setData({
              chapterInfo,
              prevChapterId: chapterInfo.prevChapterId || '',
              nextChapterId: chapterInfo.nextChapterId || '',
              isCompleted: chapterInfo.isCompleted || false
            })
            resolve(res.result.data)
          } else {
            reject(new Error(res.result?.message || '获取章节信息失败'))
          }
        },
        fail: err => {
          console.error('获取章节信息失败', err)
          reject(err)
        }
      })
    })
  },

  // 获取章节内容
  getChapterContent() {
    return new Promise((resolve, reject) => {
      // 从云开发获取章节内容
      wx.cloud.callFunction({
        name: 'getChapterContent',
        data: {
          chapterId: this.data.chapterId
        },
        success: res => {
          if (res.result && res.result.code === 0) {
            this.setData({
              chapterContent: res.result.data,
              studyProgress: res.result.data.studyProgress || 0
            })
            resolve(res.result.data)
          } else {
            reject(new Error(res.result?.message || '获取章节内容失败'))
          }
        },
        fail: err => {
          console.error('获取章节内容失败', err)
          reject(err)
        }
      })
    })
  },

  // 更新学习进度
  updateStudyProgress() {
    const app = getApp() as any
    if (!app.globalData.isLoggedIn) {
      return
    }

    wx.cloud.callFunction({
      name: 'updateStudyProgress',
      data: {
        openid: app.globalData.openid,
        courseId: this.data.courseId,
        chapterId: this.data.chapterId,
        progress: 100
      },
      success: res => {
        if (res.result && res.result.code === 0) {
          this.setData({
            isCompleted: true
          })
          wx.showToast({
            title: '学习完成',
            icon: 'success'
          })
        }
      },
      fail: err => {
        console.error('更新学习进度失败', err)
      }
    })
  },

  // 跳转到上一章
  navigateToPrevChapter() {
    if (this.data.prevChapterId) {
      wx.redirectTo({
        url: `/pages/course-study/course-study?courseId=${this.data.courseId}&chapterId=${this.data.prevChapterId}`
      })
    } else {
      wx.showToast({
        title: '已经是第一章了',
        icon: 'none'
      })
    }
  },

  // 跳转到下一章
  navigateToNextChapter() {
    if (this.data.nextChapterId) {
      wx.redirectTo({
        url: `/pages/course-study/course-study?courseId=${this.data.courseId}&chapterId=${this.data.nextChapterId}`
      })
    } else {
      wx.showToast({
        title: '已经是最后一章了',
        icon: 'none'
      })
    }
  },

  // 返回课程详情
  navigateToCourseDetail() {
    wx.navigateBack()
  },

  // 完成学习
  completeStudy() {
    if (!this.data.isCompleted) {
      this.updateStudyProgress()
    } else {
      wx.showToast({
        title: '已经学习完成',
        icon: 'none'
      })
    }
  }
})