<template>
  <ContentWrap class="cloud-manage-filter-card">
    <el-form
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      class="cloud-manage-filter-form"
    >
      <el-form-item :label="t('cloud.recycle.searchLabel')" prop="resourceName">
        <el-input
          v-model="queryParams.resourceName"
          :placeholder="t('cloud.recycle.searchPlaceholder')"
          clearable
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item :label="t('cloud.recycle.spaceTypeLabel')" prop="spaceType">
        <el-select v-model="spaceType" style="width: 140px">
          <el-option :label="t('cloud.recycle.spacePersonal')" :value="SPACE_TYPE.PERSONAL" />
          <el-option :label="t('cloud.recycle.spaceDept')" :value="SPACE_TYPE.DEPARTMENT" />
          <el-option :label="t('cloud.recycle.spaceEnterprise')" :value="SPACE_TYPE.ENTERPRISE" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">
          <Icon icon="ep:search" class="mr-5px" /> {{ t('cloud.shareManage.search') }}
        </el-button>
        <el-button @click="resetQuery">
          <Icon icon="ep:refresh" class="mr-5px" /> {{ t('cloud.shareManage.reset') }}
        </el-button>
        <el-button
          type="primary"
          :disabled="selectedItems.length === 0"
          @click="handleBatchRestore"
        >
          <Icon icon="ep:refresh-left" class="mr-5px" />
          {{ t('cloud.recycle.restoreSelected') }}
        </el-button>
        <el-button
          type="danger"
          :disabled="selectedItems.length === 0"
          @click="handleBatchPermanentDelete"
        >
          <Icon icon="ep:delete" class="mr-5px" />
          {{ t('cloud.recycle.deleteSelected') }}
        </el-button>
        <el-button type="danger" plain @click="handleClearRecycle">
          <Icon icon="ep:delete-filled" class="mr-5px" />
          {{ t('cloud.recycle.clear') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap class="cloud-manage-list-card">
    <div class="cloud-table-shell">
      <el-table
        v-loading="loading"
        :data="list"
        @selection-change="handleSelectionChange"
      >
        <template #empty>
          <div class="cloud-empty-state cloud-empty-state--plain">
            <Icon icon="ep:delete" :size="64" class="cloud-empty-state__icon" />
            <div class="cloud-empty-state__title">{{ t('cloud.recycle.empty') }}</div>
          </div>
        </template>
        <el-table-column type="selection" width="50" />
      <el-table-column
        :label="t('cloud.recycle.columns.name')"
        min-width="250"
        show-overflow-tooltip
      >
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
      <el-table-column :label="t('cloud.recycle.columns.type')" width="100">
        <template #default="{ row }">
          {{
            row.resourceType === RESOURCE_TYPE.FOLDER
              ? t('cloud.recycle.typeFolder')
              : t('cloud.recycle.typeFile')
          }}
        </template>
      </el-table-column>
      <el-table-column :label="t('cloud.recycle.columns.size')" width="120" align="right">
        <template #default="{ row }">
          {{ row.resourceType === RESOURCE_TYPE.FOLDER ? '-' : formatFileSize(row.size) }}
        </template>
      </el-table-column>
      <el-table-column
        :label="t('cloud.recycle.columns.originalPath')"
        min-width="200"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          {{ row.originalPath || '/' }}
        </template>
      </el-table-column>
      <el-table-column :label="t('cloud.recycle.columns.deletedTime')" width="180">
        <template #default="{ row }">
          {{ formatDate(row.deletedTime) }}
        </template>
      </el-table-column>
      <el-table-column :label="t('cloud.recycle.columns.deletedBy')" width="120">
        <template #default="{ row }">
          {{ row.deletedByName || '-' }}
        </template>
      </el-table-column>
      <el-table-column
        :label="t('cloud.recycle.columns.actions')"
        min-width="190"
        fixed="right"
        align="center"
      >
        <template #default="{ row }">
          <div class="recycle-row-actions">
            <el-button link type="primary" @click="handleRestore(row)">
              {{ t('cloud.recycle.columns.restore') }}
            </el-button>
            <el-button link type="danger" @click="handlePermanentDelete(row)">
              {{ t('cloud.recycle.columns.delete') }}
            </el-button>
          </div>
        </template>
      </el-table-column>
      </el-table>
    </div>

    <!-- 分页 -->
    <Pagination
      class="cloud-manage-pagination"
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessageBox, ElForm } from 'element-plus'
import type { CloudRecycleItemVO } from '@/api/infra/cloud/types'
import * as CloudRecycleApi from '@/api/infra/cloud/recycle'
import { SPACE_TYPE, RESOURCE_TYPE, formatFileSize } from '@/utils/cloudDrive/constants'
import { getFileIcon, getFileColor } from '@/utils/cloudDrive/icons'
import { formatDate } from '@/utils/formatTime'
import { useI18n } from '@/hooks/web/useI18n'

defineOptions({ name: 'CloudRecycle' })

const { t } = useI18n()

// 空间类型
const spaceType = ref(SPACE_TYPE.PERSONAL)

// 查询参数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 20,
  resourceName: undefined as string | undefined
})
const queryFormRef = ref<InstanceType<typeof ElForm>>()

