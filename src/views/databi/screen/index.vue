<template>
  <!-- 搜索工作栏 -->
  <ContentWrap>
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入大屏名称"
          clearable
          class="!w-240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable class="!w-160px">
          <el-option label="已发布" value="published" />
          <el-option label="草稿" value="draft" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="primary"
          plain
          @click="openCreateDialog"
          v-hasPermi="['databi:screen:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新建大屏
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 卡片列表 -->
  <ContentWrap>
    <el-row :gutter="16" v-loading="loading">
      <el-col v-for="item in list" :key="item.id" :xs="24" :sm="12" :md="8" :lg="6" class="mb-4">
        <el-card shadow="hover" class="screen-card">
          <!-- 封面区域 (16:9 深色背景) -->
          <div class="screen-cover" @click="handleDesign(item.id!)">
            <img v-if="item.coverUrl" :src="item.coverUrl" class="screen-cover__img" alt="" />
            <div v-else class="screen-cover__placeholder">
              <Icon icon="ep:monitor" class="text-4xl" style="color: rgba(255,255,255,0.35)" />
              <span class="screen-cover__size">
                {{ item.canvasWidth || 1920 }} × {{ item.canvasHeight || 1080 }}
              </span>
            </div>
            <!-- 悬浮操作遮罩 -->
            <div class="screen-cover__overlay">
              <el-button
                circle
                size="large"
                @click.stop="handleDesign(item.id!)"
                v-hasPermi="['databi:screen:update']"
              >
                <Icon icon="ep:edit" />
              </el-button>
              <el-button
                circle
                size="large"
                @click.stop="handlePreview(item.id!)"
                v-hasPermi="['databi:screen:query']"
              >
                <Icon icon="ep:view" />
              </el-button>
            </div>
            <!-- 状态标签 -->
            <el-tag
              class="screen-cover__status"
              size="small"
              :type="item.status === 'published' ? 'success' : 'info'"
            >
              {{ item.status === 'published' ? '已发布' : '草稿' }}
            </el-tag>
          </div>
          <!-- 底部信息 + 操作 -->
          <div class="screen-footer">
            <div class="screen-footer__info">
              <div class="screen-footer__name" :title="item.name">{{ item.name }}</div>
              <div class="screen-footer__time">{{ formatDate(item.createTime) }}</div>
            </div>
            <el-dropdown trigger="click" @command="(cmd: string) => handleCommand(cmd, item)">
              <el-button link type="primary" size="small" @click.stop>
                <Icon icon="ep:more-filled" />
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="design" v-hasPermi="['databi:screen:update']">
                    <Icon icon="ep:edit" class="mr-5px" /> 编辑
                  </el-dropdown-item>
                  <el-dropdown-item command="preview" v-hasPermi="['databi:screen:query']">
                    <Icon icon="ep:view" class="mr-5px" /> 预览
                  </el-dropdown-item>
                  <el-dropdown-item command="publish" divided v-hasPermi="['databi:screen:update']">
                    <Icon
                      :icon="item.status === 'published' ? 'ep:remove' : 'ep:promotion'"
                      class="mr-5px"
                    />
                    {{ item.status === 'published' ? '取消发布' : '发布' }}
                  </el-dropdown-item>
                  <el-dropdown-item
                    command="share"
                    v-if="item.status === 'published'"
                    v-hasPermi="['databi:screen:query']"
                  >
                    <Icon icon="ep:share" class="mr-5px" /> 分享
                  </el-dropdown-item>
                  <el-dropdown-item command="delete" divided v-hasPermi="['databi:screen:delete']">
                    <span class="text-red-500"><Icon icon="ep:delete" class="mr-5px" /> 删除</span>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </el-card>
      </el-col>
      <!-- 空状态 -->
      <el-col :span="24" v-if="!loading && list.length === 0">
        <el-empty description="暂无大屏" />
      </el-col>
    </el-row>
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 新建对话框 -->
  <el-dialog v-model="createDialogVisible" title="新建大屏" width="520px" :close-on-click-modal="false">
    <el-form ref="createFormRef" :model="createForm" :rules="createRules" label-width="80px">
      <el-form-item label="名称" prop="name">
        <el-input v-model="createForm.name" placeholder="请输入大屏名称" maxlength="50" />
      </el-form-item>
      <el-form-item label="画布尺寸">
        <div class="canvas-size-row">
          <el-input-number
            v-model="createForm.canvasWidth"
            :min="320"
            :max="7680"
            :step="10"
            controls-position="right"
            class="!w-150px"
          />
          <span class="canvas-size-row__sep">×</span>
          <el-input-number
            v-model="createForm.canvasHeight"
            :min="320"
            :max="4320"
            :step="10"
            controls-position="right"
            class="!w-150px"
          />
          <span class="text-xs text-gray-400 ml-2">px</span>
        </div>
      </el-form-item>
      <el-form-item label="预设">
        <div class="preset-buttons">
          <el-button
            v-for="preset in canvasPresets"
            :key="preset.label"
            size="small"
            :type="createForm.canvasWidth === preset.w && createForm.canvasHeight === preset.h ? 'primary' : 'default'"
            @click="applyPreset(preset)"
          >
            {{ preset.label }}
          </el-button>
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="createDialogVisible = false">取 消</el-button>
      <el-button type="primary" :loading="createLoading" @click="submitCreate">确 定</el-button>
    </template>
  </el-dialog>

  <!-- 分享对话框 -->
  <el-dialog v-model="shareDialogVisible" title="分享大屏" width="520px">
    <el-alert type="info" :closable="false" class="mb-4">
      <template #title>复制以下链接分享给他人查看大屏</template>
    </el-alert>
    <el-input v-model="shareUrl" readonly>
      <template #append>
        <el-button @click="handleCopyShareUrl">
          <Icon icon="ep:copy-document" class="mr-4px" /> 复制
        </el-button>
      </template>
    </el-input>
    <template #footer>
      <el-button @click="shareDialogVisible = false">关 闭</el-button>
    </template>
  </el-dialog>
