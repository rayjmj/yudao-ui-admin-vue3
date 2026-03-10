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
      <el-form-item :label="t('crm.orderStock.channelName')" prop="channelName">
        <el-input
          v-model="queryParams.channelName"
          :placeholder="t('crm.orderStock.channelNamePlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('crm.orderStock.productName')" prop="productName">
        <el-input
          v-model="queryParams.productName"
          :placeholder="t('crm.orderStock.productNamePlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('crm.orderStock.productNo')" prop="productNo">
        <el-input
          v-model="queryParams.productNo"
          :placeholder="t('crm.orderStock.productNoPlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('crm.orderStock.batchNo')" prop="batchNo">
        <el-input
          v-model="queryParams.batchNo"
          :placeholder="t('crm.orderStock.batchNoPlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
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
        :label="t('crm.orderStock.channelName')"
        align="center"
        prop="channelName"
        width="150"
      />
      <el-table-column
        :label="t('crm.orderStock.productName')"
        align="center"
        prop="productName"
        width="150"
      />
      <el-table-column
        :label="t('crm.orderStock.productNo')"
        align="center"
        prop="productNo"
        width="120"
      />
      <el-table-column
        :label="t('crm.orderStock.specType')"
        align="center"
        prop="specType"
        width="100"
      />
      <el-table-column
        :label="t('crm.orderStock.batchNo')"
        align="center"
        prop="batchNo"
        width="100"
      />
      <el-table-column
        :label="t('crm.orderStock.baseUnit')"
        align="center"
        prop="baseUnit"
        width="80"
      />
      <el-table-column
        :label="t('crm.orderStock.stockQuantity')"
        align="center"
        prop="stockQuantity"
        width="100"
      >
        <template #default="scope">
          <span class="text-blue-500 font-bold">{{ scope.row.stockQuantity }}</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderStock.availableQuantity')"
        align="center"
        prop="availableQuantity"
        width="100"
      >
        <template #default="scope">
          <span class="text-green-500">{{ scope.row.availableQuantity }}</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderStock.lockedQuantity')"
        align="center"
        prop="lockedQuantity"
        width="100"
      >
        <template #default="scope">
          <span class="text-orange-500">{{ scope.row.lockedQuantity }}</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderStock.productionDate')"
        align="center"
        prop="productionDate"
        width="120"
      />
      <el-table-column
        :label="t('crm.orderStock.expiryDate')"
        align="center"
        prop="expiryDate"
        width="120"
      >
        <template #default="scope">
          <span :class="isExpiringSoon(scope.row.expiryDate) ? 'text-red-500' : ''">
            {{ scope.row.expiryDate }}
          </span>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderStock.warehouseLocation')"
        align="center"
        prop="warehouseLocation"
        width="120"
      />
      <el-table-column
        :label="t('crm.orderStock.createTime')"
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
            v-hasPermi="['crm:channel-stock:query']"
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
    :title="t('crm.orderStock.detailTitle')"
    width="600px"
  >
    <el-descriptions :column="2" border v-if="detailData">
      <el-descriptions-item :label="t('crm.orderStock.channelName')">
        {{ detailData.channelName }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderStock.productName')">
        {{ detailData.productName }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderStock.productNo')">
        {{ detailData.productNo }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderStock.specType')">
        {{ detailData.specType }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderStock.batchNo')">
        {{ detailData.batchNo }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderStock.baseUnit')">
        {{ detailData.baseUnit }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderStock.stockQuantity')">
        <span class="text-blue-500 font-bold">{{ detailData.stockQuantity }}</span>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderStock.availableQuantity')">
        <span class="text-green-500">{{ detailData.availableQuantity }}</span>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderStock.lockedQuantity')">
        <span class="text-orange-500">{{ detailData.lockedQuantity }}</span>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderStock.warehouseLocation')">
        {{ detailData.warehouseLocation }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderStock.productionDate')">
        {{ detailData.productionDate }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderStock.expiryDate')">
        <span :class="isExpiringSoon(detailData.expiryDate) ? 'text-red-500' : ''">
          {{ detailData.expiryDate }}
        </span>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderStock.createTime')">
        {{ detailData.createTime }}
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
import * as StockApi from '@/api/crm/order/stock'

defineOptions({ name: 'CrmChannelStock' })

const { t } = useI18n()

const loading = ref(false)
const list = ref([])
const total = ref(0)
const queryFormRef = ref()

// 查询参数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  channelName: undefined,
  productName: undefined,
  productNo: undefined,
  batchNo: undefined
})

// 详情弹窗
const detailVisible = ref(false)
const detailData = ref<StockApi.ChannelStockVO | null>(null)

/** 判断是否即将过期(30天内) */
const isExpiringSoon = (expiryDate?: string) => {
  if (!expiryDate) return false
  const expiry = new Date(expiryDate)
  const today = new Date()
  const diffDays = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  return diffDays <= 30 && diffDays >= 0
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await StockApi.getChannelStockPage(queryParams)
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
const openDetail = (row: StockApi.ChannelStockVO) => {
  detailData.value = row
  detailVisible.value = true
}

/** 初始化 */
onMounted(() => {
  getList()
})
</script>
