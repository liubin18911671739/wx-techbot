// utils/api.ts
import { showToast, showLoading, hideLoading } from './util';

// 基础URL，根据实际环境修改
const BASE_URL = 'https://api.example.com';

// 请求队列，用于防止重复请求
const requestQueue: Record<string, boolean> = {};

/**
 * 请求拦截器
 * @param config 请求配置
 * @returns 处理后的请求配置
 */
const requestInterceptor = (config: any): any => {
  // 显示加载提示
  if (config.loading !== false) {
    showLoading(config.loadingText || '加载中...');
  }
  
  // 添加请求标识，防止重复请求
  const requestKey = `${config.method}-${config.url}-${JSON.stringify(config.data || {})}`;
  if (config.preventRepeatRequest && requestQueue[requestKey]) {
    return Promise.reject('重复请求');
  }
  if (config.preventRepeatRequest) {
    requestQueue[requestKey] = true;
  }
  
  // 添加请求头
  const header = {
    'content-type': 'application/json',
    ...config.header
  };
  
  // 添加token
  const token = wx.getStorageSync('token');
  if (token) {
    header['Authorization'] = `Bearer ${token}`;
  }
  
  return {
    ...config,
    header
  };
};

/**
 * 响应拦截器
 * @param response 响应数据
 * @param config 请求配置
 * @returns 处理后的响应数据
 */
const responseInterceptor = (response: any, config: any): any => {
  // 隐藏加载提示
  if (config.loading !== false) {
    hideLoading();
  }
  
  // 移除请求标识
  const requestKey = `${config.method}-${config.url}-${JSON.stringify(config.data || {})}`;
  if (config.preventRepeatRequest) {
    delete requestQueue[requestKey];
  }
  
  // 检查响应状态码
  if (response.statusCode >= 200 && response.statusCode < 300) {
    const data = response.data;
    
    // 检查业务状态码
    if (data.code === 0 || data.code === 200) {
      return data;
    } else {
      // 业务错误
      const errorMsg = data.message || '请求失败';
      if (config.showError !== false) {
        showToast(errorMsg);
      }
      return Promise.reject(errorMsg);
    }
  } else {
    // HTTP错误
    let errorMsg = '网络错误';
    if (response.statusCode === 401) {
      errorMsg = '未授权，请登录';
      // 跳转到登录页
      wx.navigateTo({
        url: '/pages/login/login'
      });
    } else if (response.statusCode === 403) {
      errorMsg = '拒绝访问';
    } else if (response.statusCode === 404) {
      errorMsg = '请求资源不存在';
    } else if (response.statusCode === 500) {
      errorMsg = '服务器内部错误';
    }
    
    if (config.showError !== false) {
      showToast(errorMsg);
    }
    return Promise.reject(errorMsg);
  }
};

/**
 * 响应错误拦截器
 * @param error 错误对象
 * @param config 请求配置
 * @returns 处理后的错误对象
 */
const responseErrorInterceptor = (error: any, config: any): any => {
  // 隐藏加载提示
  if (config.loading !== false) {
    hideLoading();
  }
  
  // 移除请求标识
  const requestKey = `${config.method}-${config.url}-${JSON.stringify(config.data || {})}`;
  if (config.preventRepeatRequest) {
    delete requestQueue[requestKey];
  }
  
  // 处理错误
  if (error === '重复请求') {
    return Promise.reject(error);
  }
  
  if (error.errMsg.indexOf('request:fail') !== -1) {
    // 网络错误
    const errorMsg = '网络连接失败，请检查网络设置';
    if (config.showError !== false) {
      showToast(errorMsg);
    }
    return Promise.reject(errorMsg);
  }
  
  // 其他错误
  const errorMsg = error.message || '请求失败';
  if (config.showError !== false) {
    showToast(errorMsg);
  }
  return Promise.reject(errorMsg);
};

/**
 * 发起请求
 * @param config 请求配置
 * @returns Promise对象
 */
const request = (config: any): Promise<any> => {
  // 合并默认配置
  const finalConfig = {
    method: 'GET',
    loading: true,
    loadingText: '加载中...',
    showError: true,
    preventRepeatRequest: true,
    ...config
  };
  
  // 处理URL
  let url = finalConfig.url;
  if (url.indexOf('http') !== 0) {
    url = `${BASE_URL}${url}`;
  }
  
  // 请求拦截
  const interceptedConfig = requestInterceptor({
    ...finalConfig,
    url
  });
  
  // 发起请求
  return new Promise((resolve, reject) => {
    wx.request({
      url: interceptedConfig.url,
      method: interceptedConfig.method,
      data: interceptedConfig.data,
      header: interceptedConfig.header,
      success: (response) => {
        try {
          // 响应拦截
          const result = responseInterceptor(response, interceptedConfig);
          resolve(result);
        } catch (error) {
          reject(error);
        }
      },
      fail: (error) => {
        // 响应错误拦截
        const result = responseErrorInterceptor(error, interceptedConfig);
        reject(result);
      }
    });
  });
};

/**
 * GET请求
 * @param url 请求地址
 * @param data 请求数据
 * @param config 其他配置
 * @returns Promise对象
 */
export const get = (url: string, data: any = {}, config: any = {}): Promise<any> => {
  return request({
    url,
    method: 'GET',
    data,
    ...config
  });
};

/**
 * POST请求
 * @param url 请求地址
 * @param data 请求数据
 * @param config 其他配置
 * @returns Promise对象
 */
