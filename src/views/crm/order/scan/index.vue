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
      <el-form-item :label="t('crm.orderScan.recordNo')" prop="recordNo">
        <el-input
          v-model="queryParams.recordNo"
          :placeholder="t('crm.orderScan.recordNoPlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('crm.orderScan.productName')" prop="productName">
        <el-input
          v-model="queryParams.productName"
          :placeholder="t('crm.orderScan.productNamePlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('crm.orderScan.scanType')" prop="scanType">
        <el-select
          v-model="queryParams.scanType"
          :placeholder="t('crm.orderScan.scanTypePlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option :label="t('crm.orderScan.scanTypeInbound')" :value="1" />
          <el-option :label="t('crm.orderScan.scanTypeOutbound')" :value="2" />
          <el-option :label="t('crm.orderScan.scanTypeInventory')" :value="3" />
          <el-option :label="t('crm.orderScan.scanTypeQuery')" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('crm.orderScan.recordStatus')" prop="recordStatus">
        <el-select
          v-model="queryParams.recordStatus"
          :placeholder="t('crm.orderScan.recordStatusPlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option :label="t('crm.orderScan.statusPending')" :value="1" />
          <el-option :label="t('crm.orderScan.statusConfirmed')" :value="2" />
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
        :label="t('crm.orderScan.recordNo')"
        align="center"
        prop="recordNo"
        width="160"
      />
      <el-table-column
        :label="t('crm.orderScan.outboundChannel')"
        align="center"
        prop="outboundChannel"
        width="120"
      />
      <el-table-column
        :label="t('crm.orderScan.scanDate')"
        align="center"
        prop="scanDate"
        width="120"
      />
      <el-table-column
        :label="t('crm.orderScan.productCategory')"
        align="center"
        prop="productCategory"
        width="100"
      />
      <el-table-column
        :label="t('crm.orderScan.productName')"
        align="center"
        prop="productName"
        width="150"
      />
      <el-table-column
        :label="t('crm.orderScan.productNo')"
        align="center"
        prop="productNo"
        width="120"
      />
      <el-table-column
        :label="t('crm.orderScan.specModel')"
        align="center"
        prop="specModel"
        width="100"
      />
      <el-table-column
        :label="t('crm.orderScan.businessType')"
        align="center"
        prop="businessType"
        width="100"
      />
      <el-table-column
        :label="t('crm.orderScan.scanType')"
        align="center"
        prop="scanType"
        width="100"
      >
        <template #default="scope">
          <el-tag v-if="scope.row.scanType === 1" type="success">
            {{ t('crm.orderScan.scanTypeInbound') }}
          </el-tag>
          <el-tag v-else-if="scope.row.scanType === 2" type="danger">
            {{ t('crm.orderScan.scanTypeOutbound') }}
          </el-tag>
          <el-tag v-else-if="scope.row.scanType === 3" type="warning">
            {{ t('crm.orderScan.scanTypeInventory') }}
          </el-tag>
          <el-tag v-else type="info">
            {{ t('crm.orderScan.scanTypeQuery') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderScan.scanQuantity')"
        align="center"
        prop="scanQuantity"
        width="100"
      >
        <template #default="scope">
          <span class="text-blue-500 font-bold">{{ scope.row.scanQuantity }}</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderScan.scanUserName')"
        align="center"
        prop="scanUserName"
        width="100"
      />
      <el-table-column
        :label="t('crm.orderScan.scanTime')"
        align="center"
        prop="scanTime"
        width="170"
      />
      <el-table-column
        :label="t('crm.orderScan.recordStatus')"
        align="center"
        prop="recordStatus"
        width="100"
      >
        <template #default="scope">
          <el-tag v-if="scope.row.recordStatus === 1">
            {{ t('crm.orderScan.statusPending') }}
          </el-tag>
          <el-tag v-else-if="scope.row.recordStatus === 2" type="success">
            {{ t('crm.orderScan.statusConfirmed') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderScan.originalNo')"
        align="center"
        prop="originalNo"
        width="160"
      />
      <el-table-column
        :label="t('crm.orderScan.createTime')"
        align="center"
        prop="createTime"
        width="170"
      />
      <el-table-column :label="t('common.operate')" align="center" fixed="right" width="80">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openDetail(scope.row)"
            v-hasPermi="['crm:scan-record:query']"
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
  <el-dialog
    v-model="detailVisible"
    :title="t('crm.orderScan.detailTitle')"
    width="700px"
  >
    <el-descriptions :column="2" border v-if="detailData">
      <el-descriptions-item :label="t('crm.orderScan.recordNo')">
        {{ detailData.recordNo }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderScan.recordStatus')">
        <el-tag v-if="detailData.recordStatus === 1">
          {{ t('crm.orderScan.statusPending') }}
        </el-tag>
        <el-tag v-else-if="detailData.recordStatus === 2" type="success">
          {{ t('crm.orderScan.statusConfirmed') }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderScan.outboundChannel')">
        {{ detailData.outboundChannel }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderScan.scanDate')">
        {{ detailData.scanDate }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderScan.productCategory')">
        {{ detailData.productCategory }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderScan.productName')">
        {{ detailData.productName }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderScan.productNo')">
        {{ detailData.productNo }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderScan.specModel')">
        {{ detailData.specModel }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderScan.businessType')">
        {{ detailData.businessType }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderScan.scanType')">
        <el-tag v-if="detailData.scanType === 1" type="success">
          {{ t('crm.orderScan.scanTypeInbound') }}
        </el-tag>
        <el-tag v-else-if="detailData.scanType === 2" type="danger">
          {{ t('crm.orderScan.scanTypeOutbound') }}
        </el-tag>
        <el-tag v-else-if="detailData.scanType === 3" type="warning">
          {{ t('crm.orderScan.scanTypeInventory') }}
        </el-tag>
        <el-tag v-else type="info">
          {{ t('crm.orderScan.scanTypeQuery') }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderScan.scanQuantity')">
        <span class="text-blue-500 font-bold">{{ detailData.scanQuantity }}</span>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderScan.scanUserName')">
        {{ detailData.scanUserName }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderScan.scanTime')">
        {{ detailData.scanTime }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderScan.location')">
        {{ detailData.location }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderScan.originalNo')">
        {{ detailData.originalNo }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderScan.qrCode')" :span="2">
        {{ detailData.qrCode }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderScan.confirmedContent')" :span="2">
        {{ detailData.confirmedContent }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderScan.remark')" :span="2">
        {{ detailData.remark }}
      </el-descriptions-item>
    </el-descriptions>
    <template #footer>
      <el-button @click="detailVisible = false">
        {{ t('common.close') }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import * as ScanApi from '@/api/crm/order/scan'

defineOptions({ name: 'CrmScanRecord' })

const { t } = useI18n()

const loading = ref(false)
const list = ref([])
const total = ref(0)
const queryFormRef = ref()

// 查询参数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  recordNo: undefined,
  productName: undefined,
  scanType: undefined,
  recordStatus: undefined
})

// 详情弹窗
const detailVisible = ref(false)
const detailData = ref<ScanApi.ScanRecordVO | null>(null)

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await ScanApi.getScanRecordPage(queryParams)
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

/** 查看详情 */
const openDetail = (row: ScanApi.ScanRecordVO) => {
  detailData.value = row
  detailVisible.value = true
}

/** 初始化 */
onMounted(() => {
  getList()
})
</script>