</template>
<script lang="ts" setup>
import { formatDate } from '@/utils/formatTime'
import { ScreenApi, ScreenVO } from '@/api/databi/screen'
import { useClipboard } from '@vueuse/core'

defineOptions({ name: 'DatabiScreen' })

const router = useRouter()
const message = useMessage()
const { copy } = useClipboard()

const loading = ref(true)
const total = ref(0)
const list = ref<ScreenVO[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 12,
  name: '',
  status: undefined as string | undefined
})
const queryFormRef = ref()

// ===== 新建大屏 =====
const createDialogVisible = ref(false)
const createLoading = ref(false)
const createFormRef = ref()
const createForm = reactive({
  name: '',
  canvasWidth: 1920,
  canvasHeight: 1080
})
const createRules = {
  name: [{ required: true, message: '请输入大屏名称', trigger: 'blur' }]
}
const canvasPresets = [
  { label: '1920×1080', w: 1920, h: 1080 },
  { label: '3840×2160', w: 3840, h: 2160 },
  { label: '1280×720', w: 1280, h: 720 }
]

const applyPreset = (preset: { w: number; h: number }) => {
  createForm.canvasWidth = preset.w
  createForm.canvasHeight = preset.h
}

// ===== 分享 =====
const shareDialogVisible = ref(false)
const shareUrl = ref('')

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await ScreenApi.getScreenPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 打开新建弹窗 */
const openCreateDialog = () => {
  createForm.name = ''
  createForm.canvasWidth = 1920
  createForm.canvasHeight = 1080
  createDialogVisible.value = true
}

