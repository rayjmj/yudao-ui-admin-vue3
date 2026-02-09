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
      <el-form-item label="单据编号" prop="outboundNo">
        <el-input
          v-model="queryParams.outboundNo"
          placeholder="请输入单据编号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="订单编号" prop="orderNo">
        <el-input
          v-model="queryParams.orderNo"
          placeholder="请输入订单编号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="渠道名称" prop="channelName">
        <el-input
          v-model="queryParams.channelName"
          placeholder="请输入渠道名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="出库类型" prop="outboundType">
        <el-select
          v-model="queryParams.outboundType"
          placeholder="请选择出库类型"
          clearable
          class="!w-240px"
        >
          <el-option label="订单出库" :value="1" />
          <el-option label="调拨出库" :value="2" />
          <el-option label="盘亏出库" :value="3" />
          <el-option label="其他" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择状态"
          clearable
          class="!w-240px"
        >
          <el-option label="已保存" :value="1" />
          <el-option label="已审核" :value="2" />
          <el-option label="已出库" :value="3" />
        </el-select>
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
      <el-table-column label="单据编号" align="center" prop="outboundNo" width="160" />
      <el-table-column label="订单编号" align="center" prop="orderNo" width="160" />
      <el-table-column label="出库渠道" align="center" prop="channelName" width="120" />
      <el-table-column label="出库来源" align="center" prop="outboundSource" width="120" />
      <el-table-column label="出库类型" align="center" prop="outboundType" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.outboundType === 1" type="primary">订单出库</el-tag>
          <el-tag v-else-if="scope.row.outboundType === 2" type="warning">调拨出库</el-tag>
          <el-tag v-else-if="scope.row.outboundType === 3" type="danger">盘亏出库</el-tag>
          <el-tag v-else type="info">其他</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="出库日期" align="center" prop="outboundDate" width="120" />
      <el-table-column label="商品名称" align="center" prop="productName" width="150" />
      <el-table-column label="商品编码" align="center" prop="productNo" width="120" />
      <el-table-column label="规格型号" align="center" prop="specModel" width="100" />
      <el-table-column label="出库数量" align="center" prop="totalQuantity" width="100">
        <template #default="scope">
          <span class="text-red-500 font-bold">{{ scope.row.totalQuantity }}</span>
        </template>
      </el-table-column>
      <el-table-column label="在库量" align="center" prop="stockQuantity" width="100" />
      <el-table-column label="单位" align="center" prop="productUnit" width="80" />
      <el-table-column label="状态" align="center" prop="status" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 1">已保存</el-tag>
          <el-tag v-else-if="scope.row.status === 2" type="warning">已审核</el-tag>
          <el-tag v-else-if="scope.row.status === 3" type="success">已出库</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" prop="remark" width="150" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="170" />
      <el-table-column label="操作" align="center" fixed="right" width="80">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openDetail(scope.row)"
            v-hasPermi="['crm:purchase-outbound:query']"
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
  <el-dialog v-model="detailVisible" title="出库详情" width="600px">
    <el-descriptions :column="2" border v-if="detailData">
      <el-descriptions-item label="单据编号">{{ detailData.outboundNo }}</el-descriptions-item>
      <el-descriptions-item label="订单编号">{{ detailData.orderNo }}</el-descriptions-item>
      <el-descriptions-item label="出库渠道">{{ detailData.channelName }}</el-descriptions-item>
      <el-descriptions-item label="出库来源">{{ detailData.outboundSource }}</el-descriptions-item>
      <el-descriptions-item label="出库类型">
        <el-tag v-if="detailData.outboundType === 1" type="primary">订单出库</el-tag>
        <el-tag v-else-if="detailData.outboundType === 2" type="warning">调拨出库</el-tag>
        <el-tag v-else-if="detailData.outboundType === 3" type="danger">盘亏出库</el-tag>
        <el-tag v-else type="info">其他</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="出库日期">{{ detailData.outboundDate }}</el-descriptions-item>
      <el-descriptions-item label="商品名称">{{ detailData.productName }}</el-descriptions-item>
      <el-descriptions-item label="商品编码">{{ detailData.productNo }}</el-descriptions-item>
      <el-descriptions-item label="规格型号">{{ detailData.specModel }}</el-descriptions-item>
      <el-descriptions-item label="出库数量">
        <span class="text-red-500 font-bold">{{ detailData.totalQuantity }}</span>
      </el-descriptions-item>
      <el-descriptions-item label="单位">{{ detailData.productUnit }}</el-descriptions-item>
      <el-descriptions-item label="在库量">{{ detailData.stockQuantity }}</el-descriptions-item>
      <el-descriptions-item label="状态">
        <el-tag v-if="detailData.status === 1">已保存</el-tag>
        <el-tag v-else-if="detailData.status === 2" type="warning">已审核</el-tag>
        <el-tag v-else-if="detailData.status === 3" type="success">已出库</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="创建时间">{{ detailData.createTime }}</el-descriptions-item>
      <el-descriptions-item label="备注" :span="2">{{ detailData.remark }}</el-descriptions-item>
    </el-descriptions>
    <template #footer>
      <el-button @click="detailVisible = false">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import * as OutboundApi from '@/api/crm/order/outbound'

defineOptions({ name: 'CrmPurchaseOutbound' })

const loading = ref(false)
const list = ref([])
const total = ref(0)
const queryFormRef = ref()

// 查询参数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  outboundNo: undefined,
  orderNo: undefined,
  channelName: undefined,
  outboundType: undefined,
  status: undefined
})

// 详情弹窗
const detailVisible = ref(false)
const detailData = ref<OutboundApi.PurchaseOutboundVO | null>(null)

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await OutboundApi.getPurchaseOutboundPage(queryParams)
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
const openDetail = (row: OutboundApi.PurchaseOutboundVO) => {
  detailData.value = row
  detailVisible.value = true
}

/** 初始化 */
onMounted(() => {
  getList()
})
</script>
