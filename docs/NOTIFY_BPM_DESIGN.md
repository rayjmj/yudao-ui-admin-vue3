# 审批流程 + 站内信 + 推送 设计说明

## 目标

- **Web 端**：审批从发起到结束，申请人、审批人、抄送人均在「站内信」收到通知；通知中心弹窗可查看并在弹窗内跳转进行审批操作。
- **App 端**：对应用户收到推送通知，点击可打开审批相关页面。

---

## 一、后端改造（yudao-cloud）

### 1.1 站内信与审批的关联

- **扩展站内信消息**（或模板参数）支持业务跳转：
  - 方案 A：表 `system_notify_message` 增加字段 `business_type`、`business_id`（或 `biz_key` JSON：`{ processInstanceId, taskId }`）。
  - 方案 B：沿用现有 `template_params`，约定审批类模板在 params 中传入 `processInstanceId`、`taskId`（可选），前端解析后跳转。
- **BPM 流程节点发送站内信**：在以下时机调用站内信发送（及推送，见下）：
  - 流程发起成功：通知申请人（可选）、下一节点审批人。
  - 任务创建/分配：通知当前节点审批人（待办）。
  - 审批通过/拒绝：通知申请人（审批结果）；若还有下一节点，通知下一节点审批人。
  - 流程结束（通过/拒绝/取消）：通知申请人、抄送人。
- 使用现有 `NotifyTemplateService.sendNotify` 或扩展为「按用户列表 + 模板 + 业务参数」发送，并在创建 `NotifyMessage` 时写入 `business_type`、`business_id` 或把 `processInstanceId`、`taskId` 写入模板参数。

### 1.2 站内信模板约定（若用 templateParams）

- 审批相关模板的 `template_params` 建议包含（示例）：
  - `processInstanceId`：流程实例 ID，用于跳转详情。
  - `taskId`：任务 ID，用于待办项直接定位到任务（可选）。
  - `processName`、`taskName` 等用于展示（可选）。
- 前端根据 `templateCode` 前缀（如 `bpm_`）或 `businessType` 判断为审批类，并解析 `templateParams` 得到跳转参数。

### 1.3 App 端推送

- **推送通道**：Expo Push、或现有移动端推送服务（如个推、极光等）。
- **时机**：与站内信一致（流程发起、任务到达、审批结果、流程结束），对「接收人」在调用站内信的同时调用推送接口，推送内容可复用模板标题/内容。
- **跳转**：推送 payload 中携带 `processInstanceId`、`taskId`（可选），App 打开时根据参数跳转到流程详情/任务审批页。

---

## 二、Web 端实现（yudao-ui-admin-vue3）

### 2.1 已做 / 将做

- **通知中心弹窗**（`Message.vue`）：
  - 未读列表展示；空状态提示。
  - 每条消息可点击：标记已读；若为审批类（通过 `templateCode` 或 `templateParams` 判断），显示「去审批」并跳转 `BpmProcessInstanceDetail`（传 `id=processInstanceId`、`taskId=taskId`）。
- **我的站内信**（`system/notify/my`）：
  - 列表与详情中，审批类消息展示「去审批」按钮，跳转流程详情。
- **类型扩展**：`NotifyMessageVO` 支持可选 `businessType`、`businessId`；若后端用 `templateParams` 传 JSON，前端解析得到 `processInstanceId`、`taskId` 用于跳转。

### 2.2 路由

- 流程详情（含任务审批）：`BpmProcessInstanceDetail`，query：`id`（流程实例 ID）、`taskId`（可选）、`activityId`（可选）。

---

## 三、App 端实现（yudao-ui-admin-app）

- **推送注册**：登录后上报 device token（Expo Push Token 或厂商 token）到后端。
- **推送接收**：收到推送后解析 `processInstanceId`、`taskId`，跳转到 App 内「流程详情/审批」页（与 Web 的 BpmProcessInstanceDetail 对应）。
- **站内信**：若 App 有站内信列表/红点，可调同一套站内信接口（如 `/system/notify-message/get-unread-list`），列表项点击同样跳转审批页。

