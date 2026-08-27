# GitHub 参考取证

本文件记录本次重构前后用于校准方向的公开仓库证据。仓库只作为结构和玩法参考，不作为本项目的运行时依赖、代码来源或美术资产来源。

## 取证范围

| 仓库 | 远端 | 本地取证提交 | 许可证 | 可迁移原则 |
| --- | --- | --- | --- | --- |
| [oskarrough/slaytheweb](https://github.com/oskarrough/slaytheweb) | `https://github.com/oskarrough/slaytheweb.git` | `a59c1303421240785ce12ff3886710c83d21d01a` | AGPL-3.0-or-later | 将卡牌规则、牌堆、敌人与 UI 解耦；动作由状态变更驱动 |
| [ehgzao/DungeonScoundrel](https://github.com/ehgzao/DungeonScoundrel) | `https://github.com/ehgzao/DungeonScoundrel.git` | `ea1642b5b0e094d887abc5e5508c24969ca23cc0` | MIT | 将地图节点、战斗、牌组、奖励和本地离线能力拆成清晰模块 |
| [iambb5445/MiniSTS](https://github.com/iambb5445/MiniSTS) | `https://github.com/iambb5445/MiniSTS.git` | `10ad4df47367b7de367f5bd9e7e9c7c5a7f380e1` | 仓库存在 LICENSE，具体复用需按文件和许可证核对 | 无头战斗测试床；将牌效果拆为 actions、targets、status effects |
| [DEVMOI/RogueIO](https://github.com/DEVMOI/RogueIO) | `https://github.com/DEVMOI/RogueIO.git` | `9c388050812d24e3e77933daf1c0e9bab8670a75` | MIT | 只参考事件管理、RNG、Store 等基础设施原则；不当作完整历练框架 |
| [immortalityidle/immortalityidle.github.io](https://github.com/immortalityidle/immortalityidle.github.io) | `https://github.com/immortalityidle/immortalityidle.github.io.git` | `5d830a86a494b3b36c4b3dfdd71a4a5bb81654a1` | 仓库根目录未发现 LICENSE 文件，未将其代码或资产纳入本项目 | 长线修炼适合数据驱动，但不可据此假设可复用授权 |
| [Martinqi826/xiuxian](https://github.com/Martinqi826/xiuxian) | `https://github.com/Martinqi826/xiuxian.git` | `f3fa908f6b3999d3b919f9335345d5ac642c36fa` | 仓库根目录未发现 LICENSE 文件，未将其代码或资产纳入本项目 | 单页/静态网页可以承载修仙养成，但不应继承旧存档或旧数值 |
| RPGJS 候选（当前未确认） | `SilentCog/rpgjs` 等名称相近仓库 | 已核验的 `SilentCog/rpgjs` 为 console-game 文字冒险 | 对象身份未确认 | 不作为当前实现依据 |

## 直接观察到的结构证据

- `slaytheweb` 的 README 将项目描述为网页端单人 deck-building roguelike，并明确把游戏逻辑做成相对独立、UI 无关的引擎；源码中可见 `src/game/`、`src/content/` 和 `src/ui/` 分层。
- `DungeonScoundrel` 的 README 明确区分 Classic 与 Adventure，并列出节点地图、事件、商店、营火、精英和首领；源码中可见 `game-combat.js`、`game-deck.js`、`game-events.js`、`adventure-map.js` 等边界。
- `MiniSTS` 的 README 明确说明它是简化、无头的核心战斗实现，聚焦动作、目标和状态效果组合，不包含地图和关卡进程；它适合规则测试，不是完整 Web Roguelike 工程。
- `RogueIO` 的 README 将项目定位为 MIT 许可的 JavaScript Roguelike library/game engine，并列出 RNG、Asset Manager、Event Manager、Store 等基础设施；程序化地图和多人功能仍未完成，因此不证明历练事件和奖励流程已成熟。
- `immortality-idle` 使用 Angular 应用和大量独立 panel/service 组织放置修炼内容；README 表述为 open source 并要求衍生物保持开放，但仓库取证提交中未发现标准 LICENSE 文件，因此未把它当作明确可复用授权。
- `xiuxian` 是单页修仙原型，README、`index.html` 和 `play-xiuxian.js` 证明静态网页足以承载境界、资源、战斗和存档实验；README 同时写明未设置开源协议、默认版权保留，因此它不是本项目的代码或资产来源。
- `SilentCog/rpgjs` 的 README 标题和内容实际对应浏览器控制台文字冒险；目前不能据此支持“RPGJS Web RPG 工程框架”的说法。

## 本项目吸收的边界

当前实现只吸收可验证的机制原则，并做了本项目内的二次加工：

1. `src/data.js` 保存道基、宗门建筑、设施、藏经阁内容、神通、敌人、事件和历练定义；内容定义不承担状态结算。
2. `src/game.js` 独立处理入世、当前 run、建筑路由、学习、牌组整理、随机事件顺序、历练推进、战斗结算、回宗门和 profile 存档。
3. `src/render.js` 只负责将状态投影到入世前、道基、宗门大殿、藏经阁、洞府、炼丹阁、炼器阁、历练、事件、战斗和这一世结算界面。
4. `src/main.js` 负责界面事件入口和 payload 转交，不引用任何外部仓库源码。
5. `assets/scenes/` 为本项目新绘制的 SVG 场景；当前仓库没有引用取证仓库的图片、字体、脚本或卡面。

### 二次加工后的当前收益

- 剑修保留“踏云回锋制造破绽 → 青锋一式/剑阵收割”的可读战斗协同。
- 木修保留“护体 → 荆棘回生”的守转攻选择，同时保留恢复路线。
- 宗门大殿作为当前修行的空间总览，五个建筑拥有独立入口；炼丹阁和炼器阁保留独立设施域，但暂不开放具体玩法。
- 藏经阁负责展示与学习，洞府负责修士状态和神通整理，二者读取同一套当前修行内容但不共享页面责任。
- 历练由保存到当前 run 的随机事件顺序驱动；神通卡牌只在事件内部的战斗中承担抽牌、出牌和效果结算。

这些是当前竖切片的实现选择，不是外部项目原规则，也不代表长期平衡已经验证。

## 审计结论

- **分层可行性证据成立：** 公开项目分别证明了 Web 卡牌战斗、多世成长、单页修仙原型和游戏基础设施可以实现；没有项目直接证明当前组合已经成立。
- **不可直接推导的部分：** 外部仓库不能证明本项目的数值平衡、商业完成度、玩家接受度或素材授权。
- **实现策略：** 保留机制层的可验证原则，重写项目自身内容、数值、存档键、场景资产与 UI 表达；不复制外部代码或美术。
