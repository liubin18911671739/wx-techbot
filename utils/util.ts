// utils/util.ts

/**
 * 格式化时间
 * @param date 时间对象或时间戳
 * @param format 格式化字符串，默认为 'YYYY-MM-DD HH:mm:ss'
 * @returns 格式化后的时间字符串
 */
export const formatTime = (date: Date | number | string, format: string = 'YYYY-MM-DD HH:mm:ss'): string => {
  if (!date) return '';
  
  const d = new Date(date);
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const hour = d.getHours();
  const minute = d.getMinutes();
  const second = d.getSeconds();
  
  const formatNumber = (n: number): string => {
    const s = n.toString();
    return s[1] ? s : `0${s}`;
  };
  
  return format
    .replace('YYYY', year.toString())
    .replace('MM', formatNumber(month))
    .replace('DD', formatNumber(day))
    .replace('HH', formatNumber(hour))
    .replace('mm', formatNumber(minute))
    .replace('ss', formatNumber(second));
};

/**
 * 获取相对时间
 * @param date 时间对象或时间戳
 * @returns 相对时间字符串，如 '刚刚', '5分钟前', '3小时前', '昨天', '3天前' 等
 */
export const getRelativeTime = (date: Date | number | string): string => {
  if (!date) return '';
  
  const d = new Date(date);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  
  // 小于1分钟
  if (diff < 60000) {
    return '刚刚';
  }
  
  // 小于1小时
  if (diff < 3600000) {
    return `${Math.floor(diff / 60000)}分钟前`;
  }
  
  // 小于1天
  if (diff < 86400000) {
    return `${Math.floor(diff / 3600000)}小时前`;
  }
  
  // 小于2天
  if (diff < 172800000) {
    return '昨天';
  }
  
  // 小于7天
  if (diff < 604800000) {
    return `${Math.floor(diff / 86400000)}天前`;
  }
  
  // 大于7天，返回具体日期
  return formatTime(d, 'YYYY-MM-DD');
};

/**
 * 防抖函数
 * @param fn 要执行的函数
 * @param delay 延迟时间，单位毫秒
 * @returns 防抖后的函数
 */
export const debounce = (fn: Function, delay: number = 300): Function => {
  let timer: number | null = null;
  
  return function(this: any, ...args: any[]) {
    if (timer) clearTimeout(timer);
    
    timer = setTimeout(() => {
      fn.apply(this, args);
      timer = null;
    }, delay);
  };
};

/**
 * 节流函数
 * @param fn 要执行的函数
 * @param delay 延迟时间，单位毫秒
 * @returns 节流后的函数
 */
export const throttle = (fn: Function, delay: number = 300): Function => {
  let last = 0;
  let timer: number | null = null;
  
  return function(this: any, ...args: any[]) {
    const now = Date.now();
    
    if (now - last > delay) {
      fn.apply(this, args);
      last = now;
    } else if (!timer) {
      timer = setTimeout(() => {
        fn.apply(this, args);
        last = now;
        timer = null;
      }, delay - (now - last));
    }
  };
};

/**
 * 深拷贝函数
 * @param obj 要拷贝的对象
 * @returns 拷贝后的新对象
 */
export const deepClone = (obj: any): any => {
  if (obj === null || typeof obj !== 'object') return obj;
  
  if (obj instanceof Date) return new Date(obj.getTime());
  if (obj instanceof Array) return obj.map(item => deepClone(item));
  if (obj instanceof RegExp) return new RegExp(obj);
  
  const clonedObj: any = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      clonedObj[key] = deepClone(obj[key]);
    }
  }
  
  return clonedObj;
};

/**
 * 生成随机字符串
 * @param length 字符串长度，默认为8
 * @returns 随机字符串
 */
export const randomString = (length: number = 8): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return result;
};

/**
 * 获取URL参数
 * @param url URL字符串，默认为当前页面URL
 * @returns 参数对象
 */
