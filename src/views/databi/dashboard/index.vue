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
          placeholder="请输入仪表盘名称"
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
          @click="handleCreate"
          v-hasPermi="['databi:dashboard:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新建仪表盘
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 卡片列表 -->
  <ContentWrap>
    <el-row :gutter="16" v-loading="loading">
      <el-col v-for="item in list" :key="item.id" :xs="24" :sm="12" :md="8" :lg="6" class="mb-4">
        <el-card shadow="hover" class="dashboard-card">
          <!-- 封面区域 -->
          <div class="dashboard-cover" @click="handleDesign(item.id!)">
            <img v-if="item.coverUrl" :src="item.coverUrl" class="dashboard-cover__img" alt="" />
            <div v-else class="dashboard-cover__placeholder">
              <Icon icon="ep:data-board" :size="48" style="color: rgba(0,0,0,0.08)" />
            </div>
            <!-- 悬浮操作遮罩 -->
            <div class="dashboard-cover__overlay">
              <el-button
                circle
                size="large"
                @click.stop="handleDesign(item.id!)"
                v-hasPermi="['databi:dashboard:update']"
              >
                <Icon icon="ep:edit" />
              </el-button>
              <el-button
                circle
                size="large"
                @click.stop="handlePreview(item.id!)"
                v-hasPermi="['databi:dashboard:query']"
              >
                <Icon icon="ep:view" />
              </el-button>
            </div>
            <!-- 状态标签 -->
            <el-tag
              class="dashboard-cover__status"
              size="small"
              :type="item.status === 'published' ? 'success' : 'info'"
            >
              {{ item.status === 'published' ? '已发布' : '草稿' }}
            </el-tag>
          </div>
          <!-- 底部信息 + 操作 -->
          <div class="dashboard-footer">
            <div class="dashboard-footer__info">
              <div class="dashboard-footer__name" :title="item.name">{{ item.name }}</div>
              <div class="dashboard-footer__time">{{ formatDate(item.createTime) }}</div>
            </div>
            <el-dropdown trigger="click" @command="(cmd: string) => handleCommand(cmd, item)">
              <el-button link type="primary" size="small" @click.stop>
                <Icon icon="ep:more-filled" />
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item v-if="checkPermi(['databi:dashboard:update'])" command="design">
                    <Icon icon="ep:edit" class="mr-5px" /> 编辑
                  </el-dropdown-item>
                  <el-dropdown-item v-if="checkPermi(['databi:dashboard:query'])" command="preview">
                    <Icon icon="ep:view" class="mr-5px" /> 预览
                  </el-dropdown-item>
                  <el-dropdown-item v-if="checkPermi(['databi:dashboard:update'])" command="publish" divided>
                    <Icon
                      :icon="item.status === 'published' ? 'ep:remove' : 'ep:promotion'"
                      class="mr-5px"
                    />
                    {{ item.status === 'published' ? '取消发布' : '发布' }}
                  </el-dropdown-item>
                  <el-dropdown-item
                    command="share"
                    v-if="item.status === 'published' && checkPermi(['databi:dashboard:query'])"
                  >
                    <Icon icon="ep:share" class="mr-5px" /> 分享
                  </el-dropdown-item>
                  <el-dropdown-item v-if="checkPermi(['databi:dashboard:delete'])" command="delete" divided>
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
        <el-empty description="暂无仪表盘" />
      </el-col>
    </el-row>
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 分享对话框 -->
  <el-dialog v-model="shareDialogVisible" title="分享仪表盘" width="520px">
    <el-alert type="info" :closable="false" class="mb-4">
      <template #title>复制以下链接分享给他人查看仪表盘</template>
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
import { DashboardApi, DashboardVO } from '@/api/databi/dashboard'
import { useClipboard } from '@vueuse/core'
import { checkPermi } from '@/utils/permission'

defineOptions({ name: 'DatabiDashboard' })

const router = useRouter()
const message = useMessage()
const { copy } = useClipboard()

const loading = ref(true)
const total = ref(0)
const list = ref<DashboardVO[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 12,
  name: '',
  status: undefined as string | undefined
})
const queryFormRef = ref()

// ===== 分享 =====
const shareDialogVisible = ref(false)
const shareUrl = ref('')

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await DashboardApi.getDashboardPage(queryParams)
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

/** 新建仪表盘 */
const handleCreate = async () => {
  try {
    const { value } = await ElMessageBox.prompt('请输入仪表盘名称', '新建仪表盘', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputValue: '未命名仪表盘',
      inputPattern: /\S+/,
      inputErrorMessage: '名称不能为空'
    })
    const id = await DashboardApi.createDashboard({ name: value })
    message.success('创建成功')
    const route = router.resolve({ path: '/databi/dashboard/design', query: { id: String(id) } })
    window.open(route.href, '_blank')
  } catch {}
}

/** 进入设计器（新标签页） */
const handleDesign = (id: number) => {
  const route = router.resolve({ path: '/databi/dashboard/design', query: { id: String(id) } })
  window.open(route.href, '_blank')
}

/** 预览 (新标签页) */
const handlePreview = (id: number) => {
  const routeData = router.resolve({ path: '/databi/dashboard/preview', query: { id: String(id) } })
  window.open(routeData.href, '_blank')
}

/** 更多菜单命令 */
const handleCommand = (command: string, row: DashboardVO) => {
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
const handlePublishToggle = async (row: DashboardVO) => {
  const action = row.status === 'published' ? '取消发布' : '发布'
  try {
    await message.confirm(`确认${action}「${row.name}」？`)
    await DashboardApi.publishDashboard(row.id!)
    message.success(`${action}成功`)
    await getList()
  } catch {}
}

/** 分享 */
const handleShare = (row: DashboardVO) => {
  const routeData = router.resolve({
    path: '/databi/dashboard/preview',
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
    await DashboardApi.deleteDashboard(id)
    message.success('删除成功')
    await getList()
  } catch {}
}

onMounted(() => {
  getList()
})
</script>
<style lang="scss" scoped>
.dashboard-card {
  transition: all 0.3s;
  cursor: pointer;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 24px rgb(0 0 0 / 12%);

    .dashboard-cover__overlay {
      opacity: 1;
    }
  }

  :deep(.el-card__body) {
    padding: 0;
  }
}

.dashboard-cover {
  position: relative;
  height: 160px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f0f4ff 0%, #e8ecf4 100%);
  overflow: hidden;

  &__img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &__placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  &__overlay {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
    background: rgba(0, 0, 0, 0.45);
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

.dashboard-footer {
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
</style>
