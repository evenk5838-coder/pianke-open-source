# 片刻 · 故事与动作示意

2026-12-13 · 0.5.3 随包内容，手势更新于 0.5.1

## 四个场景

无声 MP4 每段 12 秒，帧率 24 fps，H.264、yuv420p。视频在本机用 Metal 按固定视角合成。人声、环境声和配乐另行播放，支持暂停和静画。循环演绎只改变局部光影及空气中的云、雨等元素。车厢、家具、器物和鲸的轮廓保持原位。

| 情境 | 静画 | 循环文件 | 局部变化 | 引导 |
|---|---|---|---|---|
| 云上列车 | train.png | train.mp4 | 窗外多层云雾移动，晨光明暗轻微变化 | I06、I07 |
| 听雨花房 | garden.png | garden.mp4 | 玻璃窗外的雨线、山雾与局部暖光 | I08、I09 |
| 星海鲸游 | whale.png | whale.mp4 | 星光与水面反光，鲸为静态轮廓 | I10、I11 |
| 林间小径 | ../forest.jpg | forest.mp4 | 林隙光与漂浮光点 | I01、I02 |

前三幅为本项目使用 OpenAI 图像生成工具制作的原始故事画面，尺寸为 1672 × 941，视频输出 1920 × 1080。林中摄影为 Seaq68 的 [Forest Away Path](https://commons.wikimedia.org/wiki/File:Forest_Away_Path.jpg)，依据 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 使用，文件 1280 × 853，视频输出 1920 × 1280。分辨率为文件输出尺寸，细节受原图限制。详见[素材说明](../ASSETS.md)和[声音署名](../audio/LICENSES.md)。

前三个故事在开场和第 21 秒各有一句专属引导。林间保留原始节奏。四条路径的后三句共用 I03–I05，见[本地录音清单](../voice/marin/manifest.json)。

## 练习视觉

- 正面取 face.png 的左半幅，后脑与侧面取 rear.png。底图由本项目使用 OpenAI 图像生成工具制作，旧版的静止手势区不再显示。蓝点仅在准备定位和缺图回退时出现。
- 双手使用 [WebXR Input Profiles 的 generic-hand](https://github.com/immersive-web/webxr-input-profiles/tree/main/packages/assets/profiles/generic-hand)。模型来自 @webxr-input-profiles/assets 1.0.20 的 right.glb，版权归 2019 Amazon，按 [MIT 许可](WebXR-LICENSE.md)使用。项目对关节重新摆姿、生成前臂、细分网格并离线着色。背面区分左右手，正面按本人手势方向示范，双侧镜像整条手臂。
- poses.js 描述 poses 目录里的 14 张透明 WebP 图集，共 256 帧，24 帧/秒。只读取当前一节。画面跟随练习时钟，头部固定，暖色附着在接触的手指上。减少动态效果时改用分阶段定格，缺图时保留静态位置和口令。
- [动作依据和使用范围](../eye-guide-sources.md)说明了六节的参考出处。示意未经专业人员逐图审校，应用不采集肖像，不追踪姿势，也不诊断。
- ripple.png 为同轮生成的水面封面。实际练习根据吸呼时钟实时绘制水纹或烟圈。身体扫描复用原有打坐形象。
- AI 辅助生成素材、项目代码、开放馆藏和背景录音的来源不同，保留各自说明。没有把视频、录音或机构标识的权利一并授予代码使用者。
