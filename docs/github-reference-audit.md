# GitHub 参考取证

本文件记录本次重构前后用于校准方向的公开仓库证据。仓库只作为结构和玩法参考，不作为本项目的运行时依赖、代码来源或美术资产来源。

## 取证范围

| 仓库 | 远端 | 本地取证提交 | 许可证 | 可迁移原则 |
| --- | --- | --- | --- | --- |
| [oskarrough/slaytheweb](https://github.com/oskarrough/slaytheweb) | `https://github.com/oskarrough/slaytheweb.git` | `a59c1303421240785ce12ff3886710c83d21d01a` | AGPL-3.0-or-later | 将卡牌规则、牌堆、敌人与 UI 解耦；动作由状态变更驱动 |
| [ehgzao/DungeonScoundrel](https://github.com/ehgzao/DungeonScoundrel) | `https://github.com/ehgzao/DungeonScoundrel.git` | `ea1642b5b0e094d887abc5e5508c24969ca23cc0` | MIT | 将地图节点、战斗、牌组、奖励和本地离线能力拆成清晰模块 |
| [immortalityidle/immortalityidle.github.io](https://github.com/immortalityidle/immortalityidle.github.io) | `https://github.com/immortalityidle/immortalityidle.github.io.git` | `5d830a86a494b3b36c4b3dfdd71a4a5bb81654a1` | 仓库根目录未发现 LICENSE 文件，未将其代码或资产纳入本项目 | 长线修炼适合数据驱动，但不可据此假设可复用授权 |
| [Martinqi826/xiuxian](https://github.com/Martinqi826/xiuxian) | `https://github.com/Martinqi826/xiuxian.git` | `f3fa908f6b3999d3b919f9335345d5ac642c36fa` | 仓库根目录未发现 LICENSE 文件，未将其代码或资产纳入本项目 | 单页/静态网页可以承载修仙养成，但不应继承旧存档或旧数值 |

## 直接观察到的结构证据

- `slaytheweb` 的 README 将项目描述为网页端单人 deck-building roguelike，并明确把游戏逻辑做成相对独立、UI 无关的引擎；源码中可见 `src/game/`、`src/content/` 和 `src/ui/` 分层。
- `DungeonScoundrel` 的 README 明确区分 Classic 与 Adventure，并列出节点地图、事件、商店、营火、精英和首领；源码中可见 `game-combat.js`、`game-deck.js`、`game-events.js`、`adventure-map.js` 等边界。
- `immortality-idle` 使用 Angular 应用和大量独立 panel/service 组织放置修炼内容；README 表述为 open source 并要求衍生物保持开放，但仓库取证提交中未发现标准 LICENSE 文件，因此未把它当作明确可复用授权。
- `xiuxian` 是单页修仙原型，README、`index.html` 和 `play-xiuxian.js` 证明静态网页足以承载境界、资源、战斗和存档实验；README 同时写明未设置开源协议、默认版权保留，因此它不是本项目的代码或资产来源。

## 本项目吸收的边界

当前实现只吸收可验证的机制原则：

1. `src/data.js` 保存术法、敌人、设施、路线和事件定义。
2. `src/game.js` 独立处理状态、合法行动、战斗结算和 localStorage 存档。
3. `src/render.js` 只负责将状态投影到洞府、历练、战斗、奖励和结果界面。
4. `src/main.js` 负责事件入口，不引用任何外部仓库源码。
5. `assets/scenes/` 为本项目新绘制的 SVG 场景；当前仓库没有引用取证仓库的图片、字体、脚本或卡面。

## 审计结论

- **可行性证据成立：** 网页端“长期经营 + 短局卡牌历练”的组合在公开实现中有成熟的结构先例。
- **不可直接推导的部分：** 外部仓库不能证明本项目的数值平衡、商业完成度、玩家接受度或素材授权。
- **实现策略：** 保留机制层的可验证原则，重写项目自身内容、数值、存档键、场景资产与 UI 表达；不复制外部代码或美术。
