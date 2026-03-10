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
      <el-form-item :label="t('crm.orderOutbound.outboundNo')" prop="outboundNo">
        <el-input
          v-model="queryParams.outboundNo"
          :placeholder="t('crm.orderOutbound.outboundNoPlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('crm.orderOutbound.orderNo')" prop="orderNo">
        <el-input
          v-model="queryParams.orderNo"
          :placeholder="t('crm.orderOutbound.orderNoPlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('crm.orderOutbound.channelName')" prop="channelName">
        <el-input
          v-model="queryParams.channelName"
          :placeholder="t('crm.orderOutbound.channelNamePlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('crm.orderOutbound.outboundType')" prop="outboundType">
        <el-select
          v-model="queryParams.outboundType"
          :placeholder="t('crm.orderOutbound.outboundTypePlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option :label="t('crm.orderOutbound.typeOrder')" :value="1" />
          <el-option :label="t('crm.orderOutbound.typeTransfer')" :value="2" />
          <el-option :label="t('crm.orderOutbound.typeLoss')" :value="3" />
          <el-option :label="t('crm.orderOutbound.typeOther')" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('crm.orderOutbound.status')" prop="status">
        <el-select
          v-model="queryParams.status"
          :placeholder="t('crm.orderOutbound.statusPlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option :label="t('crm.orderOutbound.statusSaved')" :value="1" />
          <el-option :label="t('crm.orderOutbound.statusAudited')" :value="2" />
          <el-option :label="t('crm.orderOutbound.statusDone')" :value="3" />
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
        :label="t('crm.orderOutbound.outboundNo')"
        align="center"
        prop="outboundNo"
        width="160"
      />
      <el-table-column
        :label="t('crm.orderOutbound.orderNo')"
        align="center"
        prop="orderNo"
        width="160"
      />
      <el-table-column
        :label="t('crm.orderOutbound.channelName')"
        align="center"
        prop="channelName"
        width="120"
      />
      <el-table-column
        :label="t('crm.orderOutbound.outboundSource')"
        align="center"
        prop="outboundSource"
        width="120"
      />
      <el-table-column
        :label="t('crm.orderOutbound.outboundType')"
        align="center"
        prop="outboundType"
        width="100"
      >
        <template #default="scope">
          <el-tag v-if="scope.row.outboundType === 1" type="primary">
            {{ t('crm.orderOutbound.typeOrder') }}
          </el-tag>
          <el-tag v-else-if="scope.row.outboundType === 2" type="warning">
            {{ t('crm.orderOutbound.typeTransfer') }}
          </el-tag>
          <el-tag v-else-if="scope.row.outboundType === 3" type="danger">
            {{ t('crm.orderOutbound.typeLoss') }}
          </el-tag>
          <el-tag v-else type="info">
            {{ t('crm.orderOutbound.typeOther') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderOutbound.outboundDate')"
        align="center"
        prop="outboundDate"
        width="120"
      />
      <el-table-column
        :label="t('crm.orderOutbound.productName')"
        align="center"
        prop="productName"
        width="150"
      />
      <el-table-column
        :label="t('crm.orderOutbound.productNo')"
        align="center"
        prop="productNo"
        width="120"
      />
      <el-table-column
        :label="t('crm.orderOutbound.specModel')"
        align="center"
        prop="specModel"
        width="100"
      />
      <el-table-column
        :label="t('crm.orderOutbound.totalQuantity')"
        align="center"
        prop="totalQuantity"
        width="100"
      >
        <template #default="scope">
          <span class="text-red-500 font-bold">{{ scope.row.totalQuantity }}</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderOutbound.stockQuantity')"
        align="center"
        prop="stockQuantity"
        width="100"
      />
      <el-table-column
        :label="t('crm.orderOutbound.productUnit')"
        align="center"
        prop="productUnit"
        width="80"
      />
      <el-table-column
        :label="t('crm.orderOutbound.status')"
        align="center"
        prop="status"
        width="100"
      >
        <template #default="scope">
          <el-tag v-if="scope.row.status === 1">
            {{ t('crm.orderOutbound.statusSaved') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 2" type="warning">
            {{ t('crm.orderOutbound.statusAudited') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 3" type="success">
            {{ t('crm.orderOutbound.statusDone') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderOutbound.remark')"
        align="center"
        prop="remark"
        width="150"
      />
      <el-table-column
        :label="t('crm.orderOutbound.createTime')"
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
            v-hasPermi="['crm:purchase-outbound:query']"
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
    :title="t('crm.orderOutbound.detailTitle')"
    width="600px"
  >
    <el-descriptions :column="2" border v-if="detailData">
      <el-descriptions-item :label="t('crm.orderOutbound.outboundNo')">
        {{ detailData.outboundNo }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderOutbound.orderNo')">
        {{ detailData.orderNo }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderOutbound.channelName')">
        {{ detailData.channelName }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderOutbound.outboundSource')">
        {{ detailData.outboundSource }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderOutbound.outboundType')">
        <el-tag v-if="detailData.outboundType === 1" type="primary">
          {{ t('crm.orderOutbound.typeOrder') }}
        </el-tag>
        <el-tag v-else-if="detailData.outboundType === 2" type="warning">
          {{ t('crm.orderOutbound.typeTransfer') }}
        </el-tag>
        <el-tag v-else-if="detailData.outboundType === 3" type="danger">
          {{ t('crm.orderOutbound.typeLoss') }}
        </el-tag>
        <el-tag v-else type="info">
          {{ t('crm.orderOutbound.typeOther') }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderOutbound.outboundDate')">
        {{ detailData.outboundDate }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderOutbound.productName')">
        {{ detailData.productName }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderOutbound.productNo')">
        {{ detailData.productNo }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderOutbound.specModel')">
        {{ detailData.specModel }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderOutbound.totalQuantity')">
        <span class="text-red-500 font-bold">{{ detailData.totalQuantity }}</span>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderOutbound.productUnit')">
        {{ detailData.productUnit }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderOutbound.stockQuantity')">
        {{ detailData.stockQuantity }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderOutbound.status')">
        <el-tag v-if="detailData.status === 1">
          {{ t('crm.orderOutbound.statusSaved') }}
        </el-tag>
        <el-tag v-else-if="detailData.status === 2" type="warning">
          {{ t('crm.orderOutbound.statusAudited') }}
        </el-tag>
        <el-tag v-else-if="detailData.status === 3" type="success">
          {{ t('crm.orderOutbound.statusDone') }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderOutbound.createTime')">
        {{ detailData.createTime }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderOutbound.remark')" :span="2">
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
import * as OutboundApi from '@/api/crm/order/outbound'

defineOptions({ name: 'CrmPurchaseOutbound' })

const { t } = useI18n()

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
