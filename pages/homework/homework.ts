// pages/homework/homework.ts

const app = getApp()

Page({
  data: {
    // 筛选条件
    filters: {
      subject: '',
      status: 0 // 0表示全部，1表示进行中，2表示已完成
    },
    // 科目列表
    subjects: ['语文', '数学', '英语', '物理', '化学', '生物', '历史', '地理', '政治'],
    // 作业列表
    homeworks: [],
    // 分页参数
    pagination: {
      page: 1,
      pageSize: 10,
      total: 0,
      totalPages: 0
    },
    // 加载状态
    loading: true,
    // 是否还有更多数据
    hasMore: true,
    // 筛选面板是否展开
    filterPanelVisible: false
  },

  onLoad() {
    // 检查登录状态
    this.checkLoginStatus();
    
    // 加载作业列表
    this.loadHomeworks();
  },

  onShow() {
    // 如果是从其他页面返回，可能需要刷新数据
    if (this.data.homeworks.length > 0) {
      this.loadHomeworks(true);
    }
  },

  // 检查登录状态
  checkLoginStatus() {
    const isLoggedIn = app.checkLoginStatus();
    if (!isLoggedIn) {
      wx.showToast({
        title: '请先登录',
        icon: 'none',
        duration: 2000
      });
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/index/index'
        });
      }, 2000);
    }
  },

  // 加载作业列表
  async loadHomeworks(reset = false) {
    if (!app.globalData.isLoggedIn) return;
    
    if (reset) {
      this.setData({
        'pagination.page': 1,
        homeworks: [],
        hasMore: true
      });
    }
    
    if (!this.data.hasMore || this.data.loading) return;
    
    this.setData({ loading: true });
    
    try {
      const { api } = require('../../utils/api');
      
      // 获取作业列表
      const result = await api.getHomeworks({
        subject: this.data.filters.subject || undefined,
        status: this.data.filters.status || undefined,
        pagination: {
          page: this.data.pagination.page,
          pageSize: this.data.pagination.pageSize
        }
      });
      
      // 获取每个作业的状态
      const homeworkList = result.data.list;
      const homeworksWithStatus = [];
      
      for (const homework of homeworkList) {
        const statusResult = await api.getHomeworkStatus(app.globalData.openid, homework._id);
        homeworksWithStatus.push({
          ...homework,
          userStatus: statusResult.data ? statusResult.data.status : 0,
          completionTime: statusResult.data ? statusResult.data.completionTime : null
        });
      }
      
      const newHomeworks = reset ? homeworksWithStatus : [...this.data.homeworks, ...homeworksWithStatus];
      
      this.setData({
        homeworks: newHomeworks,
        pagination: {
          ...this.data.pagination,
          total: result.data.total,
          totalPages: result.data.totalPages
        },
        hasMore: result.data.page < result.data.totalPages,
        loading: false
      });
    } catch (error) {
      console.error('加载作业列表失败', error);
      this.setData({ loading: false });
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      });
    }
  },

  // 切换筛选面板
  toggleFilterPanel() {
    this.setData({
      filterPanelVisible: !this.data.filterPanelVisible
    });
  },

  // 选择科目
  selectSubject(e: any) {
    const subject = e.currentTarget.dataset.subject;
    this.setData({
      'filters.subject': subject === this.data.filters.subject ? '' : subject
    });
  },

  // 选择状态
  selectStatus(e: any) {
    const status = e.currentTarget.dataset.status;
    this.setData({
      'filters.status': status === this.data.filters.status ? 0 : status
    });
  },

  // 重置筛选条件
  resetFilters() {
    this.setData({
      filters: {
        subject: '',
        status: 0
      }
    });
  },

  // 应用筛选条件
  applyFilters() {
    this.setData({
      filterPanelVisible: false
    });
    this.loadHomeworks(true);
  },

  // 跳转到作业详情
  navigateToHomeworkDetail(e: any) {
    const homeworkId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/homework-detail/homework-detail?id=${homeworkId}`
    });
  },

  // 标记作业为已完成
  async markAsCompleted(e: any) {
    if (!app.globalData.isLoggedIn) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      });
      return;
    }
    
    const homeworkId = e.currentTarget.dataset.id;
    const index = e.currentTarget.dataset.index;
    
    try {
      const { api } = require('../../utils/api');
      
      // 更新作业状态
      await api.updateHomeworkStatus(app.globalData.openid, homeworkId, {
        status: 2, // 2表示已完成
        completionTime: new Date().toISOString()
      });
      
      wx.showToast({
        title: '已标记为完成',
        icon: 'success'
      });
      
      // 更新作业列表中的状态
      const homeworks = [...this.data.homeworks];
      homeworks[index].userStatus = 2;
      homeworks[index].completionTime = new Date().toISOString();
      this.setData({ homeworks });
    } catch (error) {
      console.error('标记作业完成失败', error);
      wx.showToast({
        title: '操作失败，请重试',
        icon: 'none'
      });
    }
  },

  // 上拉加载更多
  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.setData({
        'pagination.page': this.data.pagination.page + 1
      });
      this.loadHomeworks();
    }
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadHomeworks(true);
    wx.stopPullDownRefresh();
  }
})