export const getUrlParams = (url: string = ''): Record<string, string> => {
  const search = url || window.location.search;
  const params: Record<string, string> = {};
  
  if (!search) return params;
  
  const queryString = search.substring(1);
  const pairs = queryString.split('&');
  
  for (let i = 0; i < pairs.length; i++) {
    const pair = pairs[i].split('=');
    const key = decodeURIComponent(pair[0]);
    const value = decodeURIComponent(pair[1] || '');
    
    if (key) {
      params[key] = value;
    }
  }
  
  return params;
};

/**
 * 检查对象是否为空
 * @param obj 要检查的对象
 * @returns 是否为空
 */
export const isEmpty = (obj: any): boolean => {
  if (obj === null || obj === undefined) return true;
  if (typeof obj === 'string' || Array.isArray(obj)) return obj.length === 0;
  if (typeof obj === 'object') return Object.keys(obj).length === 0;
  return false;
};

/**
 * 手机号验证
 * @param phone 手机号
 * @returns 是否有效
 */
export const isValidPhone = (phone: string): boolean => {
  const reg = /^1[3-9]\d{9}$/;
  return reg.test(phone);
};

/**
 * 邮箱验证
 * @param email 邮箱
 * @returns 是否有效
 */
export const isValidEmail = (email: string): boolean => {
  const reg = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
  return reg.test(email);
};

/**
 * 身份证号验证
 * @param idCard 身份证号
 * @returns 是否有效
 */
export const isValidIdCard = (idCard: string): boolean => {
  const reg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
  return reg.test(idCard);
};

/**
 * 金额格式化
 * @param amount 金额
 * @param decimals 小数位数，默认为2
 * @param thousandsSeparator 千位分隔符，默认为','
 * @returns 格式化后的金额字符串
 */
export const formatAmount = (
  amount: number | string,
  decimals: number = 2,
  thousandsSeparator: string = ','
): string => {
  const num = Number(amount);
  if (isNaN(num)) return '0.00';
  
  const parts = num.toFixed(decimals).split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, thousandsSeparator);
  
  return parts.join('.');
};

/**
 * 文件大小格式化
 * @param size 文件大小，单位字节
 * @returns 格式化后的文件大小字符串，如 '1KB', '1MB', '1GB' 等
 */
export const formatFileSize = (size: number): string => {
  if (size === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  const i = Math.floor(Math.log(size) / Math.log(k));
  
  return parseFloat((size / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * 获取文件扩展名
 * @param filename 文件名
 * @returns 文件扩展名
 */
export const getFileExtension = (filename: string): string => {
  if (!filename) return '';
  
  const parts = filename.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
};

/**
 * 检查文件类型是否为图片
 * @param filename 文件名
 * @returns 是否为图片
 */
export const isImageFile = (filename: string): boolean => {
  const ext = getFileExtension(filename);
  const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'];
  return imageExts.includes(ext);
};

/**
 * 检查文件类型是否为视频
 * @param filename 文件名
 * @returns 是否为视频
 */
export const isVideoFile = (filename: string): boolean => {
  const ext = getFileExtension(filename);
  const videoExts = ['mp4', 'avi', 'mov', 'wmv', 'flv', 'mkv', '3gp'];
  return videoExts.includes(ext);
};

/**
 * 检查文件类型是否为音频
 * @param filename 文件名
 * @returns 是否为音频
 */
export const isAudioFile = (filename: string): boolean => {
  const ext = getFileExtension(filename);
  const audioExts = ['mp3', 'wav', 'ogg', 'aac', 'flac', 'wma'];
  return audioExts.includes(ext);
};

/**
 * 检查文件类型是否为文档
 * @param filename 文件名
 * @returns 是否为文档
 */
export const isDocumentFile = (filename: string): boolean => {
  const ext = getFileExtension(filename);
  const documentExts = ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'pdf', 'txt'];
  return documentExts.includes(ext);
};

/**
 * 显示提示信息
 * @param title 提示内容
 * @param icon 图标，可选值：'success', 'loading', 'none'
 * @param duration 持续时间，单位毫秒
 */
export const showToast = (title: string, icon: 'success' | 'loading' | 'none' = 'none', duration: number = 2000): void => {
  wx.showToast({
    title,
    icon,
    duration
  });
};

/**
 * 显示加载提示
 * @param title 加载提示内容
 * @param mask 是否显示透明蒙层，防止触摸穿透
 */
export const showLoading = (title: string = '加载中...', mask: boolean = true): void => {
  wx.showLoading({
    title,
    mask
  });
};

/**
 * 隐藏加载提示
 */
export const hideLoading = (): void => {
  wx.hideLoading();
};

/**
 * 显示模态对话框
 * @param title 标题
 * @param content 内容
 * @param showCancel 是否显示取消按钮
 * @param confirmText 确认按钮的文字
 * @param cancelText 取消按钮的文字
 * @returns Promise对象，resolve为用户点击的按钮，'confirm'或'cancel'
 */
export const showModal = (
  title: string,
  content: string,
  showCancel: boolean = true,
  confirmText: string = '确定',
  cancelText: string = '取消'
): Promise<string> => {
  return new Promise((resolve) => {
    wx.showModal({
      title,
      content,
      showCancel,
      confirmText,
      cancelText,
      success: (res) => {
        resolve(res.confirm ? 'confirm' : 'cancel');
      },
      fail: () => {
        resolve('cancel');
      }
    });
  });
};

/**
 * 显示操作菜单
 * @param itemList 按钮的文字数组
 * @param itemColor 按钮的文字颜色
 * @returns Promise对象，resolve为用户点击的按钮索引
 */
export const showActionSheet = (itemList: string[], itemColor: string = '#000000'): Promise<number> => {
  return new Promise((resolve) => {
    wx.showActionSheet({
      itemList,
      itemColor,
      success: (res) => {
        resolve(res.tapIndex);
      },
      fail: () => {
        resolve(-1);
      }
    });
  });
};

/**
 * 获取系统信息
 * @returns Promise对象，resolve为系统信息对象
 */
export const getSystemInfo = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    wx.getSystemInfo({
      success: (res) => {
        resolve(res);
      },
      fail: (err) => {
        reject(err);
      }
    });
  });
};

