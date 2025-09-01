// pages/homework-submit/homework-submit.ts
Page({
  data: {
    // 作业ID
    homeworkId: '',
    // 作业详情
    homeworkDetail: null,
    // 页面加载状态
    loading: true,
    // 作业内容
    homeworkContent: '',
    // 附件列表
    attachments: [],
    // 是否正在提交
    submitting: false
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

    // 获取作业详情
    this.getHomeworkDetail().then(() => {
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

  // 输入作业内容
  inputHomeworkContent(e: any) {
    this.setData({
      homeworkContent: e.detail.value
    })
  },

  // 选择附件
  chooseAttachment() {
    wx.showActionSheet({
      itemList: ['图片', '文档'],
      success: res => {
        if (res.tapIndex === 0) {
          this.chooseImage()
        } else if (res.tapIndex === 1) {
          this.chooseDocument()
        }
      }
    })
  },

  // 选择图片
  chooseImage() {
    wx.chooseImage({
      count: 9 - this.data.attachments.length,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: res => {
        const tempFilePaths = res.tempFilePaths
        const newAttachments = []

        // 处理每个图片
        tempFilePaths.forEach((tempFilePath, index) => {
          const fileName = tempFilePath.substring(tempFilePath.lastIndexOf('/') + 1)
          newAttachments.push({
            id: new Date().getTime() + index,
            name: fileName,
            type: 'image',
            path: tempFilePath,
            size: '未知'
          })
        })

        this.setData({
          attachments: [...this.data.attachments, ...newAttachments]
        })
      }
    })
  },

  // 选择文档
  chooseDocument() {
    wx.chooseMessageFile({
      count: 9 - this.data.attachments.length,
      type: 'file',
      success: res => {
        const tempFiles = res.tempFiles
        const newAttachments = []

        // 处理每个文档
        tempFiles.forEach((tempFile, index) => {
          newAttachments.push({
            id: new Date().getTime() + index,
            name: tempFile.name,
            type: 'document',
            path: tempFile.path,
            size: this.formatFileSize(tempFile.size)
          })
        })

        this.setData({
          attachments: [...this.data.attachments, ...newAttachments]
        })
      }
    })
  },

  // 格式化文件大小
  formatFileSize(bytes: number) {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  },

  // 删除附件
  deleteAttachment(e: any) {
    const { id } = e.currentTarget.dataset
    const newAttachments = this.data.attachments.filter(item => item.id !== id)
    this.setData({
      attachments: newAttachments
    })
  },

  // 提交作业
  submitHomework() {
    const app = getApp() as any
    if (!app.globalData.isLoggedIn) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      })
      return
    }

    if (!this.data.homeworkContent.trim() && this.data.attachments.length === 0) {
      wx.showToast({
        title: '请输入作业内容或上传附件',
        icon: 'none'
      })
      return
    }

    this.setData({
      submitting: true
    })

    // 上传附件
    this.uploadAttachments().then(attachmentUrls => {
      // 提交作业
      wx.cloud.callFunction({
        name: 'submitHomework',
        data: {
          openid: app.globalData.openid,
          homeworkId: this.data.homeworkId,
          content: this.data.homeworkContent,
          attachments: attachmentUrls
        },
        success: res => {
          if (res.result && res.result.code === 0) {
            wx.showToast({
              title: '提交成功',
              icon: 'success'
            })
            setTimeout(() => {
              wx.navigateBack()
            }, 1500)
          } else {
            wx.showToast({
              title: res.result?.message || '提交失败',
              icon: 'none'
            })
          }
        },
        fail: err => {
          console.error('提交作业失败', err)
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
    }).catch(err => {
      console.error('上传附件失败', err)
      wx.showToast({
        title: '上传附件失败',
        icon: 'none'
      })
      this.setData({
        submitting: false
      })
    })
  },

  // 上传附件
  uploadAttachments() {
    return new Promise((resolve, reject) => {
      if (this.data.attachments.length === 0) {
        resolve([])
        return
      }

      const uploadTasks = []
      const attachmentUrls = []

      // 创建上传任务
      this.data.attachments.forEach(attachment => {
        const uploadTask = new Promise((taskResolve, taskReject) => {
          const cloudPath = `homework/${new Date().getTime()}_${attachment.name}`
          wx.cloud.uploadFile({
            cloudPath,
            filePath: attachment.path,
            success: res => {
              attachmentUrls.push({
                name: attachment.name,
                type: attachment.type,
                url: res.fileID
              })
              taskResolve(res)
            },
            fail: err => {
              console.error('上传文件失败', err)
              taskReject(err)
            }
          })
        })
        uploadTasks.push(uploadTask)
      })

      // 执行所有上传任务
      Promise.all(uploadTasks).then(() => {
        resolve(attachmentUrls)
      }).catch(err => {
        reject(err)
      })
    })
  }
})