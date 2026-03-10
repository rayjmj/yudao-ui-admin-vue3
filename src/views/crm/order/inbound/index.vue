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
      <el-form-item :label="t('crm.orderInbound.inboundNo')" prop="inboundNo">
        <el-input
          v-model="queryParams.inboundNo"
          :placeholder="t('crm.orderInbound.inboundNoPlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('crm.orderInbound.channelName')" prop="channelName">
        <el-input
          v-model="queryParams.channelName"
          :placeholder="t('crm.orderInbound.channelNamePlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('crm.orderInbound.inboundType')" prop="inboundType">
        <el-select
          v-model="queryParams.inboundType"
          :placeholder="t('crm.orderInbound.inboundTypePlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option :label="t('crm.orderInbound.typePurchase')" :value="1" />
          <el-option :label="t('crm.orderInbound.typeReturn')" :value="2" />
          <el-option :label="t('crm.orderInbound.typeTransfer')" :value="3" />
          <el-option :label="t('crm.orderInbound.typeProfit')" :value="4" />
          <el-option :label="t('crm.orderInbound.typeOther')" :value="5" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('crm.orderInbound.status')" prop="status">
        <el-select
          v-model="queryParams.status"
          :placeholder="t('crm.orderInbound.statusPlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option :label="t('crm.orderInbound.statusSaved')" :value="1" />
          <el-option :label="t('crm.orderInbound.statusAudited')" :value="2" />
          <el-option :label="t('crm.orderInbound.statusDone')" :value="3" />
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
        :label="t('crm.orderInbound.inboundNo')"
        align="center"
        prop="inboundNo"
        width="160"
      />
      <el-table-column
        :label="t('crm.orderInbound.externalChannel')"
        align="center"
        prop="externalChannel"
        width="120"
      />
      <el-table-column
        :label="t('crm.orderInbound.channelName')"
        align="center"
        prop="channelName"
        width="120"
      />
      <el-table-column
        :label="t('crm.orderInbound.inboundType')"
        align="center"
        prop="inboundType"
        width="100"
      >
        <template #default="scope">
          <el-tag v-if="scope.row.inboundType === 1" type="primary">
            {{ t('crm.orderInbound.typePurchase') }}
          </el-tag>
          <el-tag v-else-if="scope.row.inboundType === 2" type="warning">
            {{ t('crm.orderInbound.typeReturn') }}
          </el-tag>
          <el-tag v-else-if="scope.row.inboundType === 3" type="success">
            {{ t('crm.orderInbound.typeTransfer') }}
          </el-tag>
          <el-tag v-else-if="scope.row.inboundType === 4" type="info">
            {{ t('crm.orderInbound.typeProfit') }}
          </el-tag>
          <el-tag v-else type="info">
            {{ t('crm.orderInbound.typeOther') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderInbound.inboundDate')"
        align="center"
        prop="inboundDate"
        width="120"
      />
      <el-table-column
        :label="t('crm.orderInbound.productName')"
        align="center"
        prop="productName"
        width="150"
      />
      <el-table-column
        :label="t('crm.orderInbound.productNo')"
        align="center"
        prop="productNo"
        width="120"
      />
      <el-table-column
        :label="t('crm.orderInbound.specModel')"
        align="center"
        prop="specModel"
        width="100"
      />
      <el-table-column
        :label="t('crm.orderInbound.totalQuantity')"
        align="center"
        prop="totalQuantity"
        width="100"
      >
        <template #default="scope">
          <span class="text-green-500 font-bold">{{ scope.row.totalQuantity }}</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderInbound.productUnit')"
        align="center"
        prop="productUnit"
        width="80"
      />
      <el-table-column
        :label="t('crm.orderInbound.status')"
        align="center"
        prop="status"
        width="100"
      >
        <template #default="scope">
          <el-tag v-if="scope.row.status === 1">
            {{ t('crm.orderInbound.statusSaved') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 2" type="warning">
            {{ t('crm.orderInbound.statusAudited') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 3" type="success">
            {{ t('crm.orderInbound.statusDone') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderInbound.remark')"
        align="center"
        prop="remark"
        width="150"
      />
      <el-table-column
        :label="t('crm.orderInbound.createTime')"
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
            v-hasPermi="['crm:channel-inbound:query']"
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
    :title="t('crm.orderInbound.detailTitle')"
    width="600px"
  >
    <el-descriptions :column="2" border v-if="detailData">
      <el-descriptions-item :label="t('crm.orderInbound.inboundNo')">
        {{ detailData.inboundNo }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderInbound.externalChannel')">
        {{ detailData.externalChannel }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderInbound.channelName')">
        {{ detailData.channelName }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderInbound.inboundType')">
        <el-tag v-if="detailData.inboundType === 1" type="primary">
          {{ t('crm.orderInbound.typePurchase') }}
        </el-tag>
        <el-tag v-else-if="detailData.inboundType === 2" type="warning">
          {{ t('crm.orderInbound.typeReturn') }}
        </el-tag>
        <el-tag v-else-if="detailData.inboundType === 3" type="success">
          {{ t('crm.orderInbound.typeTransfer') }}
        </el-tag>
        <el-tag v-else-if="detailData.inboundType === 4" type="info">
          {{ t('crm.orderInbound.typeProfit') }}
        </el-tag>
        <el-tag v-else type="info">
          {{ t('crm.orderInbound.typeOther') }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderInbound.inboundDirection')">
        {{ detailData.inboundDirection }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderInbound.inboundDate')">
        {{ detailData.inboundDate }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderInbound.productName')">
        {{ detailData.productName }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderInbound.productNo')">
        {{ detailData.productNo }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderInbound.specModel')">
        {{ detailData.specModel }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderInbound.totalQuantity')">
        <span class="text-green-500 font-bold">{{ detailData.totalQuantity }}</span>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderInbound.productUnit')">
        {{ detailData.productUnit }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderInbound.outboundNo')">
        {{ detailData.outboundNo }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderInbound.status')">
        <el-tag v-if="detailData.status === 1">
          {{ t('crm.orderInbound.statusSaved') }}
        </el-tag>
        <el-tag v-else-if="detailData.status === 2" type="warning">
          {{ t('crm.orderInbound.statusAudited') }}
        </el-tag>
        <el-tag v-else-if="detailData.status === 3" type="success">
          {{ t('crm.orderInbound.statusDone') }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderInbound.createTime')">
        {{ detailData.createTime }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderInbound.remark')" :span="2">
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
import * as InboundApi from '@/api/crm/order/inbound'

defineOptions({ name: 'CrmChannelInbound' })

const { t } = useI18n()

const loading = ref(false)
const list = ref([])
const total = ref(0)
const queryFormRef = ref()

// 查询参数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  inboundNo: undefined,
  channelName: undefined,
  inboundType: undefined,
  status: undefined
})

// 详情弹窗
const detailVisible = ref(false)
const detailData = ref<InboundApi.ChannelInboundVO | null>(null)

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await InboundApi.getChannelInboundPage(queryParams)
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
const openDetail = (row: InboundApi.ChannelInboundVO) => {
  detailData.value = row
  detailVisible.value = true
}

/** 初始化 */
onMounted(() => {
  getList()
})
</script>
