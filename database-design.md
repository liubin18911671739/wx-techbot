# 微信虚拟助教数据库设计

## 1. 数据库概述

微信虚拟助教系统使用微信云开发的云数据库作为数据存储解决方案。云数据库是基于JSON文档的NoSQL数据库，类似于MongoDB，具有高性能、高可用性和自动扩展的特点。

## 2. 集合设计

### 2.1 用户集合 (users)

存储用户基本信息和偏好设置。

```javascript
{
  _id: string,           // 主键，自动生成
  openid: string,        // 微信用户唯一标识
  nickname: string,      // 用户昵称
  avatarUrl: string,    // 用户头像URL
  grade: string,        // 年级（小学一年级、小学二年级...高中三年级）
  class: string,        // 班级
  subjects: array,      // 学习科目列表 ["语文", "数学", "英语"]
  preferences: {        // 学习偏好设置
    dailyReminder: {    // 每日学习提醒
      enabled: boolean, // 是否启用
      time: string      // 提醒时间 "20:00"
    },
    homeworkReminder: { // 作业提醒设置
      beforeDeadline: number // 截止前多少小时提醒
    },
    studyGoal: {        // 学习目标
      dailyMinutes: number // 每日学习目标时长（分钟）
    },
    notification: {     // 通知设置
      course: boolean,  // 课程通知
      homework: boolean, // 作业通知
      answer: boolean   // 答疑通知
    }
  },
  createTime: timestamp, // 创建时间
  updateTime: timestamp  // 更新时间
}
```

### 2.2 课程集合 (courses)

存储课程内容和相关信息。

```javascript
{
  _id: string,           // 主键，自动生成
  title: string,         // 课程标题
  content: string,       // 课程内容（富文本）
  subject: string,       // 科目
  grade: string,         // 年级
  resources: array,      // 资源文件ID列表
  publisher: string,     // 发布者ID（关联users集合）
  publishTime: timestamp, // 发布时间
  status: number,        // 状态：0-草稿，1-已发布
  readCount: number,     // 阅读次数
  likeCount: number,     // 点赞次数
  tags: array,           // 标签
  createTime: timestamp, // 创建时间
  updateTime: timestamp  // 更新时间
}
```

### 2.3 作业集合 (homework)

存储作业信息和相关设置。

```javascript
{
  _id: string,           // 主键，自动生成
  title: string,         // 作业标题
  content: string,       // 作业内容（富文本）
  subject: string,       // 科目
  grade: string,         // 年级
  deadline: timestamp,   // 截止时间
  publisher: string,     // 发布者ID（关联users集合）
  publishTime: timestamp, // 发布时间
  status: number,        // 状态：0-未发布，1-已发布
  attachments: array,    // 附件列表
  estimatedTime: number, // 预估完成时间（分钟）
  difficulty: number,    // 难度：1-5
  createTime: timestamp, // 创建时间
  updateTime: timestamp  // 更新时间
}
```

### 2.4 作业完成状态集合 (homework_status)

记录用户作业完成情况。

```javascript
{
  _id: string,           // 主键，自动生成
  homeworkId: string,    // 作业ID（关联homework集合）
  userId: string,        // 用户ID（关联users集合）
  status: number,        // 状态：0-未开始，1-进行中，2-已完成
  startTime: timestamp,  // 开始时间
  completeTime: timestamp, // 完成时间
  actualTime: number,    // 实际用时（分钟）
  notes: string,         // 备注
  createTime: timestamp, // 创建时间
  updateTime: timestamp  // 更新时间
}
```

### 2.5 问题集合 (questions)

存储常见问题和答案。

```javascript
{
  _id: string,           // 主键，自动生成
  question: string,      // 问题内容
  answer: string,        // 答案内容
  subject: string,       // 科目
  grade: string,         // 年级
  keywords: array,       // 关键词列表
  category: string,      // 问题分类
  views: number,         // 查看次数
  likes: number,         // 点赞次数
  isTop: boolean,        // 是否置顶
  publisher: string,     // 发布者ID（关联users集合）
  createTime: timestamp, // 创建时间
  updateTime: timestamp  // 更新时间
}
```

### 2.6 学习进度集合 (learning_progress)

记录用户学习进度数据。

```javascript
{
  _id: string,           // 主键，自动生成
  userId: string,        // 用户ID（关联users集合）
  subject: string,       // 科目
  date: string,          // 学习日期（格式：YYYY-MM-DD）
  duration: number,      // 学习时长（分钟）
  content: string,       // 学习内容描述
  progress: number,      // 进度百分比（0-100）
  courseId: string,      // 关联课程ID（可选）
  homeworkId: string,    // 关联作业ID（可选）
  notes: string,         // 学习笔记
  createTime: timestamp, // 创建时间
  updateTime: timestamp  // 更新时间
}
```

### 2.7 学习报告集合 (learning_reports)

存储生成的学习报告。

