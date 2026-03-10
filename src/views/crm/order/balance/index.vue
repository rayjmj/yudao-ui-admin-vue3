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
      <el-form-item :label="t('crm.orderBalance.customerName')" prop="customerName">
        <el-input
          v-model="queryParams.customerName"
          :placeholder="t('crm.orderBalance.customerNamePlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('crm.orderBalance.sourceNo')" prop="sourceNo">
        <el-input
          v-model="queryParams.sourceNo"
          :placeholder="t('crm.orderBalance.sourceNoPlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('crm.orderBalance.recordType')" prop="recordType">
        <el-select
          v-model="queryParams.recordType"
          :placeholder="t('crm.orderBalance.recordTypePlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option :label="t('crm.orderBalance.typeDeposit')" :value="1" />
          <el-option :label="t('crm.orderBalance.typeAdjust')" :value="2" />
          <el-option :label="t('crm.orderBalance.typeOther')" :value="3" />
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
        :label="t('crm.orderBalance.customerName')"
        align="center"
        prop="customerName"
        width="150"
      />
      <el-table-column
        :label="t('crm.orderBalance.sourceNo')"
        align="center"
        prop="sourceNo"
        width="160"
      />
      <el-table-column
        :label="t('crm.orderBalance.sourceName')"
        align="center"
        prop="sourceName"
        width="120"
      />
      <el-table-column
        :label="t('crm.orderBalance.recordType')"
        align="center"
        prop="recordType"
        width="100"
      >
        <template #default="scope">
          <el-tag v-if="scope.row.recordType === 1" type="success">
            {{ t('crm.orderBalance.typeDeposit') }}
          </el-tag>
          <el-tag v-else-if="scope.row.recordType === 2" type="warning">
            {{ t('crm.orderBalance.typeAdjust') }}
          </el-tag>
          <el-tag v-else type="info">
            {{ t('crm.orderBalance.typeOther') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderBalance.updateEvent')"
        align="center"
        prop="updateEvent"
        width="150"
      />
      <el-table-column
        :label="t('crm.orderBalance.originalAmount')"
        align="center"
        prop="originalAmount"
        width="120"
      >
        <template #default="scope">
          {{ scope.row.originalAmount?.toFixed(2) }}
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderBalance.changeAmount')"
        align="center"
        prop="changeAmount"
        width="120"
      >
        <template #default="scope">
          <span :class="scope.row.changeAmount >= 0 ? 'text-green-500' : 'text-red-500'">
            {{ scope.row.changeAmount >= 0 ? '+' : '' }}{{ scope.row.changeAmount?.toFixed(2) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderBalance.balanceAmount')"
        align="center"
        prop="balanceAmount"
        width="120"
      >
        <template #default="scope">
          <span class="text-blue-500 font-bold">{{ scope.row.balanceAmount?.toFixed(2) }}</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderBalance.flowTime')"
        align="center"
        prop="flowTime"
        width="170"
      />
      <el-table-column
        :label="t('crm.orderBalance.remark')"
        align="center"
        prop="remark"
        width="150"
      />
      <el-table-column
        :label="t('crm.orderBalance.createTime')"
        align="center"
        prop="createTime"
        width="170"
      />
      <el-table-column :label="t('common.operate')" align="center" fixed="right" width="80">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openDetail(scope.row.id)"
            v-hasPermi="['crm:balance-record:query']"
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
    :title="t('crm.orderBalance.detailTitle')"
    width="600px"
  >
    <el-descriptions :column="2" border v-if="detailData">
      <el-descriptions-item :label="t('crm.orderBalance.customerName')">
        {{ detailData.customerName }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderBalance.recordType')">
        <el-tag v-if="detailData.recordType === 1" type="success">
          {{ t('crm.orderBalance.typeDeposit') }}
        </el-tag>
        <el-tag v-else-if="detailData.recordType === 2" type="warning">
          {{ t('crm.orderBalance.typeAdjust') }}
        </el-tag>
        <el-tag v-else type="info">
          {{ t('crm.orderBalance.typeOther') }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderBalance.sourceNo')">
        {{ detailData.sourceNo }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderBalance.sourceName')">
        {{ detailData.sourceName }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderBalance.updateEvent')" :span="2">
        {{ detailData.updateEvent }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderBalance.originalAmount')">
        {{ detailData.originalAmount?.toFixed(2) }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderBalance.changeAmount')">
        <span :class="(detailData.changeAmount ?? 0) >= 0 ? 'text-green-500' : 'text-red-500'">
          {{ (detailData.changeAmount ?? 0) >= 0 ? '+' : '' }}{{ detailData.changeAmount?.toFixed(2) }}
        </span>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderBalance.balanceAmount')">
        <span class="text-blue-500 font-bold">{{ detailData.balanceAmount?.toFixed(2) }}</span>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderBalance.flowTime')">
        {{ detailData.flowTime }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderBalance.remark')" :span="2">
        {{ detailData.remark }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderBalance.createTime')">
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
import * as BalanceApi from '@/api/crm/order/balance'

defineOptions({ name: 'CrmBalanceRecord' })

const { t } = useI18n()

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
