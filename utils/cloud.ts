// utils/cloud.ts
import { showToast, showLoading, hideLoading } from './util';

/**
 * 调用云函数
 * @param name 云函数名称
 * @param data 请求参数
 * @param config 配置选项
 * @returns Promise对象
 */
export const callFunction = (
  name: string,
  data: any = {},
  config: any = {}
): Promise<any> => {
  // 合并默认配置
  const finalConfig = {
    loading: true,
    loadingText: '加载中...',
    showError: true,
    ...config
  };
  
  // 显示加载提示
  if (finalConfig.loading !== false) {
    showLoading(finalConfig.loadingText);
  }
  
  return new Promise((resolve, reject) => {
    wx.cloud.callFunction({
      name,
      data,
      success: (res) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        // 检查返回结果
        if (res.result && (res.result.code === 0 || res.result.code === 200)) {
          resolve(res.result);
        } else {
          // 业务错误
          const errorMsg = (res.result && res.result.message) || '请求失败';
          if (finalConfig.showError !== false) {
            showToast(errorMsg);
          }
          reject(errorMsg);
        }
      },
      fail: (err) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        // 处理错误
        let errorMsg = '请求失败';
        if (err.errMsg.indexOf('callFunction:fail') !== -1) {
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
 * 初始化云开发
 * @param config 配置选项
 */
export const initCloud = (config: any = {}): void => {
  if (!wx.cloud) {
    console.error('请使用 2.2.3 或以上的基础库以使用云能力');
    return;
  }
  
  wx.cloud.init({
    traceUser: true,
    ...config
  });
};

/**
 * 获取数据库引用
 * @param collection 集合名称
 * @returns 数据库引用
 */
export const getDatabase = (collection?: string): any => {
  const db = wx.cloud.database();
  return collection ? db.collection(collection) : db;
};

/**
 * 获取命令引用
 * @returns 命令引用
 */
export const getCommand = (): any => {
  return wx.cloud.database().command;
};

/**
 * 获取聚合操作引用
 * @returns 聚合操作引用
 */
export const getAggregate = (): any => {
  return wx.cloud.database().aggregate;
};

/**
 * 获取服务器时间
 * @returns Promise对象，resolve为服务器时间
 */
export const getServerTime = (): Promise<Date> => {
  return new Promise((resolve, reject) => {
    wx.cloud.callFunction({
      name: 'getServerTime',
      data: {},
      success: (res) => {
        if (res.result && res.result.time) {
          resolve(new Date(res.result.time));
        } else {
          reject(new Error('获取服务器时间失败'));
        }
      },
      fail: (err) => {
        reject(err);
      }
    });
  });
};

/**
 * 添加文档
 * @param collection 集合名称
 * @param data 文档数据
 * @param config 配置选项
 * @returns Promise对象
 */
export const addDocument = (
  collection: string,
  data: any,
  config: any = {}
): Promise<any> => {
  // 合并默认配置
  const finalConfig = {
    loading: true,
    loadingText: '提交中...',
    showError: true,
    ...config
  };
  
  // 显示加载提示
  if (finalConfig.loading !== false) {
    showLoading(finalConfig.loadingText);
  }
  
  // 添加创建时间
  const finalData = {
    ...data,
    createTime: new Date()
  };
  
  const db = getDatabase(collection);
  
  return new Promise((resolve, reject) => {
    db.add({
      data: finalData,
      success: (res) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        resolve({
          _id: res._id,
          ...finalData
        });
      },
      fail: (err) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        // 处理错误
        let errorMsg = '添加失败';
        if (err.errMsg.indexOf('add:fail') !== -1) {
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
 * 获取文档列表
 * @param collection 集合名称
 * @param query 查询条件
 * @param config 配置选项
 * @returns Promise对象
 */
export const getDocuments = (
  collection: string,
  query: any = {},
  config: any = {}
): Promise<any> => {
  // 合并默认配置
  const finalConfig = {
    loading: true,
    loadingText: '加载中...',
    showError: true,
    ...config
  };
  
  // 显示加载提示
  if (finalConfig.loading !== false) {
    showLoading(finalConfig.loadingText);
  }
  
  const db = getDatabase(collection);
  let dbQuery = db;
  
  // 处理查询条件
  if (query.where) {
    dbQuery = dbQuery.where(query.where);
  }
  
  // 处理排序
  if (query.orderBy) {
    if (Array.isArray(query.orderBy)) {
      query.orderBy.forEach((item: any) => {
        dbQuery = dbQuery.orderBy(item.field, item.order);
      });
    } else {
      dbQuery = dbQuery.orderBy(query.orderBy.field, query.orderBy.order);
    }
  }
  
  // 处理分页
  if (query.limit) {
    dbQuery = dbQuery.limit(query.limit);
  }
  
  if (query.skip) {
    dbQuery = dbQuery.skip(query.skip);
  }
  
  // 处理字段过滤
  if (query.field) {
    dbQuery = dbQuery.field(query.field);
  }
  
  return new Promise((resolve, reject) => {
    dbQuery.get({
      success: (res) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        resolve(res.data);
      },
      fail: (err) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        // 处理错误
        let errorMsg = '查询失败';
        if (err.errMsg.indexOf('get:fail') !== -1) {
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
 * 获取单个文档
 * @param collection 集合名称
 * @param id 文档ID
 * @param config 配置选项
 * @returns Promise对象
 */
export const getDocument = (
  collection: string,
  id: string,
  config: any = {}
): Promise<any> => {
  // 合并默认配置
  const finalConfig = {
    loading: true,
    loadingText: '加载中...',
    showError: true,
    ...config
  };
  
  // 显示加载提示
  if (finalConfig.loading !== false) {
    showLoading(finalConfig.loadingText);
  }
  
  const db = getDatabase(collection);
  
  return new Promise((resolve, reject) => {
    db.doc(id).get({
      success: (res) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        resolve(res.data);
      },
      fail: (err) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        // 处理错误
        let errorMsg = '查询失败';
        if (err.errMsg.indexOf('get:fail') !== -1) {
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
 * 更新文档
 * @param collection 集合名称
 * @param id 文档ID
 * @param data 更新数据
 * @param config 配置选项
 * @returns Promise对象
 */
export const updateDocument = (
  collection: string,
  id: string,
  data: any,
  config: any = {}
): Promise<any> => {
  // 合并默认配置
  const finalConfig = {
    loading: true,
    loadingText: '更新中...',
    showError: true,
    ...config
  };
  
  // 显示加载提示
  if (finalConfig.loading !== false) {
    showLoading(finalConfig.loadingText);
  }
  
  // 添加更新时间
  const finalData = {
    ...data,
    updateTime: new Date()
  };
  
  const db = getDatabase(collection);
  
  return new Promise((resolve, reject) => {
    db.doc(id).update({
      data: finalData,
      success: (res) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        resolve({
          _id: id,
          ...finalData
        });
      },
      fail: (err) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        // 处理错误
        let errorMsg = '更新失败';
        if (err.errMsg.indexOf('update:fail') !== -1) {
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
 * 删除文档
 * @param collection 集合名称
 * @param id 文档ID
 * @param config 配置选项
 * @returns Promise对象
 */
export const removeDocument = (
  collection: string,
  id: string,
  config: any = {}
): Promise<any> => {
  // 合并默认配置
  const finalConfig = {
    loading: true,
    loadingText: '删除中...',
    showError: true,
    ...config
  };
  
  // 显示加载提示
  if (finalConfig.loading !== false) {
    showLoading(finalConfig.loadingText);
  }
  
  const db = getDatabase(collection);
  
  return new Promise((resolve, reject) => {
    db.doc(id).remove({
      success: (res) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        resolve({
          _id: id
        });
      },
      fail: (err) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        // 处理错误
        let errorMsg = '删除失败';
        if (err.errMsg.indexOf('remove:fail') !== -1) {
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
 * 统计文档数量
 * @param collection 集合名称
 * @param query 查询条件
 * @param config 配置选项
 * @returns Promise对象
 */
export const countDocuments = (
  collection: string,
  query: any = {},
  config: any = {}
): Promise<number> => {
  // 合并默认配置
  const finalConfig = {
    loading: true,
    loadingText: '统计中...',
    showError: true,
    ...config
  };
  
  // 显示加载提示
  if (finalConfig.loading !== false) {
    showLoading(finalConfig.loadingText);
  }
  
  const db = getDatabase(collection);
  let dbQuery = db;
  
  // 处理查询条件
  if (query.where) {
    dbQuery = dbQuery.where(query.where);
  }
  
  return new Promise((resolve, reject) => {
    dbQuery.count({
      success: (res) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        resolve(res.total);
      },
      fail: (err) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        // 处理错误
        let errorMsg = '统计失败';
        if (err.errMsg.indexOf('count:fail') !== -1) {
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
 * 上传文件到云存储
 * @param cloudPath 云存储路径
 * @param filePath 本地文件路径
 * @param config 配置选项
 * @returns Promise对象
 */
export const uploadFile = (
  cloudPath: string,
  filePath: string,
  config: any = {}
): Promise<any> => {
  // 合并默认配置
  const finalConfig = {
    loading: true,
    loadingText: '上传中...',
    showError: true,
    ...config
  };
  
  // 显示加载提示
  if (finalConfig.loading !== false) {
    showLoading(finalConfig.loadingText);
  }
  
  return new Promise((resolve, reject) => {
    wx.cloud.uploadFile({
      cloudPath,
      filePath,
      success: (res) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        resolve(res);
      },
      fail: (err) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        // 处理错误
        let errorMsg = '上传失败';
        if (err.errMsg.indexOf('uploadFile:fail') !== -1) {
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
 * 从云存储下载文件
 * @param fileID 云文件ID
 * @param config 配置选项
 * @returns Promise对象
 */
export const downloadFile = (
  fileID: string,
  config: any = {}
): Promise<any> => {
  // 合并默认配置
  const finalConfig = {
    loading: true,
    loadingText: '下载中...',
    showError: true,
    ...config
  };
  
  // 显示加载提示
  if (finalConfig.loading !== false) {
    showLoading(finalConfig.loadingText);
  }
  
  return new Promise((resolve, reject) => {
    wx.cloud.downloadFile({
      fileID,
      success: (res) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        resolve(res);
      },
      fail: (err) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        // 处理错误
        let errorMsg = '下载失败';
        if (err.errMsg.indexOf('downloadFile:fail') !== -1) {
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
 * 删除云存储文件
 * @param fileID 云文件ID
 * @param config 配置选项
 * @returns Promise对象
 */
export const deleteFile = (
  fileID: string,
  config: any = {}
): Promise<any> => {
  // 合并默认配置
  const finalConfig = {
    loading: true,
    loadingText: '删除中...',
    showError: true,
    ...config
  };
  
  // 显示加载提示
  if (finalConfig.loading !== false) {
    showLoading(finalConfig.loadingText);
  }
  
  return new Promise((resolve, reject) => {
    wx.cloud.deleteFile({
      fileList: [fileID],
      success: (res) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        resolve(res);
      },
      fail: (err) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        // 处理错误
        let errorMsg = '删除失败';
        if (err.errMsg.indexOf('deleteFile:fail') !== -1) {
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
 * 获取云存储文件临时链接
 * @param fileID 云文件ID
 * @param config 配置选项
 * @returns Promise对象
 */
export const getTempFileURL = (
  fileID: string,
  config: any = {}
): Promise<any> => {
  // 合并默认配置
  const finalConfig = {
    loading: true,
    loadingText: '获取链接中...',
    showError: true,
    ...config
  };
  
  // 显示加载提示
  if (finalConfig.loading !== false) {
    showLoading(finalConfig.loadingText);
  }
  
  return new Promise((resolve, reject) => {
    wx.cloud.getTempFileURL({
      fileList: [fileID],
      success: (res) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        resolve(res);
      },
      fail: (err) => {
        // 隐藏加载提示
        if (finalConfig.loading !== false) {
          hideLoading();
        }
        
        // 处理错误
        let errorMsg = '获取链接失败';
        if (err.errMsg.indexOf('getTempFileURL:fail') !== -1) {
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

// 云开发API接口
export const cloudApi = {
  // 用户相关接口
  login: (data: any) => callFunction('login', data),
  getUserInfo: (openid: string) => callFunction('getUserInfo', { openid }),
  updateUserInfo: (openid: string, data: any) => callFunction('updateUserInfo', { openid, data }),
  
  // 课程相关接口
  getCourses: (data: any) => callFunction('getCourses', data),
  getCourseDetail: (id: string) => callFunction('getCourseDetail', { id }),
  
  // 作业相关接口
  getHomeworks: (data: any) => callFunction('getHomeworks', data),
  getHomeworkDetail: (id: string) => callFunction('getHomeworkDetail', { id }),
  updateHomeworkStatus: (id: string, data: any) => callFunction('updateHomeworkStatus', { id, data }),
  
  // 答疑相关接口
  getFaqs: (data: any) => callFunction('getFaqs', data),
  getQuestions: (data: any) => callFunction('getQuestions', data),
  submitQuestion: (data: any) => callFunction('submitQuestion', data),
  
  // 学习统计相关接口
  getStudyStats: (openid: string) => callFunction('getStudyStats', { openid })
};