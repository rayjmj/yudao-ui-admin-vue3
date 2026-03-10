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
      <el-form-item :label="t('crm.orderPrepayment.paymentNo')" prop="paymentNo">
        <el-input
          v-model="queryParams.paymentNo"
          :placeholder="t('crm.orderPrepayment.paymentNoPlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('crm.orderPrepayment.customerName')" prop="customerName">
        <el-input
          v-model="queryParams.customerName"
          :placeholder="t('crm.orderPrepayment.customerNamePlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('crm.orderPrepayment.paymentType')" prop="paymentType">
        <el-select
          v-model="queryParams.paymentType"
          :placeholder="t('crm.orderPrepayment.paymentTypePlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option :label="t('crm.orderPrepayment.typeAdvance')" :value="1" />
          <el-option :label="t('crm.orderPrepayment.typeLens')" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('crm.orderPrepayment.paymentMethod')" prop="paymentMethod">
        <el-select
          v-model="queryParams.paymentMethod"
          :placeholder="t('crm.orderPrepayment.paymentMethodPlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option :label="t('crm.orderPrepayment.methodBank')" :value="1" />
          <el-option :label="t('crm.orderPrepayment.methodAlipay')" :value="2" />
          <el-option :label="t('crm.orderPrepayment.methodWechat')" :value="3" />
          <el-option :label="t('crm.orderPrepayment.methodCash')" :value="4" />
          <el-option :label="t('crm.orderPrepayment.methodOther')" :value="5" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('crm.orderPrepayment.status')" prop="status">
        <el-select
          v-model="queryParams.status"
          :placeholder="t('crm.orderPrepayment.statusPlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option :label="t('crm.orderPrepayment.statusPending')" :value="1" />
          <el-option :label="t('crm.orderPrepayment.statusConfirmed')" :value="2" />
          <el-option :label="t('crm.orderPrepayment.statusUsed')" :value="3" />
          <el-option :label="t('crm.orderPrepayment.statusRefunded')" :value="4" />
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
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['crm:order-prepayment:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" />
          {{ t('action.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column
        :label="t('crm.orderPrepayment.paymentNo')"
        align="center"
        prop="paymentNo"
        width="160"
      />
      <el-table-column
        :label="t('crm.orderPrepayment.customerName')"
        align="center"
        prop="customerName"
        width="150"
      />
      <el-table-column
        :label="t('crm.orderPrepayment.paymentType')"
        align="center"
        prop="paymentType"
        width="100"
      >
        <template #default="scope">
          <el-tag v-if="scope.row.paymentType === 1" type="primary">
            {{ t('crm.orderPrepayment.typeAdvance') }}
          </el-tag>
          <el-tag v-else-if="scope.row.paymentType === 2" type="success">
            {{ t('crm.orderPrepayment.typeLens') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderPrepayment.paymentAmount')"
        align="center"
        prop="paymentAmount"
        width="120"
      >
        <template #default="scope">
          <span class="text-green-500">{{ scope.row.paymentAmount?.toFixed(2) }}</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderPrepayment.usedAmount')"
        align="center"
        prop="usedAmount"
        width="120"
      >
        <template #default="scope">
          <span class="text-orange-500">{{ scope.row.usedAmount?.toFixed(2) }}</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderPrepayment.balanceAmount')"
        align="center"
        prop="balanceAmount"
        width="120"
      >
        <template #default="scope">
          <span class="text-blue-500">{{ scope.row.balanceAmount?.toFixed(2) }}</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderPrepayment.paymentMethod')"
        align="center"
        prop="paymentMethod"
        width="100"
      >
        <template #default="scope">
          <span v-if="scope.row.paymentMethod === 1">
            {{ t('crm.orderPrepayment.methodBank') }}
          </span>
          <span v-else-if="scope.row.paymentMethod === 2">
            {{ t('crm.orderPrepayment.methodAlipay') }}
          </span>
          <span v-else-if="scope.row.paymentMethod === 3">
            {{ t('crm.orderPrepayment.methodWechat') }}
          </span>
          <span v-else-if="scope.row.paymentMethod === 4">
            {{ t('crm.orderPrepayment.methodCash') }}
          </span>
          <span v-else>
            {{ t('crm.orderPrepayment.methodOther') }}
          </span>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderPrepayment.paymentDate')"
        align="center"
        prop="paymentDate"
        width="120"
      />
      <el-table-column
        :label="t('crm.orderPrepayment.status')"
        align="center"
        prop="status"
        width="100"
      >
        <template #default="scope">
          <el-tag v-if="scope.row.status === 1">
            {{ t('crm.orderPrepayment.statusPending') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 2" type="success">
            {{ t('crm.orderPrepayment.statusConfirmed') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 3" type="warning">
            {{ t('crm.orderPrepayment.statusUsed') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 4" type="info">
            {{ t('crm.orderPrepayment.statusRefunded') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderPrepayment.confirmUserName')"
        align="center"
        prop="confirmUserName"
        width="100"
      />
      <el-table-column
        :label="t('crm.orderPrepayment.confirmTime')"
        align="center"
        prop="confirmTime"
        width="170"
      />
      <el-table-column
        :label="t('crm.orderPrepayment.remark')"
        align="center"
        prop="remark"
        width="150"
      />
      <el-table-column
        :label="t('crm.orderPrepayment.createTime')"
        align="center"
        prop="createTime"
        width="170"
      />
      <el-table-column :label="t('common.operate')" align="center" fixed="right" width="180">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['crm:order-prepayment:update']"
            v-if="scope.row.status === 1"
          >
            {{ t('action.edit') }}
          </el-button>
          <el-button
            link
            type="success"
            @click="handleConfirm(scope.row.id)"
            v-hasPermi="['crm:order-prepayment:update']"
            v-if="scope.row.status === 1"
          >
            {{ t('crm.orderPrepayment.confirm') }}
          </el-button>
          <el-button
            link
            type="primary"
            @click="openDetail(scope.row.id)"
            v-hasPermi="['crm:order-prepayment:query']"
          >
            {{ t('common.detail') }}
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['crm:order-prepayment:delete']"
            v-if="scope.row.status === 1"
          >
            {{ t('action.delete') }}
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

  <!-- 表单弹窗：添加/修改 -->
  <PrepaymentForm ref="formRef" @success="getList" />

  <!-- 详情弹窗 -->
  <el-dialog
    v-model="detailVisible"
    :title="t('crm.orderPrepayment.detailTitle')"
    width="700px"
  >
    <el-descriptions :column="2" border v-if="detailData">
      <el-descriptions-item :label="t('crm.orderPrepayment.paymentNo')">
        {{ detailData.paymentNo }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderPrepayment.customerName')">
        {{ detailData.customerName }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderPrepayment.paymentType')">
        <el-tag v-if="detailData.paymentType === 1" type="primary">
          {{ t('crm.orderPrepayment.typeAdvance') }}
        </el-tag>
        <el-tag v-else-if="detailData.paymentType === 2" type="success">
          {{ t('crm.orderPrepayment.typeLens') }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderPrepayment.paymentMethod')">
        <span v-if="detailData.paymentMethod === 1">
          {{ t('crm.orderPrepayment.methodBank') }}
        </span>
        <span v-else-if="detailData.paymentMethod === 2">
          {{ t('crm.orderPrepayment.methodAlipay') }}
        </span>
        <span v-else-if="detailData.paymentMethod === 3">
          {{ t('crm.orderPrepayment.methodWechat') }}
        </span>
        <span v-else-if="detailData.paymentMethod === 4">
          {{ t('crm.orderPrepayment.methodCash') }}
        </span>
        <span v-else>
          {{ t('crm.orderPrepayment.methodOther') }}
        </span>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderPrepayment.paymentAmount')">
        <span class="text-green-500">{{ detailData.paymentAmount?.toFixed(2) }}</span>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderPrepayment.paymentDate')">
        {{ detailData.paymentDate }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderPrepayment.advanceAmount')">
        {{ detailData.advanceAmount?.toFixed(2) }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderPrepayment.remainingAmount')">
        {{ detailData.remainingAmount?.toFixed(2) }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderPrepayment.usedAmount')">
        <span class="text-orange-500">{{ detailData.usedAmount?.toFixed(2) }}</span>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderPrepayment.balanceAmount')">
        <span class="text-blue-500">{{ detailData.balanceAmount?.toFixed(2) }}</span>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderPrepayment.status')">
        <el-tag v-if="detailData.status === 1">
          {{ t('crm.orderPrepayment.statusPending') }}
        </el-tag>
        <el-tag v-else-if="detailData.status === 2" type="success">
          {{ t('crm.orderPrepayment.statusConfirmed') }}
        </el-tag>
        <el-tag v-else-if="detailData.status === 3" type="warning">
          {{ t('crm.orderPrepayment.statusUsed') }}
        </el-tag>
        <el-tag v-else-if="detailData.status === 4" type="info">
          {{ t('crm.orderPrepayment.statusRefunded') }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderPrepayment.confirmUserName')">
        {{ detailData.confirmUserName }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderPrepayment.confirmTime')">
        {{ detailData.confirmTime }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderPrepayment.createTime')">
        {{ detailData.createTime }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderPrepayment.remark')" :span="2">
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
import { ElMessage, ElMessageBox } from 'element-plus'
import * as PrepaymentApi from '@/api/crm/order/prepayment'
import PrepaymentForm from './PrepaymentForm.vue'

defineOptions({ name: 'CrmOrderPrepayment' })

const { t } = useI18n()

const loading = ref(false)
const list = ref([])
const total = ref(0)
const queryFormRef = ref()
const formRef = ref()

// 查询参数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  paymentNo: undefined,
  customerName: undefined,
  paymentType: undefined,
  paymentMethod: undefined,
  status: undefined
})

// 详情弹窗
const detailVisible = ref(false)
const detailData = ref<PrepaymentApi.OrderPrepaymentVO | null>(null)

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await PrepaymentApi.getOrderPrepaymentPage(queryParams)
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

/** 添加/修改操作 */
const openForm = (type: string, id?: number) => {
  formRef.value?.open(type, id)
}

/** 确认预付款 */
const handleConfirm = async (id: number) => {
  try {
    await ElMessageBox.confirm(t('crm.orderPrepayment.confirmMessage'), t('common.reminder'), {
      type: 'warning'
    })
    await PrepaymentApi.confirmPrepayment(id)
    ElMessage.success(t('crm.orderPrepayment.confirmSuccess'))
    getList()
  } catch {}
}

/** 查看详情 */
const openDetail = async (id: number) => {
  const data = await PrepaymentApi.getOrderPrepayment(id)
  detailData.value = data
  detailVisible.value = true
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    await ElMessageBox.confirm(t('crm.orderPrepayment.deleteMessage'), t('common.reminder'), {
      type: 'warning'
    })
    await PrepaymentApi.deleteOrderPrepayment(id)
    ElMessage.success(t('common.delSuccess'))
    getList()
  } catch {}
}

/** 初始化 */
onMounted(() => {
  getList()
})
</script>
