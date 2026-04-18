<template>
  <ContentWrap>
    <!-- 操作工具栏 -->
    <el-button
      type="primary"
      plain
      @click="openEditor()"
      v-hasPermi="['databi:theme:create']"
    >
      <Icon icon="ep:plus" class="mr-5px" /> 新建主题
    </el-button>
  </ContentWrap>

  <!-- 主题卡片列表 -->
  <ContentWrap>
    <el-row :gutter="16">
      <el-col :xs="24" :sm="12" :md="8" :lg="6" :xl="6" v-for="item in list" :key="item.id" class="mb-16px">
        <el-card shadow="hover" class="theme-card" :class="{ active: item.isActive }">
          <div
            class="theme-preview"
            :style="{ background: item.primaryColor || '#409eff' }"
          >
            <div
              class="preview-nav"
              :style="{ background: item.navStyle === 'dark' ? '#1d1e1f' : '#fff' }"
            ></div>
            <div class="preview-content">
              <div
                v-for="c in (item.chartColorScheme || []).slice(0, 5)"
                :key="c"
                class="color-dot"
                :style="{ background: c }"
              ></div>
            </div>
          </div>
          <div class="card-info">
            <div class="theme-name">
              {{ item.name }}
              <el-tag v-if="item.isActive" type="success" size="small" class="ml-4px">
                当前
              </el-tag>
              <el-tag v-if="item.type === 'system'" size="small" class="ml-4px">
                系统
              </el-tag>
            </div>
          </div>
          <div class="card-actions">
            <el-button
              link
              size="small"
              @click="handleActivate(item.id)"
              v-if="!item.isActive"
            >
              启用
            </el-button>
            <el-button link size="small" @click="openEditor(item)">编辑</el-button>
            <el-button
              link
              size="small"
              type="danger"
              @click="handleDelete(item.id)"
              v-if="item.type !== 'system'"
              v-hasPermi="['databi:theme:delete']"
            >
              删除
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
    <!-- 空状态 -->
    <el-empty v-if="list.length === 0" description="暂无主题数据" />
  </ContentWrap>

  <!-- 主题编辑弹窗 -->
  <ThemeEditor ref="editorRef" @success="getList" />
</template>
<script lang="ts" setup>
import { ThemeApi } from '@/api/databi/theme'
import ThemeEditor from './ThemeEditor.vue'

defineOptions({ name: 'DatabiTheme' })

const message = useMessage()
const list = ref<any[]>([])
const editorRef = ref()

/** 查询列表 */
const getList = async () => {
  list.value = await ThemeApi.getThemeList()
}

/** 打开编辑器 */
const openEditor = (data?: any) => {
  editorRef.value?.open(data)
}

/** 启用主题 */
const handleActivate = async (id: number) => {
  await ThemeApi.activateTheme(id)
  message.success('已启用')
  await getList()
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await ThemeApi.deleteTheme(id)
    message.success('删除成功')
    await getList()
  } catch {}
}

/** 初始化 */
onMounted(() => {
  getList()
})
</script>
<style scoped lang="scss">
.theme-card {
  &.active {
    border: 2px solid var(--el-color-success);
  }
}

.theme-preview {
  height: 120px;
  border-radius: 4px;
  position: relative;
  overflow: hidden;

  .preview-nav {
    position: absolute;
    left: 0;
    top: 0;
    width: 40px;
    height: 100%;
  }

  .preview-content {
    position: absolute;
    right: 10px;
    bottom: 10px;
    display: flex;
    gap: 4px;
  }

  .color-dot {
    width: 16px;
    height: 16px;
    border-radius: 50%;
  }
}

.card-info {
  padding: 8px 0;
}

.theme-name {
  font-weight: 600;
  font-size: 14px;
}

.card-actions {
  display: flex;
  gap: 4px;
  border-top: 1px solid #f0f0f0;
  padding-top: 6px;
}
</style>
