# Olares Featured 内容

这是给运营使用的 Featured 内容仓库。直接在 GitHub 网页编辑，不需要终端、Discourse admin 或服务器权限。首次由仓库所有者把运营邀请为协作者；后续内容更新只提交到本仓库。

**正式内容请编辑 `content/live`；测试内容请编辑 `content/preview`。两个目录分别发布到 `live-data` 和 `preview-data`，互不覆盖。**

- [修改现有卡片](https://github.com/fnalways/olares-community-content/tree/main/content/live)
- [上传封面](https://github.com/fnalways/olares-community-content/upload/main/images)
- [新增卡片模板](templates/card.yml)
- [完整运营说明](docs/OPERATIONS.zh-CN.md)
- [检查与发布结果](https://github.com/fnalways/olares-community-content/actions)
- [组件安装与个人预览](https://github.com/fnalways/olares-discourse-theme/blob/codex/github-featured/docs/INSTALL.zh-CN.md)

## 最常用的修改

打开 `content/live` 中的一张卡片，点击铅笔按钮，修改引号内的文字或数字，然后点击 **Commit changes**。没有直接提交权限时，先创建分支和 Pull request，由有权限的人合并。

```yaml
title: "Your card title"
url: "https://www.olares.com/blog/"
cover: "images/olares-update.webp"
image_alt: ""
discussion_url: ""
position: 10
published: true
```

- `title` 是显示标题，中文英文均可。
- `url` 是图片和标题点击后打开的站外地址，可以是博客、文档、YouTube。保留 UTM 参数。
- `cover` 是本仓库里的图片路径。先把图片上传到 `images` 文件夹。
- `discussion_url` 可留空；填写已有公开论坛话题才显示 Join the discussion，不创建帖子。
- `position` 越小越靠前。推荐 10、20、30。
- `published: false` 表示下架。改回 `true` 可以恢复。

提交后，在 Actions 等待 **Validate and publish Featured content** 全部变绿，再刷新论坛首页。GitHub 部署和缓存可能需要几分钟。已经打开的页面不会自动刷新。

检查失败不会部署，新旧卡片仍以最后一次成功发布为准。错误一般会显示具体文件名和字段。

## 正式数据地址

```text
https://raw.githubusercontent.com/fnalways/olares-community-content/live-data/featured.json
```

数据和封面由 GitHub 托管，自动发布到 `live-data` 分支。运营不用修改此地址，也不用每次更新 Discourse 组件。组件代码在另一个仓库，内容修改不会触发组件代码更新。

## 公开范围

这是公开仓库。配置、封面、未发布配置和 Git 历史都公开；不要放保密草稿或账号密钥。下架只停止首页展示，不会删除 Git 历史。构建只把 `published: true` 的卡片和所需图片放入 预览发布分支。

不会生成论坛帖子或公开文章详情页。公开仓库文件与首页卡片仍可能被搜索引擎发现。`content/preview` 用于测试，`content/live` 用于正式首页；两者都不表示数据私密。

## 维护者

`npm ci && npm run verify` 校验 YAML、链接、图片、排序与发布状态，然后输出 `_site/preview/featured.json`；使用 `FEATURED_CHANNEL=live npm run verify` 检查正式目录。GitHub Actions 只有校验通过才更新对应的发布分支。Pull request 只检查，不发布。

此仓库不含 Discourse API key、GitHub 写入 token 或论坛部署脚本。生产论坛接入与回退见主题仓库的正式启用说明。

正式接入说明：[启用与回退](https://github.com/fnalways/olares-discourse-theme/blob/codex/github-featured/docs/LIVE.zh-CN.md)。
