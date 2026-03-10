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
      <el-form-item :label="t('crm.orderReturn.returnNo')" prop="returnNo">
        <el-input
          v-model="queryParams.returnNo"
          :placeholder="t('crm.orderReturn.returnNoPlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('crm.orderReturn.orderNo')" prop="orderNo">
        <el-input
          v-model="queryParams.orderNo"
          :placeholder="t('crm.orderReturn.orderNoPlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('crm.orderReturn.customerName')" prop="customerName">
        <el-input
          v-model="queryParams.customerName"
          :placeholder="t('crm.orderReturn.customerNamePlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('crm.orderReturn.returnType')" prop="returnType">
        <el-select
          v-model="queryParams.returnType"
          :placeholder="t('crm.orderReturn.returnTypePlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option :label="t('crm.orderReturn.typeQuality')" :value="1" />
          <el-option :label="t('crm.orderReturn.typeOrderError')" :value="2" />
          <el-option :label="t('crm.orderReturn.typeCustomer')" :value="3" />
          <el-option :label="t('crm.orderReturn.typeOther')" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('crm.orderReturn.status')" prop="status">
        <el-select
          v-model="queryParams.status"
          :placeholder="t('crm.orderReturn.statusPlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option :label="t('crm.orderReturn.statusPending')" :value="1" />
          <el-option :label="t('crm.orderReturn.statusSubmitted')" :value="2" />
          <el-option :label="t('crm.orderReturn.statusAuditing')" :value="3" />
          <el-option :label="t('crm.orderReturn.statusAudited')" :value="4" />
          <el-option :label="t('crm.orderReturn.statusFinished')" :value="5" />
          <el-option :label="t('crm.orderReturn.statusRejected')" :value="6" />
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
          v-hasPermi="['crm:order-return:create']"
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
        :label="t('crm.orderReturn.returnNo')"
        align="center"
        prop="returnNo"
        width="160"
      />
      <el-table-column
        :label="t('crm.orderReturn.orderNo')"
        align="center"
        prop="orderNo"
        width="160"
      />
      <el-table-column
        :label="t('crm.orderReturn.customerName')"
        align="center"
        prop="customerName"
        width="150"
      />
      <el-table-column
        :label="t('crm.orderReturn.returnType')"
        align="center"
        prop="returnType"
        width="100"
      >
        <template #default="scope">
          <el-tag v-if="scope.row.returnType === 1" type="danger">
            {{ t('crm.orderReturn.typeQuality') }}
          </el-tag>
          <el-tag v-else-if="scope.row.returnType === 2" type="warning">
            {{ t('crm.orderReturn.typeOrderError') }}
          </el-tag>
          <el-tag v-else-if="scope.row.returnType === 3" type="info">
            {{ t('crm.orderReturn.typeCustomer') }}
          </el-tag>
          <el-tag v-else type="info">
            {{ t('crm.orderReturn.typeOther') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderReturn.returnAmount')"
        align="center"
        prop="returnAmount"
        width="120"
      >
        <template #default="scope">
          <span class="text-red-500">{{ scope.row.returnAmount?.toFixed(2) }}</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderReturn.returnDate')"
        align="center"
        prop="returnDate"
        width="120"
      />
      <el-table-column
        :label="t('crm.orderReturn.returnChannel')"
        align="center"
        prop="returnChannel"
        width="120"
      />
      <el-table-column
        :label="t('crm.orderReturn.returnReason')"
        align="center"
        prop="returnReason"
        width="150"
      />
      <el-table-column
        :label="t('crm.orderReturn.applyUserName')"
        align="center"
        prop="applyUserName"
        width="100"
      />
      <el-table-column
        :label="t('crm.orderReturn.applyTime')"
        align="center"
        prop="applyTime"
        width="170"
      />
      <el-table-column
        :label="t('crm.orderReturn.status')"
        align="center"
        prop="status"
        width="100"
      >
        <template #default="scope">
          <el-tag v-if="scope.row.status === 1">
            {{ t('crm.orderReturn.statusPending') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 2" type="warning">
            {{ t('crm.orderReturn.statusSubmitted') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 3" type="warning">
            {{ t('crm.orderReturn.statusAuditing') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 4" type="success">
            {{ t('crm.orderReturn.statusAudited') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 5" type="success">
            {{ t('crm.orderReturn.statusFinished') }}
          </el-tag>
          <el-tag v-else-if="scope.row.status === 6" type="danger">
            {{ t('crm.orderReturn.statusRejected') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('crm.orderReturn.auditUserName')"
        align="center"
        prop="auditUserName"
        width="100"
      />
      <el-table-column
        :label="t('crm.orderReturn.auditTime')"
        align="center"
        prop="auditTime"
        width="170"
      />
      <el-table-column
        :label="t('crm.orderReturn.createTime')"
        align="center"
        prop="createTime"
        width="170"
      />
      <el-table-column :label="t('common.operate')" align="center" fixed="right" width="200">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['crm:order-return:update']"
            v-if="scope.row.status === 1"
          >
            {{ t('action.edit') }}
          </el-button>
          <el-button
            link
            type="primary"
            @click="handleSubmit(scope.row.id)"
            v-hasPermi="['crm:order-return:update']"
            v-if="scope.row.status === 1"
          >
            {{ t('crm.orderReturn.submit') }}
          </el-button>
          <el-button
            link
            type="success"
            @click="openAuditDialog(scope.row.id)"
            v-hasPermi="['crm:order-return:audit']"
            v-if="scope.row.status === 2"
          >
            {{ t('crm.orderReturn.audit') }}
          </el-button>
          <el-button
            link
            type="primary"
            @click="openDetail(scope.row.id)"
            v-hasPermi="['crm:order-return:query']"
          >
            {{ t('common.detail') }}
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['crm:order-return:delete']"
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
  <OrderReturnForm ref="formRef" @success="getList" />

  <!-- 详情弹窗 -->
  <el-dialog
    v-model="detailVisible"
    :title="t('crm.orderReturn.detailTitle')"
    width="800px"
  >
    <el-descriptions :column="2" border v-if="detailData">
      <el-descriptions-item :label="t('crm.orderReturn.returnNo')">
        {{ detailData.returnNo }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderReturn.orderNo')">
        {{ detailData.orderNo }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderReturn.customerName')">
        {{ detailData.customerName }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderReturn.returnType')">
        <el-tag v-if="detailData.returnType === 1" type="danger">
          {{ t('crm.orderReturn.typeQuality') }}
        </el-tag>
        <el-tag v-else-if="detailData.returnType === 2" type="warning">
          {{ t('crm.orderReturn.typeOrderError') }}
        </el-tag>
        <el-tag v-else-if="detailData.returnType === 3" type="info">
          {{ t('crm.orderReturn.typeCustomer') }}
        </el-tag>
        <el-tag v-else type="info">
          {{ t('crm.orderReturn.typeOther') }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderReturn.returnAmount')">
        <span class="text-red-500">{{ detailData.returnAmount?.toFixed(2) }}</span>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderReturn.returnDate')">
        {{ detailData.returnDate }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderReturn.returnChannel')">
        {{ detailData.returnChannel }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderReturn.returnCategory')">
        {{ detailData.returnCategory }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderReturn.status')">
        <el-tag v-if="detailData.status === 1">
          {{ t('crm.orderReturn.statusPending') }}
        </el-tag>
        <el-tag v-else-if="detailData.status === 2" type="warning">
          {{ t('crm.orderReturn.statusSubmitted') }}
        </el-tag>
        <el-tag v-else-if="detailData.status === 3" type="warning">
          {{ t('crm.orderReturn.statusAuditing') }}
        </el-tag>
        <el-tag v-else-if="detailData.status === 4" type="success">
          {{ t('crm.orderReturn.statusAudited') }}
        </el-tag>
        <el-tag v-else-if="detailData.status === 5" type="success">
          {{ t('crm.orderReturn.statusFinished') }}
        </el-tag>
        <el-tag v-else-if="detailData.status === 6" type="danger">
          {{ t('crm.orderReturn.statusRejected') }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderReturn.returnReason')" :span="2">
        {{ detailData.returnReason }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderReturn.applyUserName')">
        {{ detailData.applyUserName }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderReturn.applyTime')">
        {{ detailData.applyTime }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderReturn.auditUserName')">
        {{ detailData.auditUserName }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderReturn.auditTime')">
        {{ detailData.auditTime }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderReturn.auditRemark')" :span="2">
        {{ detailData.auditRemark }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('crm.orderReturn.remark')" :span="2">
        {{ detailData.remark }}
      </el-descriptions-item>
    </el-descriptions>
    <!-- 退货产品列表 -->
    <div class="mt-4" v-if="detailData?.products?.length">
      <h4 class="mb-2">
        {{ t('crm.orderReturn.productDetailTitle') }}
      </h4>
      <el-table :data="detailData.products" border>
        <el-table-column :label="t('crm.orderReturn.productName')" prop="productName" />
        <el-table-column :label="t('crm.orderReturn.productNo')" prop="productNo" />
        <el-table-column :label="t('crm.orderReturn.specModel')" prop="specModel" />
        <el-table-column
          :label="t('crm.orderReturn.productReturnCount')"
          prop="returnCount"
          align="center"
        />
        <el-table-column
          :label="t('crm.orderReturn.productReturnPrice')"
          prop="returnPrice"
          align="center"
        >
          <template #default="scope">{{ scope.row.returnPrice?.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column
          :label="t('crm.orderReturn.productReturnTotalPrice')"
          prop="returnTotalPrice"
          align="center"
        >
          <template #default="scope">
            <span class="text-red-500">{{ scope.row.returnTotalPrice?.toFixed(2) }}</span>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <template #footer>
      <el-button @click="detailVisible = false">
        {{ t('common.close') }}
      </el-button>
    </template>
  </el-dialog>

  <!-- 审核弹窗 -->
  <el-dialog
    v-model="auditVisible"
    :title="t('crm.orderReturn.auditDialogTitle')"
    width="500px"
  >
    <el-form :model="auditForm" label-width="80px">
      <el-form-item :label="t('crm.orderReturn.auditResult')" required>
        <el-radio-group v-model="auditForm.status">
          <el-radio :value="4">
            {{ t('crm.orderReturn.auditPass') }}
          </el-radio>
          <el-radio :value="6">
            {{ t('crm.orderReturn.auditReject') }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="t('crm.orderReturn.auditRemark')">
        <el-input
          v-model="auditForm.remark"
          type="textarea"
          :rows="3"
          :placeholder="t('crm.orderReturn.auditRemarkPlaceholder')"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="auditVisible = false">
        {{ t('common.cancel') }}
      </el-button>
      <el-button type="primary" @click="handleAudit">
        {{ t('common.ok') }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useI18n } from 'vue-i18n'
import * as OrderReturnApi from '@/api/crm/order/return'
import OrderReturnForm from './OrderReturnForm.vue'

defineOptions({ name: 'CrmOrderReturn' })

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
  returnNo: undefined,
  orderNo: undefined,
  customerName: undefined,
  returnType: undefined,
  status: undefined
})

// 详情弹窗
const detailVisible = ref(false)
const detailData = ref<OrderReturnApi.OrderReturnVO | null>(null)

// 审核弹窗
const auditVisible = ref(false)
const auditForm = reactive({
  id: undefined as number | undefined,
  status: 4,
  remark: ''
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await OrderReturnApi.getOrderReturnPage(queryParams)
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

/** 提交退货申请 */
const handleSubmit = async (id: number) => {
  try {
    await ElMessageBox.confirm(
      t('crm.orderReturn.submitConfirm'),
      t('common.reminder'),
      {
        type: 'warning',
        confirmButtonText: t('common.ok'),
        cancelButtonText: t('common.cancel')
      }
    )
    await OrderReturnApi.submitOrderReturn(id)
    ElMessage.success(t('crm.orderReturn.submitSuccess'))
    getList()
  } catch {}
}

/** 打开审核弹窗 */
const openAuditDialog = (id: number) => {
  auditForm.id = id
  auditForm.status = 4
  auditForm.remark = ''
  auditVisible.value = true
}

/** 审核操作 */
const handleAudit = async () => {
  try {
    await OrderReturnApi.auditOrderReturn(auditForm.id!, auditForm.status, auditForm.remark)
    ElMessage.success(t('crm.orderReturn.auditSuccess'))
    auditVisible.value = false
    getList()
  } catch {}
}

/** 查看详情 */
const openDetail = async (id: number) => {
  const data = await OrderReturnApi.getOrderReturn(id)
  detailData.value = data
  detailVisible.value = true
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    await ElMessageBox.confirm(
      t('crm.orderReturn.deleteConfirm'),
      t('common.reminder'),
      {
        type: 'warning',
        confirmButtonText: t('common.ok'),
        cancelButtonText: t('common.cancel')
      }
    )
    await OrderReturnApi.deleteOrderReturn(id)
    ElMessage.success(t('common.delSuccess'))
    getList()
  } catch {}
}

/** 初始化 */
onMounted(() => {
  getList()
})
</script>