// 列表数据
const loading = ref(false)
const list = ref<CloudRecycleItemVO[]>([])
const total = ref(0)
const selectedItems = ref<CloudRecycleItemVO[]>([])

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
      spaceType: spaceType.value,
      resourceName: queryParams.resourceName
    })
    list.value = data || []
    total.value = data?.length || 0
  } finally {
    loading.value = false
  }
}

// 搜索
const handleQuery = () => {
  queryParams.pageNo = 1
  selectedItems.value = []
  getList()
}

// 重置
const resetQuery = () => {
  queryFormRef.value?.resetFields()
  spaceType.value = SPACE_TYPE.PERSONAL
  handleQuery()
}

// 选择变化
const handleSelectionChange = (selection: CloudRecycleItemVO[]) => {
  selectedItems.value = selection
}

// 恢复
const handleRestore = async (row: CloudRecycleItemVO) => {
  try {
    await ElMessageBox.confirm(
      t('cloud.recycle.restoreConfirm', { name: row.resourceName }),
      t('common.confirmTitle'),
      { type: 'info' }
    )
    await CloudRecycleApi.restoreCloudRecycleItem({
      resourceType: row.resourceType,
      resourceIds: [row.resourceId]
    })
    ElMessage.success(t('cloud.recycle.restoreSuccess'))
    getList()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

// 批量恢复
const handleBatchRestore = async () => {
  if (selectedItems.value.length === 0) return

  try {
    await ElMessageBox.confirm(
      t('cloud.recycle.restoreBatchConfirm', { count: selectedItems.value.length }),
      t('common.confirmTitle'),
      { type: 'info' }
    )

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

    ElMessage.success(t('cloud.recycle.restoreSuccess'))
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
      t('cloud.recycle.deleteConfirm', { name: row.resourceName }),
      t('common.confirmTitle'),
      { type: 'error' }
    )
    await CloudRecycleApi.permanentDeleteCloudRecycleItem({
      resourceType: row.resourceType,
      resourceIds: [row.resourceId]
    })
    ElMessage.success(t('cloud.recycle.deleteSuccess'))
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
      t('cloud.recycle.deleteBatchConfirm', { count: selectedItems.value.length }),
      t('common.confirmTitle'),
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

    ElMessage.success(t('cloud.recycle.deleteSuccess'))
    selectedItems.value = []
    getList()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

// 清空回收站
const handleClearRecycle = async () => {
  try {
    await ElMessageBox.confirm(t('cloud.recycle.clearConfirm'), t('common.confirmTitle'), {
      type: 'error',
      confirmButtonText: t('cloud.recycle.clearConfirmButton')
    })
    await CloudRecycleApi.clearCloudRecycle(spaceType.value)
    ElMessage.success(t('cloud.recycle.clearSuccess'))
    getList()
  } catch (error: any) {
    if (error !== 'cancel') console.error(error)
  }
}

onMounted(() => {
  getList()
})
</script>

<style lang="scss" src="../styles/cloud-drive-premium.scss"></style>

<style lang="scss" scoped>
.recycle-row-actions {
  display: inline-flex;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: center;
  gap: 2px;
  white-space: nowrap;
}

.file-name-cell {
  display: flex;
  align-items: center;

  .file-icon {
    margin-right: 8px;
    font-size: 18px;
  }
}

</style>
