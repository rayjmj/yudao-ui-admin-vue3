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
      <el-form-item label="渠道名称" prop="channelName">
        <el-input
          v-model="queryParams.channelName"
          placeholder="请输入渠道名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="产品名称" prop="productName">
        <el-input
          v-model="queryParams.productName"
          placeholder="请输入产品名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="产品编号" prop="productNo">
        <el-input
          v-model="queryParams.productNo"
          placeholder="请输入产品编号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="批号" prop="batchNo">
        <el-input
          v-model="queryParams.batchNo"
          placeholder="请输入批号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="渠道名称" align="center" prop="channelName" width="150" />
      <el-table-column label="产品名称" align="center" prop="productName" width="150" />
      <el-table-column label="产品编号" align="center" prop="productNo" width="120" />
      <el-table-column label="规格类型" align="center" prop="specType" width="100" />
      <el-table-column label="批号" align="center" prop="batchNo" width="100" />
      <el-table-column label="基本单位" align="center" prop="baseUnit" width="80" />
      <el-table-column label="库存数量" align="center" prop="stockQuantity" width="100">
        <template #default="scope">
          <span class="text-blue-500 font-bold">{{ scope.row.stockQuantity }}</span>
        </template>
      </el-table-column>
      <el-table-column label="可用数量" align="center" prop="availableQuantity" width="100">
        <template #default="scope">
          <span class="text-green-500">{{ scope.row.availableQuantity }}</span>
        </template>
      </el-table-column>
      <el-table-column label="锁定数量" align="center" prop="lockedQuantity" width="100">
        <template #default="scope">
          <span class="text-orange-500">{{ scope.row.lockedQuantity }}</span>
        </template>
      </el-table-column>
      <el-table-column label="生产日期" align="center" prop="productionDate" width="120" />
      <el-table-column label="有效期限" align="center" prop="expiryDate" width="120">
        <template #default="scope">
          <span :class="isExpiringSoon(scope.row.expiryDate) ? 'text-red-500' : ''">
            {{ scope.row.expiryDate }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="仓库位置" align="center" prop="warehouseLocation" width="120" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="170" />
      <el-table-column label="操作" align="center" fixed="right" width="80">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openDetail(scope.row)"
            v-hasPermi="['crm:channel-stock:query']"
          >
            详情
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
  <el-dialog v-model="detailVisible" title="库存详情" width="600px">
    <el-descriptions :column="2" border v-if="detailData">
      <el-descriptions-item label="渠道名称">{{ detailData.channelName }}</el-descriptions-item>
      <el-descriptions-item label="产品名称">{{ detailData.productName }}</el-descriptions-item>
      <el-descriptions-item label="产品编号">{{ detailData.productNo }}</el-descriptions-item>
      <el-descriptions-item label="规格类型">{{ detailData.specType }}</el-descriptions-item>
      <el-descriptions-item label="批号">{{ detailData.batchNo }}</el-descriptions-item>
      <el-descriptions-item label="基本单位">{{ detailData.baseUnit }}</el-descriptions-item>
      <el-descriptions-item label="库存数量">
        <span class="text-blue-500 font-bold">{{ detailData.stockQuantity }}</span>
      </el-descriptions-item>
      <el-descriptions-item label="可用数量">
        <span class="text-green-500">{{ detailData.availableQuantity }}</span>
      </el-descriptions-item>
      <el-descriptions-item label="锁定数量">
        <span class="text-orange-500">{{ detailData.lockedQuantity }}</span>
      </el-descriptions-item>
      <el-descriptions-item label="仓库位置">{{ detailData.warehouseLocation }}</el-descriptions-item>
      <el-descriptions-item label="生产日期">{{ detailData.productionDate }}</el-descriptions-item>
      <el-descriptions-item label="有效期限">
        <span :class="isExpiringSoon(detailData.expiryDate) ? 'text-red-500' : ''">
          {{ detailData.expiryDate }}
        </span>
      </el-descriptions-item>
      <el-descriptions-item label="创建时间">{{ detailData.createTime }}</el-descriptions-item>
    </el-descriptions>
    <template #footer>
      <el-button @click="detailVisible = false">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import * as StockApi from '@/api/crm/order/stock'

defineOptions({ name: 'CrmChannelStock' })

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
