# 片刻 0.5.5 · 构建 20

这次更新了「放松一下 → 呼吸引导」。选好 3、5 或 10 分钟，点「开始」，就能跟着画面和声音练习。

- 每轮 12 秒。用鼻子吸气 4 秒，屏息 2 秒，再用嘴缓缓呼气 6 秒。水波、烟圈和计时圆点同步变化。
- 开启人声后，前两轮由 Marin AI 女声带练，先讲动作，再介绍提示音。第三轮开始，高音提示吸气，长音提示屏息，低音提示呼气。只开提示音时，第一轮就能听到这三种声音。
- 修复了屏息结束时声音抢拍的问题。人声和阶段提示音分开播放，屏息的长音在 1.4 秒内淡出，给下一声留出约 0.6 秒。六句引导都按原速播放。

按自己舒服的节奏练习，感到不适时可随时呼气或停止。片刻只提供练习提示，不用于医疗诊断或治疗。

[在线体验](https://evenk5838-coder.github.io/pianke-open-source/app/) · [查看源码](https://github.com/evenk5838-coder/pianke-open-source/tree/v0.5.5) · [查看上次更新以来的改动](https://github.com/evenk5838-coder/pianke-open-source/compare/v0.5.3...v0.5.5)

## Mac 体验包

从 [GitHub Releases](https://github.com/evenk5838-coder/pianke-open-source/releases/tag/v0.5.5) 下载 `Pianke-0.5.5-macOS-arm64.zip` 和 `SHA256SUMS.txt`。在两个文件所在的目录运行 `shasum -a 256 -c SHA256SUMS.txt` 即可校验压缩包。解压后将「片刻.app」拖入「应用程序」。

适用于 Apple 芯片、macOS 14 及以上。已包含离线素材，无需账号或 API Key。应用使用临时签名，尚未经过 Apple 发行公证。若系统阻止打开，可使用网页版或从源码构建。
