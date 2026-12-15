# Snow Foundation / Starter 1.0 candidate

新作品的最小可运行骨架，不是统一的成品视觉。基于正式组件快照 d74d7d6a6e46ff6f62103d55f6226b05a3e1bc90。使用本分支完整 checkout，在仓库根目录运行：

```sh
node starter/create.cjs starter/example.json my-product.html
```

输出一个自包含 HTML（不覆盖已有文件），通过静态 HTTP 服务器预览。修改配置中的 name、description；产品内容从 #product-content 开始；自定义 CSS 语义 tokens 放在公共样式后。默认自带 Theme、Motion、Feedback、Dialog，以及最小的弹窗生命周期示例。不需要运行时 npm/CDN。生成器只读取本 checkout 中的正式模块，不从网络取代码。

## 何时接入其他能力
- Install 01：仅在有实际产品 URL、manifest、独立 worker、图标及数据备份方案后接入。参考 tools/snow-foundation/README.md 与 Chronos；本模板不假装可安装。
- Observe 06：未启用；必须另外确认隐私边界、Sentry 项目及采集规则，不能默认开启。
- Release 07：使用 snow-foundation-release-v1 分支已验收的只读 gate，按产品真实测试、候选 SHA、发布授权、文件范围及上线状态逐项核验。
- Foundation Lab：tools/snow-foundation/lab/index.html 是实际交互参考，不是新产品必需依赖。

每个产品独立决定视觉、存储与功能。生成器版本固定在本分支提交；升级公共模块前先回归测试。不会自动升级现有作品或覆盖线上文件。这里只验证最小骨架，不承诺复杂产品已满足无障碍、离线安装或生产安全要求。
