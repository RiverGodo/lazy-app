# 智运司机端

## 项目简介

智运司机端是一款基于 uni-app 框架开发的移动端应用，主要面向司机和承运商用户，提供运单管理、委托管理、财务结算等核心功能。

## 技术栈

- **框架**: uni-app (Vue 3)
- **UI组件库**: vk-uview-ui
- **地图服务**: 高德地图
- **推送服务**: 极光推送 (JPush)
- **加密库**: crypto-js
- **统计服务**: 友盟统计

## 项目结构

```
LAZY-HZ-APP/
├── api/                    # API 接口定义
│   ├── common.js          # 通用接口
│   ├── dict.js            # 字典接口
│   ├── login.js           # 登录接口
│   └── JDWL/              # 京东物流相关接口
├── common/                # 公共工具类
│   ├── axios.js           # HTTP 请求封装
│   ├── request.js         # 请求拦截器
│   ├── util.js            # 工具函数
│   ├── md5.js             # MD5 加密
│   ├── gpsToAmap.js       # GPS 转高德坐标
│   └── ...
├── components/            # 公共组件
│   ├── Form/              # 表单组件
│   ├── table/             # 表格组件
│   ├── Upload/            # 上传组件
│   └── ...
├── pages/                 # 页面文件
│   ├── index/             # 登录注册
│   ├── tab01/             # 首页
│   ├── tab02/             # 委托
│   ├── tab03/             # 运单
│   ├── tab05/             # 我的
│   ├── JDWL/              # 京东物流模块
│   ├── hz/                # 货主相关
│   └── common/            # 公共页面
├── store/                 # 状态管理
├── static/                # 静态资源
└── uni_modules/           # uni-app 插件
```

## 主要功能模块

### 1. 用户认证
- 登录/注册
- 角色选择（司机/承运商/货主）
- 密码修改
- 验证码登录

### 2. 首页 (tab01)
- 消息通知
- 系统公告
- 快捷功能入口

### 3. 委托管理 (tab02)
- 委托单列表
- 委托单详情
- 接单确认
- 派车配载

### 4. 运单管理 (tab03)
- 运单列表
- 运单详情
- 签收管理
- 入厂签到
- 二维码扫描
- 异常上报
- 行程轨迹

### 5. 我的 (tab05)
- 个人信息
- 设置
- 财务结算
  - 对账管理
  - 结算单
  - 发票管理
  - 付款/应付管理
- 关于我们

### 6. 其他功能
- 订阅货源
- 排队信息
- 地图定位
- 文件上传（图片/视频）
- 数据字典管理

## 环境配置

### 开发环境要求
- Node.js >= 14.x
- HBuilderX 或 VS Code
- 微信开发者工具（小程序开发）

### 安装依赖

```bash
# 使用 npm
npm install

# 或使用 pnpm
pnpm install
```

### 配置说明

#### 1. API 地址配置
在 `App.vue` 中配置 `BaseURL`：

```javascript
globalData: {
  BaseURL: "http://your-api-domain.com/",
  // ...
}
```

#### 2. 高德地图配置
在 `manifest.json` 中配置高德地图 AppKey：
- iOS: `appkey_ios`
- Android: `appkey_android`

#### 3. 极光推送配置
在 `manifest.json` 中配置极光推送相关参数：
- Android AppKey
- iOS AppKey
- 各厂商推送配置

## 运行项目

### H5 开发
```bash
npm run dev:h5
```

### 微信小程序
```bash
npm run dev:mp-weixin
```

### App 开发
使用 HBuilderX 打开项目，选择运行到手机或模拟器。

## 构建打包

### H5 构建
```bash
npm run build:h5
```

### 微信小程序构建
```bash
npm run build:mp-weixin
```

### App 打包
使用 HBuilderX 进行云打包或本地打包。

## 版本信息

- **当前版本**: 3.0.2406.09
- **版本号**: 100
- **系统代码**: LAZY

## 注意事项

1. **API 地址**: 开发前请确认 `App.vue` 中的 `BaseURL` 配置正确
2. **地图服务**: 使用高德地图需要申请对应的 AppKey
3. **推送服务**: 极光推送需要配置各厂商的推送参数
4. **权限配置**: App 端需要配置相应的权限（相机、定位、通讯录等）
5. **环境切换**: 可通过修改 `App.vue` 中的 `BaseURL` 切换测试/生产环境

## 开发规范

- 使用 Vue 3 Composition API
- 遵循 uni-app 开发规范
- 组件命名采用 PascalCase
- 页面文件使用 kebab-case
- API 接口统一在 `api` 目录管理
- 公共工具函数放在 `common` 目录

## 许可证

Copyright ©

## 👥 作者

- **wsq** - 924384288@qq.com （需要后端代码请联系我）

## ☕ 支持作者

如果这个项目对你有帮助，请作者喝杯奶茶吧！

![打赏二维码](https://raw.githubusercontent.com/RiverGodo/gallery/main/pay.png)