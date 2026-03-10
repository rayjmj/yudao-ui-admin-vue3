<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item :label="t('crm.orderDownload.fileName')" prop="fileName">
        <el-input
          v-model="queryParams.fileName"
          :placeholder="t('crm.orderDownload.fileNamePlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('crm.orderDownload.fileCategory')" prop="fileCategory">
        <el-select
          v-model="queryParams.fileCategory"
          :placeholder="t('crm.orderDownload.fileCategoryPlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option :label="t('crm.orderDownload.categoryOrder')" :value="1" />
          <el-option :label="t('crm.orderDownload.categoryReport')" :value="2" />
          <el-option :label="t('crm.orderDownload.categoryTemplate')" :value="3" />
          <el-option :label="t('crm.orderDownload.categoryOther')" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('crm.orderDownload.status')" prop="status">
        <el-select
          v-model="queryParams.status"
          :placeholder="t('crm.orderDownload.statusPlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option :label="t('crm.orderDownload.statusGenerating')" :value="1" />
          <el-option :label="t('crm.orderDownload.statusAvailable')" :value="2" />
          <el-option :label="t('crm.orderDownload.statusExpired')" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery">
          <Icon icon="ep:search" class="mr-5px" />
          {{ t('common.search') }}
        </el-button>
        <el-button @click="resetQuery">
          <Icon icon="ep:refresh" class="mr-5px" />
          {{ t('common.reset') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column
        :label="t('crm.orderDownload.fileName')"
        align="center"
        prop="fileName"
        min-width="200"
      />
      <el-table-column
        :label="t('crm.orderDownload.fileType')"
        align="center"
        prop="fileType"
        width="100"
      />
      <el-table-column
        :label="t('crm.orderDownload.fileSize')"
        align="center"
        prop="fileSize"
        width="120"
      >
        <template #default="scope">
          {{ formatFileSize(scope.row.fileSize) }}
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderDownload.fileCategory')"
        align="center"
        prop="fileCategory"
        width="100"
      >
        <template #default="scope">
          <el-tag v-if="scope.row.fileCategory === 1" type="primary">
            {{ t('crm.orderDownload.categoryOrder') }}
          </el-tag>
          <el-tag v-else-if="scope.row.fileCategory === 2" type="success">
            {{ t('crm.orderDownload.categoryReport') }}
          </el-tag>
          <el-tag v-else-if="scope.row.fileCategory === 3" type="warning">
            {{ t('crm.orderDownload.categoryTemplate') }}
          </el-tag>
          <el-tag v-else type="info">
            {{ t('crm.orderDownload.categoryOther') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderDownload.downloadCount')"
        align="center"
        prop="downloadCount"
        width="100"
      />
      <el-table-column
        :label="t('crm.orderDownload.status')"
        align="center"
        prop="status"
        width="100"
      >
        <template #default="scope">
          <el-tag v-if="scope.row.status === 1" type="warning">
            {{ t('crm.orderDownload.statusGenerating') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 2" type="success">
            {{ t('crm.orderDownload.statusAvailable') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 3" type="info">
            {{ t('crm.orderDownload.statusExpired') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderDownload.expireTime')"
        align="center"
        prop="expireTime"
        width="170"
      />
      <el-table-column
        :label="t('crm.orderDownload.createTime')"
        align="center"
        prop="createTime"
        width="170"
      />
      <el-table-column
        :label="t('common.operate')"
        align="center"
        fixed="right"
        width="120"
      >
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="handleDownload(scope.row)"
            v-hasPermi="['crm:download-file:query']"
            :disabled="scope.row.status !== 2"
          >
            {{ t('common.download') }}
          </el-button>
          <el-button
            link
            type="primary"
            @click="openDetail(scope.row)"
            v-hasPermi="['crm:download-file:query']"
          >
            {{ t('common.detail') }}
          </el-button>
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
  </ContentWrap>

  <!-- 详情弹窗 -->
  <el-dialog v-model="detailVisible" :title="t('crm.orderDownload.detailTitle')" width="600px">
    <el-descriptions :column="2" border v-if="detailData">
      <el-descriptions-item :label="t('crm.orderDownload.fileName')" :span="2">
        {{ detailData.fileName }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderDownload.fileType')">
        {{ detailData.fileType }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderDownload.fileSize')">
        {{ formatFileSize(detailData.fileSize) }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderDownload.fileCategory')">
        <el-tag v-if="detailData.fileCategory === 1" type="primary">
          {{ t('crm.orderDownload.categoryOrder') }}
        </el-tag>
        <el-tag v-else-if="detailData.fileCategory === 2" type="success">
          {{ t('crm.orderDownload.categoryReport') }}
        </el-tag>
        <el-tag v-else-if="detailData.fileCategory === 3" type="warning">
          {{ t('crm.orderDownload.categoryTemplate') }}
        </el-tag>
        <el-tag v-else type="info">
          {{ t('crm.orderDownload.categoryOther') }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderDownload.status')">
        <el-tag v-if="detailData.status === 1" type="warning">
          {{ t('crm.orderDownload.statusGenerating') }}
        </el-tag>
        <el-tag v-else-if="detailData.status === 2" type="success">
          {{ t('crm.orderDownload.statusAvailable') }}
        </el-tag>
        <el-tag v-else-if="detailData.status === 3" type="info">
          {{ t('crm.orderDownload.statusExpired') }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderDownload.downloadCount')">
        {{ detailData.downloadCount }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderDownload.relationType')">
        {{ detailData.relationType }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderDownload.expireTime')">
        {{ detailData.expireTime }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderDownload.createTime')">
        {{ detailData.createTime }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderDownload.fileUrl')" :span="2">
        <el-link type="primary" :href="detailData.fileUrl" target="_blank">
          {{ detailData.fileUrl }}
        </el-link>
      </el-descriptions-item>
    </el-descriptions>
    <template #footer>
      <el-button @click="detailVisible = false">
        {{ t('common.close') }}
      </el-button>
      <el-button
        type="primary"
        @click="handleDownload(detailData!)"
        :disabled="detailData?.status !== 2"
      >
        {{ t('common.download') }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import * as DownloadApi from '@/api/crm/order/download'

defineOptions({ name: 'CrmDownloadFile' })

const { t } = useI18n()

const loading = ref(false)
const list = ref([])
const total = ref(0)
const queryFormRef = ref()

// 查询参数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  fileName: undefined,
  fileCategory: undefined,
  status: undefined
})

// 详情弹窗
const detailVisible = ref(false)
const detailData = ref<DownloadApi.DownloadFileVO | null>(null)

/** 格式化文件大小 */
const formatFileSize = (size?: number) => {
  if (!size) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let index = 0
  let fileSize = size
  while (fileSize >= 1024 && index < units.length - 1) {
    fileSize /= 1024
    index++
  }
  return `${fileSize.toFixed(2)} ${units[index]}`
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await DownloadApi.getDownloadFilePage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields()
  handleQuery()
}

/** 下载文件 */
const handleDownload = async (row: DownloadApi.DownloadFileVO) => {
  if (!row.fileUrl) {
    ElMessage.warning(t('crm.orderDownload.urlMissing'))
    return
  }
  // 增加下载次数
  if (row.id) {
    await DownloadApi.incrementDownloadCount(row.id)
  }
  // 打开下载链接
  window.open(row.fileUrl, '_blank')
  // 刷新列表
  getList()
}

/** 查看详情 */
const openDetail = (row: DownloadApi.DownloadFileVO) => {
  detailData.value = row
  detailVisible.value = true
}

/** 初始化 */
onMounted(() => {
  getList()
})
</script>
