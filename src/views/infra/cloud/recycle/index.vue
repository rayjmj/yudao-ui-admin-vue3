<template>
  <ContentWrap>
    <!-- 空间类型切换 -->
    <div class="space-tabs mb-16px">
      <el-radio-group v-model="spaceType" @change="handleSpaceTypeChange">
        <el-radio-button :value="SPACE_TYPE.PERSONAL">个人云盘</el-radio-button>
        <el-radio-button :value="SPACE_TYPE.DEPARTMENT">部门云盘</el-radio-button>
        <el-radio-button :value="SPACE_TYPE.ENTERPRISE">企业云盘</el-radio-button>
      </el-radio-group>
    </div>

    <!-- 操作按钮 -->
    <div class="action-bar mb-16px">
      <el-button
        type="primary"
        :disabled="selectedItems.length === 0"
        @click="handleBatchRestore"
      >
        <Icon icon="ep:refresh-left" class="mr-5px" /> 恢复选中
      </el-button>
      <el-button
        type="danger"
        :disabled="selectedItems.length === 0"
        @click="handleBatchPermanentDelete"
      >
        <Icon icon="ep:delete" class="mr-5px" /> 彻底删除
      </el-button>
      <el-button type="danger" plain @click="handleClearRecycle">
        <Icon icon="ep:delete-filled" class="mr-5px" /> 清空回收站
      </el-button>
      <span class="stats-info" v-if="recycleStats">
        共 {{ recycleStats.count }} 项，占用 {{ formatFileSize(recycleStats.size) }}
      </span>
    </div>

    <!-- 回收站列表 -->
    <el-table
      v-loading="loading"
      :data="list"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="50" />
      <el-table-column label="名称" min-width="250" show-overflow-tooltip>
        <template #default="{ row }">
          <div class="file-name-cell">
            <Icon
              :icon="row.resourceType === RESOURCE_TYPE.FOLDER ? 'ep:folder' : getFileIcon(getExtension(row.resourceName))"
              :color="row.resourceType === RESOURCE_TYPE.FOLDER ? '#E6A23C' : getFileColor(getExtension(row.resourceName))"
              class="file-icon"
            />
            <span>{{ row.resourceName }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="类型" width="100">
        <template #default="{ row }">
          {{ row.resourceType === RESOURCE_TYPE.FOLDER ? '文件夹' : '文件' }}
        </template>
      </el-table-column>
      <el-table-column label="大小" width="120" align="right">
        <template #default="{ row }">
          {{ row.resourceType === RESOURCE_TYPE.FOLDER ? '-' : formatFileSize(row.size) }}
        </template>
      </el-table-column>
      <el-table-column label="原位置" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.originalPath || '/' }}
        </template>
      </el-table-column>
      <el-table-column label="删除时间" width="180">
        <template #default="{ row }">
          {{ formatDate(row.deletedTime) }}
        </template>
      </el-table-column>
      <el-table-column label="删除者" width="120">
        <template #default="{ row }">
          {{ row.deletedByName || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleRestore(row)">恢复</el-button>
          <el-button link type="danger" @click="handlePermanentDelete(row)">彻底删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 空状态 -->
    <div v-if="!loading && list.length === 0" class="empty-state">
      <Icon icon="ep:delete" :size="64" color="#C0C4CC" />
      <p>回收站为空</p>
    </div>
  </ContentWrap>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessageBox } from 'element-plus'
import type { CloudRecycleItemVO } from '@/api/infra/cloud/types'
import * as CloudRecycleApi from '@/api/infra/cloud/recycle'
import { SPACE_TYPE, RESOURCE_TYPE, formatFileSize } from '@/utils/cloudDrive/constants'
import { getFileIcon, getFileColor } from '@/utils/cloudDrive/icons'
import { formatDate } from '@/utils/formatTime'

defineOptions({ name: 'CloudRecycle' })

// 空间类型
const spaceType = ref(SPACE_TYPE.PERSONAL)

// 查询参数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 20
})

// 列表数据
const loading = ref(false)
const list = ref<CloudRecycleItemVO[]>([])
const total = ref(0)
const selectedItems = ref<CloudRecycleItemVO[]>([])

// 统计信息
const recycleStats = ref<{ count: number; size: number } | null>(null)

// 获取扩展名
const getExtension = (name: string) => {
  const parts = name.split('.')
  return parts.length > 1 ? parts[parts.length - 1] : ''
}

// 获取列表
const getList = async () => {
  loading.value = true
  try {
    const data = await CloudRecycleApi.getCloudRecycleList({
      spaceType: spaceType.value
    })
    list.value = data || []
    total.value = data?.length || 0
    // 从列表数据计算统计信息
    updateStats()
  } finally {
    loading.value = false
  }
}

