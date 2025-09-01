# 微信小程序云开发环境配置指南

## 1. 云开发简介

微信小程序云开发是微信团队提供的一套后端云服务，开发者无需搭建服务器，即可使用云端能力。云开发提供的主要功能包括：

- 云数据库：JSON 格式的数据库，支持实时数据推送
- 云存储：支持文件上传下载，支持 CDN 加速
- 云函数：在云端运行的代码，无需管理服务器
- 云调用：基于云函数免鉴权使用小程序开放接口的能力

## 2. 开通云开发

### 2.1 前提条件

- 已注册微信小程序账号
- 已获取 AppID
- 小程序已发布或处于开发状态

### 2.2 开通步骤

1. 登录[微信公众平台](https://mp.weixin.qq.com/)
2. 进入小程序管理后台
3. 点击左侧菜单栏的"云开发"选项
4. 点击"开通"按钮
5. 阅读并同意《微信小程序云开发服务协议》
6. 选择环境名称（例如：dev、test、prod等）
7. 选择环境配额（根据项目需求选择）
8. 点击"立即开通"按钮

### 2.3 环境配置

1. 开通后，系统会自动创建一个环境，并分配一个环境 ID
2. 记录环境 ID，后续开发中需要使用
3. 可以根据需要创建多个环境（开发环境、测试环境、生产环境等）

## 3. 开发者工具配置

### 3.1 创建云开发项目

1. 打开微信开发者工具
2. 点击"+"号创建新项目
3. 填写项目名称、选择项目目录、填写 AppID
4. 选择"不使用云服务"或"使用云服务"
5. 点击"创建"按钮

### 3.2 配置云开发环境

1. 在项目根目录下创建 `project.config.json` 文件（如果不存在）
2. 在文件中添加云开发相关配置：

```json
{
  "miniprogramRoot": "miniprogram/",
  "cloudfunctionRoot": "cloudfunctions/",
  "setting": {
    "urlCheck": true,
    "es6": true,
    "enhance": true,
    "postcss": true,
    "preloadBackgroundData": false,
    "minified": true,
    "newFeature": false,
    "coverView": true,
    "nodeModules": false,
    "autoAudits": false,
    "showShadowRootInWxmlPanel": true,
    "scopeDataCheck": false,
    "uglifyFileName": false,
    "checkInvalidKey": true,
    "checkSiteMap": true,
    "uploadWithSourceMap": true,
    "compileHotReLoad": false,
    "lazyloadPlaceholderEnable": false,
    "useMultiFrameRuntime": true,
    "useApiHook": true,
    "useApiHostProcess": true,
    "babelSetting": {
      "ignore": [],
      "disablePlugins": [],
      "outputPath": ""
    },
    "enableEngineNative": false,
    "useIsolateContext": true,
    "userConfirmedBundleSwitch": false,
    "packNpmManually": false,
    "packNpmRelationList": [],
    "minifyWXSS": true,
    "disableUseStrict": false,
    "minifyWXML": true,
    "showES6CompileOption": false,
    "useCompilerPlugins": false
  },
  "compileType": "miniprogram",
  "libVersion": "2.19.4",
  "appid": "YOUR_APPID",
  "projectname": "YOUR_PROJECT_NAME",
  "debugOptions": {
    "hidedInDevtools": []
  },
  "scripts": {},
  "staticServerOptions": {
    "baseURL": "",
    "servePath": ""
  },
  "isGameTourist": false,
  "condition": {
    "search": {
      "list": []
    },
    "conversation": {
      "list": []
    },
    "game": {
      "list": []
    },
    "plugin": {
      "list": []
    },
    "gamePlugin": {
      "list": []
    },
    "miniprogram": {
      "list": []
    }
  },
  "cloudfunctionTemplateRoot": "cloudfunctionTemplate/",
  "cloudbaseRoot": "cloudbase/",
  "cloudfunctionRoot": "cloudfunctions/"
}
```

3. 在项目根目录下创建 `cloudfunctions` 文件夹，用于存放云函数

## 4. 初始化云开发

### 4.1 在 app.js 中初始化云开发

```javascript
// app.js
App({
  onLaunch: function () {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
    } else {
      wx.cloud.init({
        traceUser: true,
        env: 'YOUR_ENV_ID' // 替换为你的云环境 ID
      })
    }

    this.globalData = {
      openid: '',
      isLoggedIn: false
    }
  },

  checkLoginStatus: function() {
    return this.globalData.isLoggedIn;
  }
})
```

### 4.2 在页面中使用云开发

```javascript
// pages/index/index.js
const app = getApp()

Page({
  onLoad: function() {
    // 获取用户 openid
    this.getOpenid();
  },

  getOpenid: function() {
    wx.cloud.callFunction({
      name: 'login',
      data: {},
      success: res => {
        console.log('[云函数] [login] user openid: ', res.result.openid)
        app.globalData.openid = res.result.openid
        app.globalData.isLoggedIn = true
      },
      fail: err => {
        console.error('[云函数] [login] 调用失败', err)
      }
    })
  }
})
```

## 5. 创建云函数

### 5.1 创建登录云函数

1. 在 `cloudfunctions` 文件夹下创建 `login` 文件夹
2. 在 `login` 文件夹下创建 `index.js` 文件
3. 编写登录云函数代码：

```javascript
// cloudfunctions/login/index.js
const cloud = require('wx-server-sdk')
cloud.init()

exports.main = async (event, context) => {
  // 获取 openid
  const wxContext = cloud.getWXContext()

  return {
    openid: wxContext.OPENID,
    appid: wxContext.APPID,
    unionid: wxContext.UNIONID,
  }
}
```

### 5.2 部署云函数

1. 在微信开发者工具中，右键点击 `login` 文件夹
2. 选择"上传并部署：云端安装依赖（云端安装依赖）"
3. 等待部署完成

## 6. 配置云数据库

### 6.1 创建集合

1. 在微信开发者工具中，点击"云开发"按钮
2. 选择"数据库"选项卡
3. 点击"+"号创建集合
4. 输入集合名称（例如：users、courses、homeworks 等）
5. 选择权限设置（建议选择"自定义"权限，根据需要配置读写权限）

### 6.2 添加数据

1. 选择创建的集合
2. 点击"添加记录"按钮
3. 输入 JSON 格式的数据
4. 点击"确定"按钮

### 6.3 在小程序中操作数据库

```javascript
// 添加数据
const db = wx.cloud.database()
db.collection('users').add({
  data: {
    name: '张三',
    age: 18,
    createTime: new Date()
  },
  success: res => {
    console.log('添加数据成功', res)
  },
  fail: err => {
    console.error('添加数据失败', err)
  }
})

// 查询数据
db.collection('users').where({
  name: '张三'
}).get({
  success: res => {
    console.log('查询数据成功', res.data)
  },
  fail: err => {
    console.error('查询数据失败', err)
  }
})

// 更新数据
db.collection('users').doc('DOCUMENT_ID').update({
  data: {
    age: 20
  },
  success: res => {
    console.log('更新数据成功', res)
  },
  fail: err => {
    console.error('更新数据失败', err)
  }
})

// 删除数据
db.collection('users').doc('DOCUMENT_ID').remove({
  success: res => {
    console.log('删除数据成功', res)
  },
  fail: err => {
    console.error('删除数据失败', err)
  }
})
```

## 7. 配置云存储

### 7.1 上传文件

```javascript
// 选择图片并上传
wx.chooseImage({
  count: 1,
  sizeType: ['compressed'],
  sourceType: ['album', 'camera'],
  success: res => {
    const tempFilePaths = res.tempFilePaths
    wx.cloud.uploadFile({
      cloudPath: 'images/' + new Date().getTime() + '.png', // 云存储路径
      filePath: tempFilePaths[0], // 本地文件路径
      success: res => {
        console.log('上传文件成功', res.fileID)
        // 获取文件链接
        wx.cloud.getTempFileURL({
          fileID: res.fileID,
          success: res => {
            console.log('获取文件链接成功', res.result.tempFileURL)
          },
          fail: err => {
            console.error('获取文件链接失败', err)
          }
        })
      },
      fail: err => {
        console.error('上传文件失败', err)
      }
    })
  }
})
```

### 7.2 下载文件

```javascript
// 下载文件
wx.cloud.downloadFile({
  fileID: 'CLOUD_FILE_ID', // 云文件 ID
  success: res => {
    console.log('下载文件成功', res.tempFilePath)
    // 保存到本地
    wx.saveImageToPhotosAlbum({
      filePath: res.tempFilePath,
      success: res => {
        console.log('保存图片成功')
      },
      fail: err => {
        console.error('保存图片失败', err)
      }
    })
  },
  fail: err => {
    console.error('下载文件失败', err)
  }
})
```

## 8. 配置安全规则

### 8.1 数据库安全规则

1. 在微信开发者工具中，点击"云开发"按钮
2. 选择"数据库"选项卡
3. 点击"安全规则"选项卡
4. 根据需要配置安全规则，例如：

```json
{
  "read": true,
  "write": "doc._openid == auth.openid"
}
```

### 8.2 存储安全规则

1. 在微信开发者工具中，点击"云开发"按钮
2. 选择"存储"选项卡
3. 点击"权限设置"选项卡
4. 根据需要配置权限，例如：

```json
{
  "read": true,
  "write": "resource._openid == auth.openid"
}
```

## 9. 注意事项

1. **环境 ID**：请确保在 `wx.cloud.init` 中正确配置了环境 ID。
2. **权限设置**：合理设置数据库和存储的权限，避免数据泄露。
3. **资源限制**：云开发有免费额度限制，超出部分需要付费，请关注资源使用情况。
4. **数据备份**：定期备份重要数据，避免数据丢失。
5. **性能优化**：合理使用云函数和数据库，避免不必要的请求和查询。

## 10. 常见问题

### Q: 云开发如何收费？
A: 云开发提供免费额度，超出部分按量付费。具体收费标准请参考[微信云开发价格说明](https://developers.weixin.qq.com/miniprogram/dev/wxcloud/billing/price.html)。

### Q: 如何切换云开发环境？
A: 在 `wx.cloud.init` 中修改 `env` 参数为对应环境的 ID。

### Q: 云函数如何调试？
A: 在微信开发者工具中，可以本地调试云函数，也可以在云端调试。

### Q: 如何提高数据库查询性能？
A: 可以创建索引、优化查询条件、避免全表扫描等方式提高性能。

### Q: 云存储文件如何永久有效？
A: 云存储文件默认永久有效，但需要注意文件访问权限设置。

---

**注意**：本指南仅提供云开发环境配置的指导，具体操作请以微信官方文档为准。如有疑问，请参考[微信云开发官方文档](https://developers.weixin.qq.com/miniprogram/dev/wxcloud/basis/getting-started.html)。