// pages/course-detail/course-detail.ts
Page({
  data: {
    // 课程ID
    courseId: '',
    // 课程详情
    courseDetail: null,
    // 课程章节列表
    chapters: [],
    // 页面加载状态
    loading: true,
    // 是否已收藏
    isFavorite: false
  },

  onLoad(options) {
    // 获取课程ID
    const { id } = options
    if (id) {
      this.setData({
        courseId: id
      })
      this.loadData()
    } else {
      wx.showToast({
        title: '课程ID不存在',
        icon: 'none'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }
  },

  onShow() {
    // 每次显示页面时刷新收藏状态
    const app = getApp() as any
    if (this.data.courseId && app.globalData.isLoggedIn) {
      this.checkFavoriteStatus()
    }
  },

  // 加载页面数据
  loadData() {
    this.setData({
      loading: true
    })

    // 并行请求课程详情和章节列表
    Promise.all([
      this.getCourseDetail(),
      this.getChapters()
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

  // 获取课程详情
  getCourseDetail() {
    return new Promise((resolve, reject) => {
      // 从云开发获取课程详情
      wx.cloud.callFunction({
        name: 'getCourseDetail',
        data: {
          courseId: this.data.courseId
        },
        success: res => {
          if (res.result && res.result.code === 0) {
            this.setData({
              courseDetail: res.result.data
            })
            resolve(res.result.data)
          } else {
            reject(new Error(res.result?.message || '获取课程详情失败'))
          }
        },
        fail: err => {
          console.error('获取课程详情失败', err)
          reject(err)
        }
      })
    })
  },

  // 获取课程章节列表
  getChapters() {
    return new Promise((resolve, reject) => {
      // 从云开发获取课程章节列表
      wx.cloud.callFunction({
        name: 'getChapters',
        data: {
          courseId: this.data.courseId
        },
        success: res => {
          if (res.result && res.result.code === 0) {
            this.setData({
              chapters: res.result.data || []
            })
            resolve(res.result.data)
          } else {
            reject(new Error(res.result?.message || '获取课程章节列表失败'))
          }
        },
        fail: err => {
          console.error('获取课程章节列表失败', err)
          reject(err)
        }
      })
    })
  },

  // 检查收藏状态
  checkFavoriteStatus() {
    const app = getApp() as any
    wx.cloud.callFunction({
      name: 'checkFavoriteStatus',
      data: {
        openid: app.globalData.openid,
        courseId: this.data.courseId
      },
      success: res => {
        if (res.result && res.result.code === 0) {
          this.setData({
            isFavorite: res.result.data.isFavorite || false
          })
        }
      },
      fail: err => {
        console.error('检查收藏状态失败', err)
      }
    })
  },

  // 切换收藏状态
  toggleFavorite() {
    const app = getApp() as any
    if (!app.globalData.isLoggedIn) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      })
      return
    }

    const newFavoriteStatus = !this.data.isFavorite
    this.setData({
      isFavorite: newFavoriteStatus
    })

    wx.cloud.callFunction({
      name: 'toggleFavorite',
      data: {
        openid: app.globalData.openid,
        courseId: this.data.courseId,
        isFavorite: newFavoriteStatus
      },
      success: res => {
        if (res.result && res.result.code === 0) {
          wx.showToast({
            title: newFavoriteStatus ? '收藏成功' : '取消收藏成功',
            icon: 'success'
          })
        } else {
          this.setData({
            isFavorite: !newFavoriteStatus
          })
          wx.showToast({
            title: res.result?.message || '操作失败',
            icon: 'none'
          })
        }
      },
      fail: err => {
        console.error('切换收藏状态失败', err)
        this.setData({
          isFavorite: !newFavoriteStatus
        })
        wx.showToast({
          title: '操作失败',
          icon: 'none'
        })
      }
    })
  },

  // 跳转到课程学习页面
  navigateToCourseStudy(e: any) {
    const { chapterId } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/course-study/course-study?courseId=${this.data.courseId}&chapterId=${chapterId}`
    })
  },

  // 分享课程
  onShareAppMessage() {
    return {
      title: this.data.courseDetail ? this.data.courseDetail.name : '课程详情',
      path: `/pages/course-detail/course-detail?id=${this.data.courseId}`,
      imageUrl: this.data.courseDetail ? this.data.courseDetail.coverImage : ''
    }
  }
})