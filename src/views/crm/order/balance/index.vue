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
      <el-form-item label="客户名称" prop="customerName">
        <el-input
          v-model="queryParams.customerName"
          placeholder="请输入客户名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="单据编码" prop="sourceNo">
        <el-input
          v-model="queryParams.sourceNo"
          placeholder="请输入本源单据编码"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="流水类型" prop="recordType">
        <el-select
          v-model="queryParams.recordType"
          placeholder="请选择流水类型"
          clearable
          class="!w-240px"
        >
          <el-option label="定金收取" :value="1" />
          <el-option label="单据调整" :value="2" />
          <el-option label="其他" :value="3" />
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
      <el-table-column label="客户名称" align="center" prop="customerName" width="150" />
      <el-table-column label="本源单据编码" align="center" prop="sourceNo" width="160" />
      <el-table-column label="本源单据名称" align="center" prop="sourceName" width="120" />
      <el-table-column label="流水类型" align="center" prop="recordType" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.recordType === 1" type="success">定金收取</el-tag>
          <el-tag v-else-if="scope.row.recordType === 2" type="warning">单据调整</el-tag>
          <el-tag v-else type="info">其他</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="更新事项" align="center" prop="updateEvent" width="150" />
      <el-table-column label="原始余额" align="center" prop="originalAmount" width="120">
        <template #default="scope">
          {{ scope.row.originalAmount?.toFixed(2) }}
        </template>
      </el-table-column>
      <el-table-column label="变动金额" align="center" prop="changeAmount" width="120">
        <template #default="scope">
          <span :class="scope.row.changeAmount >= 0 ? 'text-green-500' : 'text-red-500'">
            {{ scope.row.changeAmount >= 0 ? '+' : '' }}{{ scope.row.changeAmount?.toFixed(2) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="变动后余额" align="center" prop="balanceAmount" width="120">
        <template #default="scope">
          <span class="text-blue-500 font-bold">{{ scope.row.balanceAmount?.toFixed(2) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="流水发生时间" align="center" prop="flowTime" width="170" />
      <el-table-column label="备注" align="center" prop="remark" width="150" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="170" />
      <el-table-column label="操作" align="center" fixed="right" width="80">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openDetail(scope.row.id)"
            v-hasPermi="['crm:balance-record:query']"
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
  <el-dialog v-model="detailVisible" title="余额流水详情" width="600px">
    <el-descriptions :column="2" border v-if="detailData">
      <el-descriptions-item label="客户名称">{{ detailData.customerName }}</el-descriptions-item>
      <el-descriptions-item label="流水类型">
        <el-tag v-if="detailData.recordType === 1" type="success">定金收取</el-tag>
        <el-tag v-else-if="detailData.recordType === 2" type="warning">单据调整</el-tag>
        <el-tag v-else type="info">其他</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="本源单据编码">{{ detailData.sourceNo }}</el-descriptions-item>
      <el-descriptions-item label="本源单据名称">{{ detailData.sourceName }}</el-descriptions-item>
      <el-descriptions-item label="更新事项" :span="2">{{ detailData.updateEvent }}</el-descriptions-item>
      <el-descriptions-item label="原始余额">{{ detailData.originalAmount?.toFixed(2) }}</el-descriptions-item>
      <el-descriptions-item label="变动金额">
        <span :class="(detailData.changeAmount ?? 0) >= 0 ? 'text-green-500' : 'text-red-500'">
          {{ (detailData.changeAmount ?? 0) >= 0 ? '+' : '' }}{{ detailData.changeAmount?.toFixed(2) }}
        </span>
      </el-descriptions-item>
      <el-descriptions-item label="变动后余额">
        <span class="text-blue-500 font-bold">{{ detailData.balanceAmount?.toFixed(2) }}</span>
      </el-descriptions-item>
      <el-descriptions-item label="流水发生时间">{{ detailData.flowTime }}</el-descriptions-item>
      <el-descriptions-item label="备注" :span="2">{{ detailData.remark }}</el-descriptions-item>
      <el-descriptions-item label="创建时间">{{ detailData.createTime }}</el-descriptions-item>
    </el-descriptions>
    <template #footer>
      <el-button @click="detailVisible = false">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import * as BalanceApi from '@/api/crm/order/balance'

defineOptions({ name: 'CrmBalanceRecord' })

const loading = ref(false)
const list = ref([])
const total = ref(0)
const queryFormRef = ref()

// 查询参数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  customerName: undefined,
  sourceNo: undefined,
  recordType: undefined
})

// 详情弹窗
const detailVisible = ref(false)
const detailData = ref<BalanceApi.BalanceRecordVO | null>(null)

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await BalanceApi.getBalanceRecordPage(queryParams)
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
const openDetail = async (id: number) => {
  const data = await BalanceApi.getBalanceRecord(id)
  detailData.value = data
  detailVisible.value = true
}

/** 初始化 */
onMounted(() => {
  getList()
})
</script>
