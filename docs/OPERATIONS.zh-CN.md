# 在 GitHub 网页维护 Featured

你只需要 GitHub 账号和这个内容仓库的写入权限。以下操作针对 `content/live`，发布成功后会更新接入正式数据地址的论坛首页。仅测试时改 `content/preview`，它不会覆盖正式目录。

## 第一次：邀请运营

由仓库所有者打开 **Settings → Collaborators**（组织仓库可能显示 Collaborators and teams），邀请运营的 GitHub 账号。运营接受邀请后，即可编辑此仓库。不要给他们论坛 admin，不需要共享账号或密钥。

这是专门的内容仓库；运营不需要主题代码仓库的写入权限。

## 修改标题、目标链接

1. 打开 [content/live](https://github.com/fnalways/olares-community-content/tree/main/content/live)。每个 `.yml` 文件是一张卡片。
2. 打开文件，点右上角铅笔 **Edit this file**。
3. 修改 `title` 或 `url` 后面的引号内容，保留字段名和冒号。中文英文均可。URL 必须完整，以 `https://` 开头。
4. 点击 **Commit changes**，填写简短说明，提交到 `main`。如果界面要求 Pull request，创建并合并该请求。
5. 打开 **Actions**，等待对应提交的 **Validate and publish Featured content** 成功，再刷新论坛首页。

不要只改主题仓库 `settings.yml` 的默认卡片。当前 GitHub 内容模式读取本内容仓库。

## 上传或替换封面

1. 打开 [images](https://github.com/fnalways/olares-community-content/tree/main/images)，点 **Add file → Upload files**。
2. 拖入 JPG、PNG、WebP，单张最多 5 MB。建议 1600 × 900，前台按 16:9 居中裁切。
3. 文件名用英文字母、数字、短横线或下划线，例如 `release-cover-v2.webp`，不要空格。
4. 点击 **Commit changes**。仅上传图片不会改变卡片。
5. 编辑对应卡片，把 `cover` 改为 `"images/release-cover-v2.webp"`，提交。

替换图片建议使用新文件名，避免旧缓存。不要删除仍被卡片引用的图片，否则检查会失败。

## 新增卡片

1. 先上传封面。
2. 打开 [卡片模板](../templates/card.yml)，复制内容。
3. 在 `content/live` 点 **Add file → Create new file**，文件名例如 `new-guide.yml`。不要用 `README.md` 当卡片。
4. 粘贴模板，填写标题、链接、封面路径。保持 `image_alt` 和 `discussion_url` 字段，即使值是空字符串 `""`。
5. `published: false` 是保存但不上架；准备好展示时改成 `true`。这里发布到的是正式数据。
6. 提交，等 Actions 变绿，然后刷新首页。

字段固定为英文，标题与图片说明可用任何语言。字符串放在英文双引号内；文字包含双引号时写成 `\"`。不要用中文引号代替外层引号。

## 排序、下架、恢复

- 排序：修改 `position`，数字越小越靠前。10、20、30 方便以后插入 15。相同数字按文件名排序。
- 下架：把 `published: true` 改成 `published: false` 并提交。发布成功后，新打开或刷新的论坛首页不再显示该卡片。
- 恢复：改回 `published: true`。卡片和封面保留。
- 下架全部卡片：全部改成 `false`，首页不会回退显示旧设置里的卡片。

`position` 用整数；`true` / `false` 不加引号。当前最多 100 张卡片，包含未发布卡片。

## 可选关联讨论

```yaml
discussion_url: ""
```

留空就完全没有 Join the discussion 按钮。需要关联时，例如：

```yaml
discussion_url: "/t/lares-an-ai-assistant-that-works-inside-your-olares/128"
```

也可填 `https://www.olares.com/forum/t/.../128` 完整链接。只能关联本站已有话题，不会创建帖子。请用无痕窗口确认它是公开话题；GitHub 校验只能检查地址格式，无法判断话题是否存在、已删或变成私密。话题权限改变时请手动清空此字段。

## 提交后没变化

1. 先确认修改的是本仓库 `main` 上的 `content/live`，不是自己的未合并分支。
2. 在 Actions 看对应提交是否成功。红色时进入 `Validate and publish live` 作业，展开 `npm run verify`；错误会指出文件与字段。检查失败保留上一次发布，不会发布一半内容。
3. 等待数据发布和缓存更新，通常需要几分钟，然后刷新论坛首页。
4. [直接打开正式 JSON](https://raw.githubusercontent.com/fnalways/olares-community-content/live-data/featured.json) 检查是否包含新标题。`source_commit` 对应最近成功发布的 GitHub 提交，可用来确认是不是新版本。
5. JSON 已更新但论坛没变化时，由负责主题的人核对正式组件的 `featured_source: github` 和数据地址。日常内容更新不需要更新组件代码。

误改内容时，在 GitHub 文件的 **History** 查看旧版本，把需要恢复的内容复制回编辑器，再提交一次。

## 正式与预览分开

正式首页读取 `live-data/featured.json`，它来自 `content/live`。测试数据读取 `preview-data/featured.json`，它来自 `content/preview`。不要直接修改自动生成的发布分支，下一次发布会覆盖手动修改。

每次提交分别运行 `Validate and publish live` 与 `Validate and publish preview`。正式作业成功才更新正式数据；另一路失败不阻止已经验证通过的这一路。提交内容不更新组件代码。

这个仓库及正式、预览数据都是公开的。“未发布”只是从展示数据中过滤，不是保密存储。下架内容仍可能出现在 Git 历史中。不会生成论坛帖子、通知或文章详情页。