### 3.1 App 推送实现步骤（建议）

1. **依赖**：`expo-notifications`（Expo 项目）或厂商 SDK；后端需提供「上报 token」接口（如 `POST /member/user/update-push-token`）。
2. **注册 token**：在登录成功或 `_layout` 中请求推送权限，获取 token 后调用后端接口保存。
3. **监听推送**：`addNotificationResponseReceivedListener`（点击通知）中读取 `notification.request.content.data`，若含 `processInstanceId`，则 `router.push('/approval/[id]'` 或 `router.replace({ pathname: '/approval/detail', params: { id: processInstanceId, taskId } })`（以实际路由为准）。
4. **前台展示**：可选使用 `setNotificationHandler` 决定前台是否弹横幅；后台/退出时由系统展示。
5. **站内信入口**：工作台或「我的」增加「站内信」入口，调用与 Web 相同的站内信接口，列表项点击跳转 `app/approval/[id].tsx` 或详情页并带上 `taskId`。

---

## 四、已实现清单

### 后端（yudao-cloud）

- **BPM 站内信**：`BpmMessageServiceImpl` 在流程发起、任务分配、审批通过/拒绝、任务超时时调用 `NotifyMessageSendApi.sendSingleMessageToAdmin`，模板参数含 `processInstanceId`、`taskId`（见 `sql/mysql/bpm_notify_template.sql`）。
- **流程发起成功**：`sendMessageWhenProcessInstanceCreated`，在 `createProcessInstance0` 中调用，通知申请人。
- **App 推送**：`AppPushApi` + `AppPushApiImpl`，按用户多端 Token 分发：**iOS** 用 `ExpoPushSender`（Expo Push），**Android** 用 `AliyunPushSender`（阿里云移动推送）。Token 由 App 调用 `PUT /system/push-token/save?token=xxx&platform=ios|android` 上报（需登录）。
- **push_token 表**：含 `platform`（ios/android），唯一键 `uk_user_type_platform_tenant`；`PushTokenService.getTokensByUser` 返回该用户所有平台 Token 用于分发。
- **阿里云推送配置**：`yudao.push.aliyun`（enabled、app-key、access-key-id、access-key-secret、region-id）；未配置或未启用时 Android 不发送。

### App（yudao-ui-admin-app）

- **iOS**：`expo-notifications`；`registerForPushNotificationsAsync` 取 Expo Push Token，`savePushToken(token, 'ios')` 上报；点击通知由 `addNotificationResponseListener` 处理并跳转审批。
- **Android**：接入阿里云移动推送。`savePushToken(deviceId, 'android')` 上报 DeviceId；点击通知由 `addAliyunNotificationOpenListener`（含冷启动 `getInitialMessage`）解析 `extras.processInstanceId/taskId` 并跳转审批。**需在 App 工程中**：
  1. 安装依赖：`npm i react-native-aliyun-push`（或 `pnpm add react-native-aliyun-push`）。
  2. 在 Android 原生按该库文档配置阿里云 AppKey 等（推送需**真机**测试，模拟器不支持）。
- **站内信列表**：`app/notify/index.tsx` 拉取未读站内信，点击审批类消息跳转审批详情；入口在「我」页「站内信」。

---

## 五、流程小结

| 节点         | 通知对象         | 站内信 | App 推送 |
|--------------|------------------|--------|----------|
| 发起成功     | 申请人、下一节点审批人 | ✓      | ✓        |
| 任务到达     | 当前审批人       | ✓      | ✓        |
| 审批通过/拒绝 | 申请人、下一节点审批人 | ✓      | ✓        |
| 流程结束     | 申请人、抄送人   | ✓      | ✓        |

后端在 BPM 流程引擎回调或服务中，在以上节点调用「站内信发送」+「推送发送」即可；前端/App 只消费站内信列表与推送 payload，并做跳转与展示。
