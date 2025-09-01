# 微信虚拟助教系统架构设计

## 系统概述

本系统是基于微信小程序和云开发的虚拟助教应用，面向K12学生，提供课程内容推送、作业提醒、答疑解惑和学习进度跟踪等核心功能。

## 系统架构图

```mermaid
graph TB
    subgraph "客户端层"
        A[微信小程序]
        B[用户界面]
        C[数据展示]
        D[用户交互]
    end
    
    subgraph "云开发层"
        E[云函数]
        F[云数据库]
        G[云存储]
        H[云调用]
    end
    
    subgraph "功能模块层"
        I[用户管理模块]
        J[课程内容推送模块]
        K[作业提醒模块]
        L[答疑解惑模块]
        M[学习进度跟踪模块]
    end
    
    subgraph "数据层"
        N[用户数据]
        O[课程数据]
        P[作业数据]
        Q[问答数据]
        R[学习进度数据]
    end
    
    A --> E
    B --> I
    C --> J
    C --> K
    C --> L
    C --> M
    D --> E
    
    E --> F
    E --> G
    E --> H
    
    I --> N
    J --> O
    K --> P
    L --> Q
    M --> R
    
    F --> N
    F --> O
    F --> P
    F --> Q
    F --> R
```

## 核心功能模块设计

### 1. 用户管理模块

**功能描述**：
- 用户注册/登录
- 个人信息管理
- 学生年级/科目设置
- 学习偏好配置

**技术实现**：
- 使用微信云开发提供的用户管理能力
- 微信授权登录
- 用户信息存储在云数据库中

### 2. 课程内容推送模块

**功能描述**：
- 课程信息管理
- 课程内容发布
- 定时推送机制
- 课程内容展示

**技术实现**：
- 云函数实现定时任务
- 云数据库存储课程信息
- 云存储保存课程资源（图片、视频等）
- 微信模板消息推送

### 3. 作业提醒模块

**功能描述**：
- 作业信息管理
- 作业发布功能
- 定时提醒设置
- 作业完成状态跟踪

**技术实现**：
- 云函数实现定时提醒
- 云数据库存储作业信息
- 用户作业状态管理
- 消息订阅推送

### 4. 答疑解惑模块（基础版）

**功能描述**：
- 常见问题库建设
- 关键词匹配问答系统
- 人工客服对接接口
- 问题分类与搜索功能

**技术实现**：
- 云数据库存储问题库
- 云函数实现关键词匹配
- 简单的搜索算法
- 人工客服对接预留接口

### 5. 学习进度跟踪模块

**功能描述**：
- 学习数据采集
- 学习进度可视化
- 学习报告生成
- 学习建议推送

**技术实现**：
- 云数据库存储学习数据
- 云函数处理数据分析
- 图表展示学习进度
- 基于规则的学习建议生成

## 数据库设计

### 用户集合 (users)
```javascript
{
  _id: string,
  openid: string,
  nickname: string,
  avatarUrl: string,
  grade: string,        // 年级
  subjects: array,      // 科目列表
  preferences: object,   // 学习偏好
  createTime: timestamp,
  updateTime: timestamp
}
```

### 课程集合 (courses)
```javascript
{
  _id: string,
  title: string,
  content: string,
  subject: string,      // 科目
  grade: string,        // 年级
  resources: array,     // 资源文件ID列表
  publishTime: timestamp,
  publisher: string,    // 发布者ID
  status: number        // 状态：0-草稿，1-已发布
}
```

### 作业集合 (homework)
```javascript
{
  _id: string,
  title: string,
  content: string,
  subject: string,      // 科目
  grade: string,        // 年级
  deadline: timestamp,   // 截止时间
  publisher: string,    // 发布者ID
  status: number        // 状态：0-未发布，1-已发布
}
```

### 作业完成状态集合 (homework_status)
```javascript
{
  _id: string,
  homeworkId: string,   // 作业ID
  userId: string,       // 用户ID
  status: number,       // 状态：0-未开始，1-进行中，2-已完成
  completeTime: timestamp,
  updateTime: timestamp
}
```

### 问题集合 (questions)
```javascript
{
  _id: string,
  question: string,
  answer: string,
  subject: string,      // 科目
  grade: string,        // 年级
  keywords: array,      // 关键词
  category: string,     // 问题分类
  views: number,        // 查看次数
  createTime: timestamp
}
```

### 学习进度集合 (learning_progress)
```javascript
{
  _id: string,
  userId: string,       // 用户ID
  subject: string,      // 科目
  date: string,         // 学习日期
  duration: number,     // 学习时长（分钟）
  content: string,      // 学习内容
  progress: number,     // 进度百分比
  createTime: timestamp
}
```

## 技术栈

- **前端**：微信小程序原生开发 + TypeScript
- **后端**：微信云开发（云函数、云数据库、云存储）
- **UI组件**：Vant Weapp 或自定义组件
- **图表库**：ECharts for 小程序
- **开发工具**：微信开发者工具

## 开发计划

### 第一阶段：基础框架搭建（1-2周）
- 微信小程序注册与基础配置
- 云开发环境搭建
- 项目基础框架搭建
- 用户管理模块开发

### 第二阶段：核心功能开发（3-4周）
- 课程内容推送功能开发
- 作业提醒功能开发
- 答疑解惑基础功能开发
- 学习进度跟踪功能开发

### 第三阶段：测试与优化（1-2周）
- 功能测试
- 性能优化
- 用户体验优化
- 兼容性测试

### 第四阶段：部署与上线（1周）
- 小程序审核与发布
- 云环境配置
- 数据初始化
- 上线后监控与维护

## 后续迭代计划

### AI功能增强
- 集成AI大模型实现智能问答
- 基于AI的学习内容推荐
- 智能学习路径规划

### 功能扩展
- 学习社区功能
- 家长监管功能
- 学习成就系统
- 个性化学习报告