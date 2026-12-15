# Observe 06 candidate distribution

The previously tested SDK bundle SHA-256 is d046aa73fb0ad63203be28b6611293c12068c8a511cbe40d4249f333785bc427. Exact dependency lock SHA-256 is 0d54de3d94cc77dd01c741fe9bf00d885f60a61c1c3ebd94647f86d3d552bd95, archived in the private receipt CI artifact and checked in byte-identically at observe-build/package-lock.json. The build rejects dependency or output drift. Candidate CI copies the checked-in lock, verifies its digest, installs with npm ci, and packages the unchanged Chronos shell plus the reviewed Observe module, SDK and bundled third-party notices.

The candidate configuration is explicitly disabled and contains no actual DSN. The builder does not support production activation, publication, or modifying the live site. The generated artifact is a candidate, not a deployed release. Real browser receipt was validated separately in an isolated private candidate; no user data was involved.

Proposed production privacy disclosure (not yet approved): 启用错误监控后，时序仅向 Sentry 欧洲节点发送错误类型、公开源码位置、产品版本及必要的事件编号，用于排查故障。不会发送课表、账号、备份、原始报错文本或操作记录；离线错误不补传。网络连接本身可能暴露 IP 等连接信息，Sentry 设置要求不存储 IP。错误监控不可用不影响时序正常使用。

Before activation: confirm notice, saved Sentry organization privacy settings, free plan / budget, explicit approval; freeze the actual enabled HTML and verify it through Release 07 and browser tests before changing main. No real DSN belongs in this disabled candidate.