```javascript
{
  _id: string,           // 主键，自动生成
  userId: string,        // 用户ID（关联users集合）
  title: string,         // 报告标题
  type: string,          // 报告类型：weekly-周报，monthly-月报
  startDate: string,     // 开始日期（格式：YYYY-MM-DD）
  endDate: string,       // 结束日期（格式：YYYY-MM-DD）
  content: object,       // 报告内容（JSON格式）
  suggestions: array,    // 学习建议
  createTime: timestamp, // 创建时间
  updateTime: timestamp  // 更新时间
}
```

### 2.8 消息集合 (messages)

存储系统消息和通知。

```javascript
{
  _id: string,           // 主键，自动生成
  userId: string,        // 用户ID（关联users集合）
  type: string,          // 消息类型：course-课程，homework-作业，answer-答疑，system-系统
  title: string,         // 消息标题
  content: string,       // 消息内容
  relatedId: string,     // 相关内容ID
  isRead: boolean,       // 是否已读
  sendTime: timestamp,   // 发送时间
  readTime: timestamp,   // 阅读时间
  createTime: timestamp, // 创建时间
  updateTime: timestamp  // 更新时间
}
```

### 2.9 收藏集合 (favorites)

存储用户收藏的内容。

```javascript
{
  _id: string,           // 主键，自动生成
  userId: string,        // 用户ID（关联users集合）
  type: string,          // 收藏类型：course-课程，question-问题
  targetId: string,      // 收藏目标ID
  createTime: timestamp, // 创建时间
  updateTime: timestamp  // 更新时间
}
```

### 2.10 系统配置集合 (system_config)

存储系统配置信息。

```javascript
{
  _id: string,           // 主键，自动生成
  key: string,           // 配置键
  value: string,         // 配置值
  description: string,   // 配置描述
  updateTime: timestamp  // 更新时间
}
```

## 3. 索引设计

为了提高查询性能，需要在以下字段上创建索引：

### 3.1 用户集合 (users)
- openid: 唯一索引
- grade: 普通索引
- subjects: 普通索引

### 3.2 课程集合 (courses)
- subject: 普通索引
- grade: 普通索引
- status: 普通索引
- publishTime: 普通索引
- publisher: 普通索引

### 3.3 作业集合 (homework)
- subject: 普通索引
- grade: 普通索引
- status: 普通索引
- deadline: 普通索引
- publisher: 普通索引

### 3.4 作业完成状态集合 (homework_status)
- homeworkId: 普通索引
- userId: 普通索引
- status: 普通索引
- (homeworkId, userId): 复合索引

### 3.5 问题集合 (questions)
- subject: 普通索引
- grade: 普通索引
- category: 普通索引
- keywords: 普通索引
- views: 普通索引（降序）

### 3.6 学习进度集合 (learning_progress)
- userId: 普通索引
- subject: 普通索引
- date: 普通索引
- (userId, date): 复合索引

### 3.7 学习报告集合 (learning_reports)
- userId: 普通索引
- type: 普通索引
- startDate: 普通索引
- endDate: 普通索引

### 3.8 消息集合 (messages)
- userId: 普通索引
- type: 普通索引
- isRead: 普通索引
- sendTime: 普通索引（降序）

### 3.9 收藏集合 (favorites)
- userId: 普通索引
- type: 普通索引
- targetId: 普通索引
- (userId, type, targetId): 复合唯一索引

### 3.10 系统配置集合 (system_config)
- key: 唯一索引

## 4. 数据安全与权限

### 4.1 数据安全
- 敏感数据加密存储
- 用户隐私保护
- 数据传输加密
- 定期数据备份

### 4.2 权限控制
- 用户只能访问自己的数据
- 管理员可以访问所有数据
- 数据读写权限控制
- 敏感操作日志记录

## 5. 数据初始化

### 5.1 系统配置初始化
```javascript
// 系统配置初始化数据
const systemConfigs = [
  { key: 'app_name', value: '微信虚拟助教', description: '应用名称' },
  { key: 'app_version', value: '1.0.0', description: '应用版本' },
  { key: 'default_homework_reminder', value: '24', description: '默认作业提醒时间（小时）' },
  { key: 'default_daily_study_goal', value: '60', description: '默认每日学习目标（分钟）' }
];
```

### 5.2 示例问题初始化
```javascript
// 示例问题初始化数据
const sampleQuestions = [
  {
    question: '如何提高数学成绩？',
    answer: '提高数学成绩需要：1. 掌握基础知识；2. 多做练习题；3. 总结解题方法；4. 及时解决疑问。',
    subject: '数学',
    grade: '通用',
    keywords: ['数学', '成绩', '提高', '方法'],
    category: '学习方法'
  }
];
```

## 6. 数据库优化建议

### 6.1 查询优化
- 合理使用索引
- 避免全表扫描
- 使用分页查询
- 优化复杂查询

### 6.2 存储优化
- 定期清理过期数据
- 压缩大文本字段
- 合理使用云存储
- 监控存储使用情况

### 6.3 性能优化
- 使用缓存策略
- 优化数据结构
- 减少不必要查询
- 监控查询性能