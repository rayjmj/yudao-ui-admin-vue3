# 多语言国际化开发指南

## 一、现有能力

- **三种语言**：简体中文 (zh-CN)、English (en)、日本語 (ja)
- **切换入口**：右上角语言图标
- **菜单多语言**：一级/二三级菜单支持 i18n

## 二、菜单名称多语言

### 2.1 后端菜单（数据库配置）

后端菜单的 `name` 字段存中文时，在 `src/locales/*.ts` 的 `backendMenu` 中补充映射：

```ts
// zh-CN.ts / en.ts / ja.ts
backendMenu: {
  '新的菜单名': '中文',     // zh-CN
  '新的菜单名': 'English',  // en
  '新的菜单名': '日本語',   // ja
}
```

**批量补充**：运行 `node scripts/i18n-extract.mjs` 可扫描未翻译的菜单/文案，生成 `scripts/i18n-extract-output.json`，按需合并到 locale 文件。

### 2.2 前端静态路由（remaining.ts）

使用 i18n key，在 `sys.menu` 中定义：

```ts
meta: { title: 'sys.menu.xxx' }
```

## 三、页面/表单多语言

### 3.1 推荐用法

```vue
<script setup>
const { t } = useI18n()
</script>
<template>
  <el-form-item :label="t('pages.config.category')">
  <el-input :placeholder="t('common.inputText')" />
</template>
```

### 3.2 在 crudSchema 中使用

```ts
const crudSchemas = reactive<CrudSchema[]>([
  { field: 'name', label: t('pages.user.name'), isTable: true }
])
```

## 四、常用 key 位置

| 用途         | 命名空间   | 示例                     |
|--------------|------------|--------------------------|
| 通用         | common     | common.save, common.cancel |
| 表格/CRUD    | common     | common.index, action.xxx |
| 菜单         | sys.menu   | sys.menu.dictData        |
| 后端菜单名   | backendMenu| （key 为中文）          |
| 登录         | login      | login.username           |

## 五、批量处理流程

1. 运行提取：`pnpm i18n:extract` 或 `node scripts/i18n-extract.mjs`
2. 打开 `scripts/i18n-extract-output.json`（提取结果可能很多，按模块分批处理）
3. 按模块筛选：如先处理 `system`、`bpm` 相关，将对应 key 合并到 zh-CN/en/ja
4. 在业务代码中将硬编码中文改为 `t('pages.模块.xxx')`

## 六、后端菜单最佳实践

建议后端菜单表增加 `i18n_key` 字段，存如 `sys.menu.user`，前端用该 key 做多语言，实现统一管理。