// 从列表数据计算统计信息
const updateStats = () => {
  if (list.value.length === 0) {
    recycleStats.value = null
    return
  }
  const totalSize = list.value.reduce((sum, item) => sum + (item.size || 0), 0)
  recycleStats.value = {
    count: list.value.length,
    size: totalSize
  }
}

// 空间类型变化
const handleSpaceTypeChange = () => {
  queryParams.pageNo = 1
  selectedItems.value = []
  getList()
}

// 选择变化
const handleSelectionChange = (selection: CloudRecycleItemVO[]) => {
  selectedItems.value = selection
}

// 恢复
const handleRestore = async (row: CloudRecycleItemVO) => {
  try {
    await ElMessageBox.confirm(`确定要恢复"${row.resourceName}"吗？`, '提示', { type: 'info' })
    await CloudRecycleApi.restoreCloudRecycleItem({
      resourceType: row.resourceType,
      resourceIds: [row.resourceId]
    })
    ElMessage.success('恢复成功')
    getList()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

// 批量恢复
const handleBatchRestore = async () => {
  if (selectedItems.value.length === 0) return

  try {
    await ElMessageBox.confirm(`确定要恢复选中的 ${selectedItems.value.length} 项吗？`, '提示', { type: 'info' })

    // 按类型分组恢复
    const fileItems = selectedItems.value.filter((i) => i.resourceType === RESOURCE_TYPE.FILE)
    const folderItems = selectedItems.value.filter((i) => i.resourceType === RESOURCE_TYPE.FOLDER)

    if (fileItems.length > 0) {
      await CloudRecycleApi.restoreCloudRecycleItem({
        resourceType: RESOURCE_TYPE.FILE,
        resourceIds: fileItems.map((i) => i.resourceId)
      })
    }
    if (folderItems.length > 0) {
      await CloudRecycleApi.restoreCloudRecycleItem({
        resourceType: RESOURCE_TYPE.FOLDER,
        resourceIds: folderItems.map((i) => i.resourceId)
      })
    }

    ElMessage.success('恢复成功')
    selectedItems.value = []
    getList()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

// 彻底删除
const handlePermanentDelete = async (row: CloudRecycleItemVO) => {
  try {
    await ElMessageBox.confirm(
      `确定要彻底删除"${row.resourceName}"吗？删除后将无法恢复！`,
      '警告',
      { type: 'error' }
    )
    await CloudRecycleApi.permanentDeleteCloudRecycleItem({
      resourceType: row.resourceType,
      resourceIds: [row.resourceId]
    })
    ElMessage.success('删除成功')
    getList()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

// 批量彻底删除
const handleBatchPermanentDelete = async () => {
  if (selectedItems.value.length === 0) return

  try {
    await ElMessageBox.confirm(
      `确定要彻底删除选中的 ${selectedItems.value.length} 项吗？删除后将无法恢复！`,
      '警告',
      { type: 'error' }
    )

    const fileItems = selectedItems.value.filter((i) => i.resourceType === RESOURCE_TYPE.FILE)
    const folderItems = selectedItems.value.filter((i) => i.resourceType === RESOURCE_TYPE.FOLDER)

    if (fileItems.length > 0) {
      await CloudRecycleApi.permanentDeleteCloudRecycleItem({
        resourceType: RESOURCE_TYPE.FILE,
        resourceIds: fileItems.map((i) => i.resourceId)
      })
    }
    if (folderItems.length > 0) {
      await CloudRecycleApi.permanentDeleteCloudRecycleItem({
        resourceType: RESOURCE_TYPE.FOLDER,
        resourceIds: folderItems.map((i) => i.resourceId)
      })
    }

    ElMessage.success('删除成功')
    selectedItems.value = []
    getList()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

// 清空回收站
const handleClearRecycle = async () => {
  try {
    await ElMessageBox.confirm('确定要清空回收站吗？此操作不可逆！', '警告', {
      type: 'error',
      confirmButtonText: '确定清空'
    })
    await CloudRecycleApi.clearCloudRecycle(spaceType.value)
    ElMessage.success('回收站已清空')
    getList()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

onMounted(() => {
  getList()
})
</script>

<style lang="scss" scoped>
.space-tabs {
  .el-radio-group {
    display: flex;
    gap: 0;
  }
}

.action-bar {
  display: flex;
  align-items: center;
  gap: 12px;

  .stats-info {
    margin-left: auto;
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }
}

.file-name-cell {
  display: flex;
  align-items: center;

  .file-icon {
    margin-right: 8px;
    font-size: 18px;
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60px 0;

  p {
    margin-top: 16px;
    color: var(--el-text-color-secondary);
  }
}
</style>
