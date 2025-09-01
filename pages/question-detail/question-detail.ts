// pages/question-detail/question-detail.ts
Page({
  data: {
    // 问题ID
    questionId: '',
    // 问题详情
    questionDetail: null,
    // 回答列表
    answers: [],
    // 页面加载状态
    loading: true,
    // 是否已点赞
    isLiked: false,
    // 点赞数量
    likeCount: 0,
    // 回答内容
    answerContent: '',
    // 是否正在提交回答
    submitting: false
  },

  onLoad(options) {
    // 获取问题ID
    const { id } = options
    if (id) {
      this.setData({
        questionId: id
      })
      this.loadData()
    } else {
      wx.showToast({
        title: '问题ID不存在',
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

    // 并行请求问题详情和回答列表
    Promise.all([
      this.getQuestionDetail(),
      this.getAnswers()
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

  // 获取问题详情
  getQuestionDetail() {
    return new Promise((resolve, reject) => {
      // 从云开发获取问题详情
      wx.cloud.callFunction({
        name: 'getQuestionDetail',
        data: {
          questionId: this.data.questionId
        },
        success: res => {
          if (res.result && res.result.code === 0) {
            this.setData({
              questionDetail: res.result.data,
              isLiked: res.result.data.isLiked || false,
              likeCount: res.result.data.likeCount || 0
            })
            resolve(res.result.data)
          } else {
            reject(new Error(res.result?.message || '获取问题详情失败'))
          }
        },
        fail: err => {
          console.error('获取问题详情失败', err)
          reject(err)
        }
      })
    })
  },

  // 获取回答列表
  getAnswers() {
    return new Promise((resolve, reject) => {
      // 从云开发获取回答列表
      wx.cloud.callFunction({
        name: 'getAnswers',
        data: {
          questionId: this.data.questionId
        },
        success: res => {
          if (res.result && res.result.code === 0) {
            this.setData({
              answers: res.result.data || []
            })
            resolve(res.result.data)
          } else {
            reject(new Error(res.result?.message || '获取回答列表失败'))
          }
        },
        fail: err => {
          console.error('获取回答列表失败', err)
          reject(err)
        }
      })
    })
  },

  // 切换点赞状态
  toggleLike() {
    const app = getApp() as any
    if (!app.globalData.isLoggedIn) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      })
      return
    }

    const newLikeStatus = !this.data.isLiked
    const newLikeCount = newLikeStatus ? this.data.likeCount + 1 : this.data.likeCount - 1

    this.setData({
      isLiked: newLikeStatus,
      likeCount: newLikeCount
    })

    wx.cloud.callFunction({
      name: 'toggleQuestionLike',
      data: {
        openid: app.globalData.openid,
        questionId: this.data.questionId,
        isLiked: newLikeStatus
      },
      success: res => {
        if (res.result && res.result.code === 0) {
          wx.showToast({
            title: newLikeStatus ? '点赞成功' : '取消点赞成功',
            icon: 'success'
          })
        } else {
          this.setData({
            isLiked: !newLikeStatus,
            likeCount: newLikeStatus ? this.data.likeCount - 1 : this.data.likeCount + 1
          })
          wx.showToast({
            title: res.result?.message || '操作失败',
            icon: 'none'
          })
        }
      },
      fail: err => {
        console.error('切换点赞状态失败', err)
        this.setData({
          isLiked: !newLikeStatus,
          likeCount: newLikeStatus ? this.data.likeCount - 1 : this.data.likeCount + 1
        })
        wx.showToast({
          title: '操作失败',
          icon: 'none'
        })
      }
    })
  },

  // 输入回答内容
  inputAnswerContent(e: any) {
    this.setData({
      answerContent: e.detail.value
    })
  },

  // 提交回答
  submitAnswer() {
    const app = getApp() as any
    if (!app.globalData.isLoggedIn) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      })
      return
    }

    if (!this.data.answerContent.trim()) {
      wx.showToast({
        title: '请输入回答内容',
        icon: 'none'
      })
      return
    }

    this.setData({
      submitting: true
    })

    wx.cloud.callFunction({
      name: 'submitAnswer',
      data: {
        openid: app.globalData.openid,
        questionId: this.data.questionId,
        content: this.data.answerContent
      },
      success: res => {
        if (res.result && res.result.code === 0) {
          wx.showToast({
            title: '提交成功',
            icon: 'success'
          })
          this.setData({
            answerContent: ''
          })
          // 刷新回答列表
          this.getAnswers()
        } else {
          wx.showToast({
            title: res.result?.message || '提交失败',
            icon: 'none'
          })
        }
      },
      fail: err => {
        console.error('提交回答失败', err)
        wx.showToast({
          title: '提交失败',
          icon: 'none'
        })
      },
      complete: () => {
        this.setData({
          submitting: false
        })
      }
    })
  },

  // 分享问题
  onShareAppMessage() {
    return {
      title: this.data.questionDetail ? this.data.questionDetail.title : '问题详情',
      path: `/pages/question-detail/question-detail?id=${this.data.questionId}`
    }
  }
})