/** 新建大屏 — 提交 */
const submitCreate = async () => {
  await createFormRef.value.validate()
  createLoading.value = true
  try {
    const id = await ScreenApi.createScreen({
      name: createForm.name,
      canvasWidth: createForm.canvasWidth,
      canvasHeight: createForm.canvasHeight,
      status: 'draft'
    })
    message.success('创建成功')
    createDialogVisible.value = false
    const _r = router.resolve({ path: '/databi/screen/design', query: { id: String(id) } }); window.open(_r.href, '_blank')
  } finally {
    createLoading.value = false
  }
}

/** 进入设计器 */
const handleDesign = (id: number) => {
  const _r = router.resolve({ path: '/databi/screen/design', query: { id: String(id) } }); window.open(_r.href, '_blank')
}

/** 预览 (新标签页) */
const handlePreview = (id: number) => {
  const routeData = router.resolve({ path: '/databi/screen/preview', query: { id: String(id) } })
  window.open(routeData.href, '_blank')
}

/** 更多菜单命令 */
const handleCommand = (command: string, row: ScreenVO) => {
  switch (command) {
    case 'design':
      handleDesign(row.id!)
      break
    case 'preview':
      handlePreview(row.id!)
      break
    case 'publish':
      handlePublishToggle(row)
      break
    case 'share':
      handleShare(row)
      break
    case 'delete':
      handleDelete(row.id!)
      break
  }
}

/** 发布/取消发布 */
const handlePublishToggle = async (row: ScreenVO) => {
  const action = row.status === 'published' ? '取消发布' : '发布'
  try {
    await message.confirm(`确认${action}「${row.name}」？`)
    await ScreenApi.publishScreen(row.id!)
    message.success(`${action}成功`)
    await getList()
  } catch {}
}

/** 分享 */
const handleShare = (row: ScreenVO) => {
  const routeData = router.resolve({
    path: '/databi/screen/preview',
    query: { id: String(row.id) }
  })
  shareUrl.value = `${window.location.origin}${routeData.href}`
  shareDialogVisible.value = true
}

/** 复制分享链接 */
const handleCopyShareUrl = async () => {
  try {
    await copy(shareUrl.value)
    message.success('复制成功')
  } catch {
    message.error('复制失败，请手动复制')
  }
}

/** 删除 */
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await ScreenApi.deleteScreen(id)
    message.success('删除成功')
    await getList()
  } catch {}
}

onMounted(() => {
  getList()
})
</script>
<style lang="scss" scoped>
.screen-card {
  transition: all 0.3s;
  cursor: pointer;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 24px rgb(0 0 0 / 15%);

    .screen-cover__overlay {
      opacity: 1;
    }
  }

  :deep(.el-card__body) {
    padding: 0;
  }
}

.screen-cover {
  position: relative;
  // 16:9 ratio
  padding-top: 56.25%;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  overflow: hidden;

  &__img {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &__placeholder {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }

  &__size {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.4);
    font-family: monospace;
  }

  &__overlay {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
    background: rgba(0, 0, 0, 0.5);
    opacity: 0;
    transition: opacity 0.25s;

    .el-button {
      color: #fff;
      border-color: rgba(255, 255, 255, 0.6);
      background: rgba(255, 255, 255, 0.15);
      backdrop-filter: blur(4px);

      &:hover {
        background: rgba(255, 255, 255, 0.3);
        border-color: #fff;
      }
    }
  }

  &__status {
    position: absolute;
    top: 8px;
    right: 8px;
    z-index: 1;
  }
}

.screen-footer {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  border-top: 1px solid var(--el-border-color-lighter);

  &__info {
    flex: 1;
    min-width: 0;
  }

  &__name {
    font-size: 14px;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    line-height: 1.4;
  }

  &__time {
    font-size: 12px;
    color: var(--el-text-color-placeholder);
    line-height: 1.4;
  }
}

// 新建对话框
.canvas-size-row {
  display: flex;
  align-items: center;

  &__sep {
    margin: 0 8px;
    color: var(--el-text-color-secondary);
  }
}

.preset-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
