# Whistling Snow

独立个人站点与工具集，包含 **时序 Chronos.** 选课规划工具。

## 时序 Chronos.

在线入口：[`tools/course-planner.html`](tools/course-planner.html)（[线上地址](https://whistling-snow.github.io/tools/course-planner.html)）

### 主要功能
- **选课与周次管理**：支持手动添加、Excel 批量粘贴、AI 辅助导入与课程库复用；支持全学期、起止周、单双周及自定义周次规则。
- **自动排课与偏好**：可按「课程数量优先」或「个人偏好优先」自动求解，支持避开早八、晚课与指定工作日空闲，并可锁定已选班次。
- **精确到教学周的冲突检测**：红色标注确定冲突，橙色标注潜在冲突／周次待确认；可按全部周或任意单周查看。
- **2–3 套方案同屏对比**：支持切换基准方案、同步筛选教学周，并自动汇总指标与课程／班次差异。
- **自定义作息时间**：可在「管理 → 节次作息时间」中调整 6 大节显示时间，并同步应用于课表与导出图片。
- **导出与离线使用**：支持导出 PNG 课表图片、打印 / PDF、完整 JSON 备份与操作前快照恢复；支持安装为 PWA 独立应用并离线打开。

### 数据与隐私
- 课程、方案和偏好设置**仅保存在当前浏览器的 `localStorage`**，无需登录，不上传选课数据。
- 错误监控（Sentry）**默认关闭**，需在页脚「隐私设置」中手动开启后才会发送脱敏错误元数据。
- 访问统计与反馈功能绑定于 `https://whistling-snow.github.io`；Fork 或自部署到其他域名时，相关请求会被 `location.origin` 守卫自动禁用，不会向原作者后台上报数据。

### 本地预览 / 自部署
这是一个纯静态项目，无需构建步骤：

```bash
# 任选一种静态服务器即可
python -m http.server 8000
# 或
npx serve .
```

然后访问 `http://localhost:8000/tools/course-planner.html`。

> 提示：Service Worker 离线缓存需在 HTTPS 或 `localhost` 环境下启用。

## 开源协议
本项目采用 [MIT License](LICENSE) 开源。`tools/course-planner.html` 内联的第三方 SDK（`@sentry/browser`）同样采用 MIT 协议，完整声明见文件内 `#snow-observe-licenses`。