/**
 * 获取网络状态
 * @returns Promise对象，resolve为网络状态对象
 */
export const getNetworkType = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    wx.getNetworkType({
      success: (res) => {
        resolve(res);
      },
      fail: (err) => {
        reject(err);
      }
    });
  });
};

/**
 * 检查网络是否可用
 * @returns Promise对象，resolve为网络是否可用
 */
export const checkNetworkAvailable = (): Promise<boolean> => {
  return new Promise((resolve) => {
    wx.getNetworkType({
      success: (res) => {
        resolve(res.networkType !== 'none');
      },
      fail: () => {
        resolve(false);
      }
    });
  });
};

/**
 * 存储数据到本地缓存
 * @param key 键名
 * @param data 数据
 * @returns Promise对象
 */
export const setStorage = (key: string, data: any): Promise<void> => {
  return new Promise((resolve, reject) => {
    wx.setStorage({
      key,
      data,
      success: () => {
        resolve();
      },
      fail: (err) => {
        reject(err);
      }
    });
  });
};

/**
 * 从本地缓存获取数据
 * @param key 键名
 * @returns Promise对象，resolve为获取到的数据
 */
export const getStorage = <T = any>(key: string): Promise<T | null> => {
  return new Promise((resolve, reject) => {
    wx.getStorage({
      key,
      success: (res) => {
        resolve(res.data as T);
      },
      fail: () => {
        resolve(null);
      }
    });
  });
};

/**
 * 从本地缓存移除指定数据
 * @param key 键名
 * @returns Promise对象
 */
export const removeStorage = (key: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    wx.removeStorage({
      key,
      success: () => {
        resolve();
      },
      fail: (err) => {
        reject(err);
      }
    });
  });
};

/**
 * 清理本地数据缓存
 * @returns Promise对象
 */
export const clearStorage = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    wx.clearStorage({
      success: () => {
        resolve();
      },
      fail: (err) => {
        reject(err);
      }
    });
  });
};

/**
 * 获取本地缓存信息
 * @returns Promise对象，resolve为缓存信息对象
 */
export const getStorageInfo = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    wx.getStorageInfo({
      success: (res) => {
        resolve(res);
      },
      fail: (err) => {
        reject(err);
      }
    });
  });
};