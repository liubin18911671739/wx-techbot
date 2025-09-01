// pages/courses/courses.ts

const app = getApp()

Page({
  data: {
    // 筛选条件
    filters: {
      subject: '',
      grade: '',
      status: 1 // 1表示已发布
    },
    // 科目列表
    subjects: ['语文', '数学', '英语', '物理', '化学', '生物', '历史', '地理', '政治'],
    // 年级列表
    grades: ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级', '初一', '初二', '初三', '高一', '高二', '高三'],
    // 课程列表
    courses: [],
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
    
    // 加载课程列表
    this.loadCourses();
  },

  onShow() {
    // 如果是从其他页面返回，可能需要刷新数据
    if (this.data.courses.length > 0) {
      this.loadCourses(true);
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

  // 加载课程列表
  async loadCourses(reset = false) {
    if (!app.globalData.isLoggedIn) return;
    
    if (reset) {
      this.setData({
        'pagination.page': 1,
        courses: [],
        hasMore: true
      });
    }
    
    if (!this.data.hasMore || this.data.loading) return;
    
    this.setData({ loading: true });
    
    try {
      const { api } = require('../../utils/api');
      
      const result = await api.getCourses({
        subject: this.data.filters.subject || undefined,
        grade: this.data.filters.grade || undefined,
        status: this.data.filters.status,
        pagination: {
          page: this.data.pagination.page,
          pageSize: this.data.pagination.pageSize
        }
      });
      
      const newCourses = reset ? result.data.list : [...this.data.courses, ...result.data.list];
      
      this.setData({
        courses: newCourses,
        pagination: {
          ...this.data.pagination,
          total: result.data.total,
          totalPages: result.data.totalPages
        },
        hasMore: result.data.page < result.data.totalPages,
        loading: false
      });
    } catch (error) {
      console.error('加载课程列表失败', error);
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

  // 选择年级
  selectGrade(e: any) {
    const grade = e.currentTarget.dataset.grade;
    this.setData({
      'filters.grade': grade === this.data.filters.grade ? '' : grade
    });
  },

  // 重置筛选条件
  resetFilters() {
    this.setData({
      filters: {
        subject: '',
        grade: '',
        status: 1
      }
    });
  },

  // 应用筛选条件
  applyFilters() {
    this.setData({
      filterPanelVisible: false
    });
    this.loadCourses(true);
  },

  // 跳转到课程详情
  navigateToCourseDetail(e: any) {
    const courseId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/course-detail/course-detail?id=${courseId}`
    });
  },

  // 收藏课程
  async toggleFavorite(e: any) {
    if (!app.globalData.isLoggedIn) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      });
      return;
    }
    
    const courseId = e.currentTarget.dataset.id;
    const index = e.currentTarget.dataset.index;
    const isFavorite = e.currentTarget.dataset.favorite;
    
    try {
      const { api } = require('../../utils/api');
      
      if (isFavorite) {
        // 取消收藏
        await api.removeFavorite(app.globalData.openid, 'course', courseId);
        wx.showToast({
          title: '已取消收藏',
          icon: 'success'
        });
      } else {
        // 添加收藏
        await api.addFavorite({
          userId: app.globalData.openid,
          type: 'course',
          targetId: courseId
        });
        wx.showToast({
          title: '已收藏',
          icon: 'success'
        });
      }
      
      // 更新课程列表中的收藏状态
      const courses = [...this.data.courses];
      courses[index].isFavorite = !isFavorite;
      this.setData({ courses });
    } catch (error) {
      console.error('收藏操作失败', error);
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
      this.loadCourses();
    }
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadCourses(true);
    wx.stopPullDownRefresh();
  }
})