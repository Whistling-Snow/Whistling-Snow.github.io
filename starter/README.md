# Snow Foundation / Starter 1.1 candidate

新作品的最小可运行骨架，不是统一的成品视觉。基于正式组件快照 c2498050dd3dda5c49b040d13406a4641a5fa950。使用本分支完整 checkout，在仓库根目录运行：

```sh
node starter/create.cjs starter/example.json my-product.html
```

输出一个自包含 HTML（不覆盖已有文件），通过静态 HTTP 服务器预览。修改配置中的 name、description；产品内容从 #product-content 开始；自定义 CSS 语义 tokens 放在公共样式后。默认自带 Theme、Motion、Feedback、Dialog、Product Footer 及未启用的 Observe 白名单与授权核心，以及最小的弹窗生命周期示例。不需要运行时 npm/CDN。生成器只读取本 checkout 中的正式模块，不从网络取代码。

## 何时接入其他能力
- Install 01：仅在有实际产品 URL、manifest、独立 worker、图标及数据备份方案后接入。参考 tools/snow-foundation/README.md 与 Chronos；本模板不假装可安装。
- Observe 06：只内联公共过滤、授权模块；没有 SDK、DSN 或初始化调用，不写监控授权存储，不发送错误。具体产品如需使用，须固定 SDK 版本、确定允许的公开源码路径、默认关闭、自愿开启、提供撤回与隐私说明，按 OBSERVE.md 单独完成真实接收及上线验收。不得复制 Chronos 的 DSN。
- Product Footer：内置简洁页脚和隐私说明弹窗；按产品需要添加真实安装、反馈、更新日志入口，不提供虚假的安装或监控开关。
- Release 07：使用 snow-foundation-release-v1 分支已验收的只读 gate，按产品真实测试、候选 SHA、发布授权、文件范围及上线状态逐项核验。
- Foundation Lab：tools/snow-foundation/lab/index.html 是实际交互参考，不是新产品必需依赖。

每个产品独立决定视觉、存储与功能。生成器版本固定在本分支提交；升级公共模块前先回归测试。不会自动升级现有作品或覆盖线上文件。这里只验证最小骨架，不承诺复杂产品已满足无障碍、离线安装或生产安全要求。
