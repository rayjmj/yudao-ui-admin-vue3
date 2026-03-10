<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="68px"
    >
      <el-form-item :label="t('crm.order.no')" prop="no">
        <el-input
          v-model="queryParams.no"
          class="!w-240px"
          clearable
          :placeholder="t('crm.order.noPlaceholder')"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item :label="t('crm.order.type')" prop="type">
        <el-select
          v-model="queryParams.type"
          class="!w-240px"
          clearable
          :placeholder="t('crm.order.typePlaceholder')"
        >
          <el-option :label="t('crm.order.typeNormal')" :value="1" />
          <el-option :label="t('crm.order.typeRgp')" :value="2" />
          <el-option :label="t('crm.order.typeZNight')" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('crm.order.customerName')" prop="customerName">
        <el-input
          v-model="queryParams.customerName"
          class="!w-240px"
          clearable
          :placeholder="t('crm.order.customerNamePlaceholder')"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item :label="t('crm.order.status')" prop="status">
        <el-select
          v-model="queryParams.status"
          class="!w-240px"
          clearable
          :placeholder="t('crm.order.statusPlaceholder')"
        >
          <el-option :label="t('crm.order.statusSaved')" :value="1" />
          <el-option :label="t('crm.order.statusSubmitted')" :value="2" />
          <el-option :label="t('crm.order.statusToSign')" :value="3" />
          <el-option :label="t('crm.order.statusSigned')" :value="4" />
          <el-option :label="t('crm.order.statusReturning')" :value="5" />
          <el-option :label="t('crm.order.statusReturned')" :value="6" />
          <el-option :label="t('crm.order.statusCanceled')" :value="7" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery">
          <Icon class="mr-5px" icon="ep:search" />
          {{ t('common.search') }}
        </el-button>
        <el-button @click="resetQuery">
          <Icon class="mr-5px" icon="ep:refresh" />
          {{ t('common.reset') }}
        </el-button>
        <el-button v-hasPermi="['crm:order:create']" type="primary" @click="openForm('create')">
          <Icon class="mr-5px" icon="ep:plus" />
          {{ t('action.add') }}
        </el-button>
        <el-button
          v-hasPermi="['crm:order:export']"
          :loading="exportLoading"
          plain
          type="success"
          @click="handleExport"
        >
          <Icon class="mr-5px" icon="ep:download" />
          {{ t('common.export') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :show-overflow-tooltip="true" :stripe="true">
      <el-table-column
        align="center"
        fixed="left"
        :label="t('crm.order.no')"
        prop="no"
        width="180"
      >
        <template #default="scope">
          <el-link :underline="false" type="primary" @click="openDetail(scope.row.id)">
            {{ scope.row.no }}
          </el-link>
        </template>
      </el-table-column>
      <el-table-column
        align="center"
        :label="t('crm.order.type')"
        prop="type"
        width="100"
      >
        <template #default="scope">
          <el-tag v-if="scope.row.type === 1">
            {{ t('crm.order.typeNormal') }}
          </el-tag>
          <el-tag v-else-if="scope.row.type === 2" type="warning">
            {{ t('crm.order.typeRgp') }}
          </el-tag>
          <el-tag v-else-if="scope.row.type === 3" type="success">
            {{ t('crm.order.typeZNight') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        align="center"
        :label="t('crm.order.customerName')"
        prop="customerName"
        width="150"
      >
        <template #default="scope">
          <el-link
            :underline="false"
            type="primary"
            @click="openCustomerDetail(scope.row.customerId)"
          >
            {{ scope.row.customerName }}
          </el-link>
        </template>
      </el-table-column>
      <el-table-column
        align="center"
        :label="t('crm.order.contactName')"
        prop="contactName"
        width="100"
      />
      <el-table-column
        align="center"
        :label="t('crm.order.contactMobile')"
        prop="contactMobile"
        width="120"
      />
      <el-table-column
        align="center"
        :label="t('crm.order.totalPrice')"
        prop="totalPrice"
        width="140"
        :formatter="erpPriceTableColumnFormatter"
      />
      <el-table-column
        align="center"
        :label="t('crm.order.paidAmount')"
        prop="paidAmount"
        width="140"
        :formatter="erpPriceTableColumnFormatter"
      />
      <el-table-column
        align="center"
        :label="t('crm.order.unpaidAmount')"
        prop="unpaidAmount"
        width="140"
        :formatter="erpPriceTableColumnFormatter"
      />
      <el-table-column
        align="center"
        :label="t('crm.order.orderDate')"
        prop="orderDate"
        width="120"
        :formatter="dateFormatter2"
      />
      <el-table-column
        align="center"
        :label="t('crm.order.deliveryDate')"
        prop="deliveryDate"
        width="120"
        :formatter="dateFormatter2"
      />
      <el-table-column
        align="center"
        :label="t('crm.order.ownerUserName')"
        prop="ownerUserName"
        width="100"
      />
      <el-table-column
        align="center"
        :label="t('crm.order.ownerUserDeptName')"
        prop="ownerUserDeptName"
        width="100"
      />
      <el-table-column
        align="center"
        :label="t('crm.order.logisticsNo')"
        prop="logisticsNo"
        width="150"
      />
      <el-table-column
        align="center"
        :label="t('crm.order.remark')"
        prop="remark"
        width="200"
      />
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        :label="t('crm.order.createTime')"
        prop="createTime"
        width="180px"
      />
      <el-table-column
        align="center"
        fixed="right"
        :label="t('crm.order.status')"
        prop="status"
        width="100"
      >
        <template #default="scope">
          <el-tag v-if="scope.row.status === 1">
            {{ t('crm.order.statusSaved') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 2" type="info">
            {{ t('crm.order.statusSubmitted') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 3" type="warning">
            {{ t('crm.order.statusToSign') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 4" type="success">
            {{ t('crm.order.statusSigned') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 5" type="danger">
            {{ t('crm.order.statusReturning') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 6" type="danger">
            {{ t('crm.order.statusReturned') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 7" type="info">
            {{ t('crm.order.statusCanceled') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column fixed="right" :label="t('common.operate')" width="200">
        <template #default="scope">
          <el-button
            v-if="scope.row.status === 1"
            v-hasPermi="['crm:order:update']"
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
          >
            {{ t('action.edit') }}
          </el-button>
          <el-button
            v-if="scope.row.status === 1"
            v-hasPermi="['crm:order:update']"
            link
            type="primary"
            @click="handleSubmit(scope.row)"
          >
            {{ t('crm.order.submit') }}
          </el-button>
          <el-button
            v-hasPermi="['crm:order:query']"
            link
            type="primary"
            @click="openDetail(scope.row.id)"
          >
            {{ t('common.detail') }}
          </el-button>
          <el-button
            v-if="scope.row.status === 1"
            v-hasPermi="['crm:order:delete']"
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
          >
            {{ t('action.delete') }}
          </el-button>
          <el-button
            v-if="scope.row.status !== 7 && scope.row.status !== 6"
            v-hasPermi="['crm:order:update']"
            link
            type="danger"
            @click="handleCancel(scope.row.id)"
          >
            {{ t('crm.order.cancel') }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      v-model:limit="queryParams.pageSize"
      v-model:page="queryParams.pageNo"
      :total="total"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <OrderForm ref="formRef" @success="getList" />
</template>
<script lang="ts" setup>
import { dateFormatter, dateFormatter2 } from '@/utils/formatTime'
import download from '@/utils/download'
import * as OrderApi from '@/api/crm/order'
import OrderForm from './OrderForm.vue'
import { erpPriceTableColumnFormatter } from '@/utils'

defineOptions({ name: 'CrmOrder' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  no: null,
  type: null,
  customerName: null,
  status: null
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await OrderApi.getOrderPage(queryParams)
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
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await OrderApi.deleteOrder(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 提交订单 **/
const handleSubmit = async (row: OrderApi.OrderVO) => {
  await message.confirm(t('crm.order.confirmSubmit', { no: row.no }))
  await OrderApi.submitOrder(row.id)
  message.success(t('crm.order.submitSuccess'))
  await getList()
}

/** 取消订单 **/
const handleCancel = async (id: number) => {
  await message.confirm(t('crm.order.confirmCancel'))
  await OrderApi.cancelOrder(id)
  message.success(t('crm.order.cancelSuccess'))
  await getList()
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await OrderApi.exportOrder(queryParams)
    download.excel(data, t('crm.order.exportFileName'))
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 打开订单详情 */
const { push } = useRouter()
const openDetail = (id: number) => {
  push({ name: 'CrmOrderDetail', params: { id } })
}

/** 打开客户详情 */
const openCustomerDetail = (id: number) => {
  push({ name: 'CrmCustomerDetail', params: { id } })
}

/** 初始化 **/
onMounted(async () => {
  await getList()
})
</script>
