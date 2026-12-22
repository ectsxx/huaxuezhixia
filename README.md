# 化学之下 · 元素回响

制作人：ects　|　非官方同人游戏　|　在线体验：https://huaxuezhixia.pages.dev/

## 作品说明

《UNDERTALE》及其角色、故事、音乐、音效和原作素材的版权归 Toby Fox（UNDERTALE）所有。本项目是非官方同人创作，不代表 Toby Fox 或 UNDERTALE 官方，也不主张拥有原作素材的权利。

本仓库包含游戏源码、数据库迁移、元素资料来源和游戏素材。地图、角色、音乐和音效等资源位于 `site/`，路径与用途见[素材清单](assets/ASSET_MANIFEST.md)。

## 源码涵盖

- 六章连续探索、调查点、机关、命名、路线和结局流程。
- 红心回合制战斗、角色行动与弹幕逻辑。
- 三个独立挑战榜的数据接口，以及五档存档、成就和玩家身份的服务端接口。
- 元素图鉴、学习资料、按键与音量设置、攻略入口。
- 场景渲染、地图图集、角色图像、音乐与音效。

仓库不含玩家账号、密码、存档记录、部署令牌或 Cloudflare 数据库数据。

## 本地检查

需要 Node.js。先在 `wrangler.jsonc` 中填写自己的 D1 数据库名和 ID，然后在项目根目录执行：

```sh
npx wrangler@4.42.0 d1 migrations apply REPLACE_WITH_YOUR_DATABASE_NAME --local
npx wrangler@4.42.0 pages dev site --ip=127.0.0.1 --port=8874 --local
```

打开 `http://127.0.0.1:8874/` 可检查游戏页面、图片与音频加载，以及 Pages Functions 接口。

## 源码索引

- `site/game.js`、`site/story.js`：旅程状态、命名、路线和剧情逻辑。
- `site/world.js`、`site/machines.js`、`site/interiors.js`：地图、地形、房间、机关和调查点。
- `site/battle.js`、`site/volley.js`、`site/judgment.js`、`site/blaster.js`：战斗流程与弹幕控制。
- `site/finale.js`、`site/finale-art.js`、`site/shatter.js`：最终战和演出逻辑。
- `site/elements.js`、`site/book.js`：元素学习与复习。
- `site/options.js`、`site/social.js`、`functions/`、`migrations/`：设置、账号/云存档和排行榜接口。
- `tools/atlas.py`：地图图集生成工具；需要你有权使用的原始背景文件，原始输入未随仓库提供。
- `元素资料来源.md`：元素知识参考来源。

## Cloudflare 配置

`wrangler.jsonc` 中数据库名和 ID 是占位值。部署时先建立自己的 Cloudflare Pages 项目与 D1 数据库，填写对应值，再按顺序应用 `migrations/` 中的四次迁移。不要将个人数据、令牌或本机配置提交到仓库。
