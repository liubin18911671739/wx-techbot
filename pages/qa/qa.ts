// pages/qa/qa.ts

const app = getApp()

Page({
  data: {
    // 搜索关键词
    keyword: '',
    // 问题分类
    categories: ['全部', '学习问题', '作业问题', '课程问题', '其他'],
    activeCategory: '全部',
    // 常见问题列表
    faqs: [],
    // 用户问题列表
    userQuestions: [],
    // 当前显示的标签页
    activeTab: 'faq', // 'faq' 或 'question'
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
    // 问题输入框
    questionInput: '',
    // 是否显示提交按钮
    showSubmitBtn: false
  },

  onLoad() {
    // 检查登录状态
    this.checkLoginStatus();
    
    // 加载常见问题
    this.loadFaqs();
  },

  onShow() {
    // 如果是从其他页面返回，可能需要刷新数据
    if (this.data.activeTab === 'question' && this.data.userQuestions.length > 0) {
      this.loadUserQuestions(true);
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

  // 切换标签页
  switchTab(e: any) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({
      activeTab: tab
    });
    
    if (tab === 'faq' && this.data.faqs.length === 0) {
      this.loadFaqs();
    } else if (tab === 'question' && this.data.userQuestions.length === 0) {
      this.loadUserQuestions();
    }
  },

  // 切换分类
  switchCategory(e: any) {
    const category = e.currentTarget.dataset.category;
    this.setData({
      activeCategory: category
    });
    
    // 重新加载数据
    if (this.data.activeTab === 'faq') {
      this.loadFaqs(true);
    } else {
      this.loadUserQuestions(true);
    }
  },

  // 加载常见问题
  async loadFaqs(reset = false) {
    if (!app.globalData.isLoggedIn) return;
    
    if (reset) {
      this.setData({
        'pagination.page': 1,
        faqs: [],
        hasMore: true
      });
    }
    
    if (!this.data.hasMore || this.data.loading) return;
    
    this.setData({ loading: true });
    
    try {
      const { api } = require('../../utils/api');
      
      const result = await api.getFaqs({
        category: this.data.activeCategory === '全部' ? undefined : this.data.activeCategory,
        keyword: this.data.keyword || undefined,
        pagination: {
          page: this.data.pagination.page,
          pageSize: this.data.pagination.pageSize
        }
      });
      
      const newFaqs = reset ? result.data.list : [...this.data.faqs, ...result.data.list];
      
      this.setData({
        faqs: newFaqs,
        pagination: {
          ...this.data.pagination,
          total: result.data.total,
          totalPages: result.data.totalPages
        },
        hasMore: result.data.page < result.data.totalPages,
        loading: false
      });
    } catch (error) {
      console.error('加载常见问题失败', error);
      this.setData({ loading: false });
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      });
    }
  },

  // 加载用户问题
  async loadUserQuestions(reset = false) {
    if (!app.globalData.isLoggedIn) return;
    
    if (reset) {
      this.setData({
        'pagination.page': 1,
        userQuestions: [],
        hasMore: true
      });
    }
    
    if (!this.data.hasMore || this.data.loading) return;
    
    this.setData({ loading: true });
    
    try {
      const { api } = require('../../utils/api');
      
      const result = await api.getUserQuestions({
        userId: app.globalData.openid,
        category: this.data.activeCategory === '全部' ? undefined : this.data.activeCategory,
        keyword: this.data.keyword || undefined,
        pagination: {
          page: this.data.pagination.page,
          pageSize: this.data.pagination.pageSize
        }
      });
      
      const newQuestions = reset ? result.data.list : [...this.data.userQuestions, ...result.data.list];
      
      this.setData({
        userQuestions: newQuestions,
        pagination: {
          ...this.data.pagination,
          total: result.data.total,
          totalPages: result.data.totalPages
        },
        hasMore: result.data.page < result.data.totalPages,
        loading: false
      });
    } catch (error) {
      console.error('加载用户问题失败', error);
      this.setData({ loading: false });
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      });
    }
  },

  // 搜索问题
  onSearch(e: any) {
    const keyword = e.detail.value;
    this.setData({
      keyword
    });
    
    // 防抖处理
    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
    }
    
    this.searchTimer = setTimeout(() => {
      if (this.data.activeTab === 'faq') {
        this.loadFaqs(true);
      } else {
        this.loadUserQuestions(true);
      }
    }, 500);
  },

  // 清除搜索
  clearSearch() {
    this.setData({
      keyword: ''
    });
    
    if (this.data.activeTab === 'faq') {
      this.loadFaqs(true);
    } else {
      this.loadUserQuestions(true);
    }
  },

  // 输入问题
  onQuestionInput(e: any) {
    const questionInput = e.detail.value;
    this.setData({
      questionInput,
      showSubmitBtn: questionInput.trim().length > 0
    });
  },

  // 提交问题
  async submitQuestion() {
    if (!app.globalData.isLoggedIn) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      });
      return;
    }
    
    const question = this.data.questionInput.trim();
    if (!question) {
      wx.showToast({
        title: '请输入问题内容',
        icon: 'none'
      });
      return;
    }
    
    try {
      const { api } = require('../../utils/api');
      
      // 提交问题
      await api.submitQuestion({
        userId: app.globalData.openid,
        content: question,
        category: this.data.activeCategory === '全部' ? '其他' : this.data.activeCategory
      });
      
      wx.showToast({
        title: '提交成功',
        icon: 'success'
      });
      
      // 清空输入框
      this.setData({
        questionInput: '',
        showSubmitBtn: false
      });
      
      // 切换到用户问题标签页并刷新
      this.setData({
        activeTab: 'question'
      });
      this.loadUserQuestions(true);
    } catch (error) {
      console.error('提交问题失败', error);
      wx.showToast({
        title: '提交失败，请重试',
        icon: 'none'
      });
    }
  },

  // 跳转到问题详情
  navigateToQuestionDetail(e: any) {
    const questionId = e.currentTarget.dataset.id;
    const isFaq = e.currentTarget.dataset.isfaq;
    
    wx.navigateTo({
      url: `/pages/question-detail/question-detail?id=${questionId}&isFaq=${isFaq}`
    });
  },

  // 上拉加载更多
  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.setData({
        'pagination.page': this.data.pagination.page + 1
      });
      
      if (this.data.activeTab === 'faq') {
        this.loadFaqs();
      } else {
        this.loadUserQuestions();
      }
    }
  },

  // 下拉刷新
  onPullDownRefresh() {
    if (this.data.activeTab === 'faq') {
      this.loadFaqs(true);
    } else {
      this.loadUserQuestions(true);
    }
    wx.stopPullDownRefresh();
  }
})