export const post = (url: string, data: any = {}, config: any = {}): Promise<any> => {
  return request({
    url,
    method: 'POST',
    data,
    ...config
  });
};

/**
 * PUT请求
 * @param url 请求地址
 * @param data 请求数据
 * @param config 其他配置
 * @returns Promise对象
 */
export const put = (url: string, data: any = {}, config: any = {}): Promise<any> => {
  return request({
    url,
    method: 'PUT',
    data,
    ...config
  });
};

/**
 * DELETE请求
 * @param url 请求地址
 * @param data 请求数据
 * @param config 其他配置
 * @returns Promise对象
 */
export const del = (url: string, data: any = {}, config: any = {}): Promise<any> => {
  return request({
    url,
    method: 'DELETE',
    data,
    ...config
  });
};

/**
 * 上传文件
 * @param url 上传地址
 * @param filePath 文件路径
 * @param name 文件对应的key
 * @param formData 其他表单数据
 * @param config 其他配置
 * @returns Promise对象
 */
export const upload = (
  url: string,
  filePath: string,
  name: string = 'file',
  formData: any = {},
  config: any = {}
): Promise<any> => {
  // 合并默认配置
  const finalConfig = {
    loading: true,
    loadingText: '上传中...',
    showError: true,
    ...config
  };
  
  // 处理URL
  if (url.indexOf('http') !== 0) {
    url = `${BASE_URL}${url}`;
  }
  
  // 显示加载提示
  if (finalConfig.loading !== false) {
    showLoading(finalConfig.loadingText);
  }
  
  // 添加token
  const token = wx.getStorageSync('token');
  if (token) {
    formData.token = token;
  }
  
  return new Promise((resolve, reject) => {
    wx.uploadFile({
      url,
      filePath,
      name,
      formData,
      success: (response) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        // 解析响应数据
        let data;
        try {
          data = JSON.parse(response.data);
        } catch (e) {
          data = response.data;
        }
        
        // 检查业务状态码
        if (data.code === 0 || data.code === 200) {
          resolve(data);
        } else {
          // 业务错误
          const errorMsg = data.message || '上传失败';
          if (finalConfig.showError !== false) {
            showToast(errorMsg);
          }
          reject(errorMsg);
        }
      },
      fail: (error) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        // 处理错误
        let errorMsg = '上传失败';
        if (error.errMsg.indexOf('uploadFile:fail') !== -1) {
          errorMsg = '网络连接失败，请检查网络设置';
        }
        
        if (finalConfig.showError !== false) {
          showToast(errorMsg);
        }
        reject(errorMsg);
      }
    });
  });
};

/**
 * 下载文件
 * @param url 下载地址
 * @param config 其他配置
 * @returns Promise对象
 */
export const download = (url: string, config: any = {}): Promise<any> => {
  // 合并默认配置
  const finalConfig = {
    loading: true,
    loadingText: '下载中...',
    showError: true,
    ...config
  };
  
  // 处理URL
  if (url.indexOf('http') !== 0) {
    url = `${BASE_URL}${url}`;
  }
  
  // 显示加载提示
  if (finalConfig.loading !== false) {
    showLoading(finalConfig.loadingText);
  }
  
  return new Promise((resolve, reject) => {
    wx.downloadFile({
      url,
      success: (response) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        if (response.statusCode === 200) {
          resolve(response);
        } else {
          // HTTP错误
          let errorMsg = '下载失败';
          if (response.statusCode === 401) {
            errorMsg = '未授权，请登录';
          } else if (response.statusCode === 403) {
            errorMsg = '拒绝访问';
          } else if (response.statusCode === 404) {
            errorMsg = '下载资源不存在';
          } else if (response.statusCode === 500) {
            errorMsg = '服务器内部错误';
          }
          
          if (finalConfig.showError !== false) {
            showToast(errorMsg);
          }
          reject(errorMsg);
        }
      },
      fail: (error) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        // 处理错误
        let errorMsg = '下载失败';
        if (error.errMsg.indexOf('downloadFile:fail') !== -1) {
          errorMsg = '网络连接失败，请检查网络设置';
        }
        
        if (finalConfig.showError !== false) {
          showToast(errorMsg);
        }
        reject(errorMsg);
      }
    });
  });
};

// API接口
export const api = {
  // 用户相关接口
  login: (data: any) => post('/api/user/login', data),
  getUserInfo: (openid: string) => get(`/api/user/info/${openid}`),
  updateUserInfo: (openid: string, data: any) => put(`/api/user/info/${openid}`, data),
  
  // 课程相关接口
  getCourses: (data: any) => get('/api/course/list', data),
  getCourseDetail: (id: string) => get(`/api/course/detail/${id}`),
  
  // 作业相关接口
  getHomeworks: (data: any) => get('/api/homework/list', data),
  getHomeworkDetail: (id: string) => get(`/api/homework/detail/${id}`),
  updateHomeworkStatus: (id: string, data: any) => put(`/api/homework/status/${id}`, data),
  
  // 答疑相关接口
  getFaqs: (data: any) => get('/api/faq/list', data),
  getQuestions: (data: any) => get('/api/question/list', data),
  submitQuestion: (data: any) => post('/api/question/submit', data),
  
  // 学习统计相关接口
  getStudyStats: (openid: string) => get(`/api/stats/study/${openid}`)
};