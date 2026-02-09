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
      <el-form-item label="退货单号" prop="returnNo">
        <el-input
          v-model="queryParams.returnNo"
          placeholder="请输入退货单号"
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
      <el-form-item label="客户名称" prop="customerName">
        <el-input
          v-model="queryParams.customerName"
          placeholder="请输入客户名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="退货类型" prop="returnType">
        <el-select
          v-model="queryParams.returnType"
          placeholder="请选择退货类型"
          clearable
          class="!w-240px"
        >
          <el-option label="质量问题" :value="1" />
          <el-option label="订单错误" :value="2" />
          <el-option label="客户原因" :value="3" />
          <el-option label="其他" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item label="单据状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择单据状态"
          clearable
          class="!w-240px"
        >
          <el-option label="待提交" :value="1" />
          <el-option label="已提交" :value="2" />
          <el-option label="审核中" :value="3" />
          <el-option label="已审核" :value="4" />
          <el-option label="已完成" :value="5" />
          <el-option label="已拒绝" :value="6" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['crm:order-return:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="退货单号" align="center" prop="returnNo" width="160" />
      <el-table-column label="订单编号" align="center" prop="orderNo" width="160" />
      <el-table-column label="客户名称" align="center" prop="customerName" width="150" />
      <el-table-column label="退货类型" align="center" prop="returnType" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.returnType === 1" type="danger">质量问题</el-tag>
          <el-tag v-else-if="scope.row.returnType === 2" type="warning">订单错误</el-tag>
          <el-tag v-else-if="scope.row.returnType === 3" type="info">客户原因</el-tag>
          <el-tag v-else type="info">其他</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="退货金额" align="center" prop="returnAmount" width="120">
        <template #default="scope">
          <span class="text-red-500">{{ scope.row.returnAmount?.toFixed(2) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="退货日期" align="center" prop="returnDate" width="120" />
      <el-table-column label="退货渠道" align="center" prop="returnChannel" width="120" />
      <el-table-column label="退货原因" align="center" prop="returnReason" width="150" />
      <el-table-column label="申请人" align="center" prop="applyUserName" width="100" />
      <el-table-column label="申请时间" align="center" prop="applyTime" width="170" />
      <el-table-column label="状态" align="center" prop="status" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 1">待提交</el-tag>
          <el-tag v-else-if="scope.row.status === 2" type="warning">已提交</el-tag>
          <el-tag v-else-if="scope.row.status === 3" type="warning">审核中</el-tag>
          <el-tag v-else-if="scope.row.status === 4" type="success">已审核</el-tag>
          <el-tag v-else-if="scope.row.status === 5" type="success">已完成</el-tag>
          <el-tag v-else-if="scope.row.status === 6" type="danger">已拒绝</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="审核人" align="center" prop="auditUserName" width="100" />
      <el-table-column label="审核时间" align="center" prop="auditTime" width="170" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="170" />
      <el-table-column label="操作" align="center" fixed="right" width="200">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['crm:order-return:update']"
            v-if="scope.row.status === 1"
          >
            编辑
          </el-button>
          <el-button
            link
            type="primary"
            @click="handleSubmit(scope.row.id)"
            v-hasPermi="['crm:order-return:update']"
            v-if="scope.row.status === 1"
          >
            提交
          </el-button>
          <el-button
            link
            type="success"
            @click="openAuditDialog(scope.row.id)"
            v-hasPermi="['crm:order-return:audit']"
            v-if="scope.row.status === 2"
          >
            审核
          </el-button>
          <el-button
            link
            type="primary"
            @click="openDetail(scope.row.id)"
            v-hasPermi="['crm:order-return:query']"
          >
            详情
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['crm:order-return:delete']"
            v-if="scope.row.status === 1"
          >
            删除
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
  <el-dialog v-model="detailVisible" title="退货单详情" width="800px">
    <el-descriptions :column="2" border v-if="detailData">
      <el-descriptions-item label="退货单号">{{ detailData.returnNo }}</el-descriptions-item>
      <el-descriptions-item label="订单编号">{{ detailData.orderNo }}</el-descriptions-item>
      <el-descriptions-item label="客户名称">{{ detailData.customerName }}</el-descriptions-item>
      <el-descriptions-item label="退货类型">
        <el-tag v-if="detailData.returnType === 1" type="danger">质量问题</el-tag>
        <el-tag v-else-if="detailData.returnType === 2" type="warning">订单错误</el-tag>
        <el-tag v-else-if="detailData.returnType === 3" type="info">客户原因</el-tag>
        <el-tag v-else type="info">其他</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="退货金额">
        <span class="text-red-500">{{ detailData.returnAmount?.toFixed(2) }}</span>
      </el-descriptions-item>
      <el-descriptions-item label="退货日期">{{ detailData.returnDate }}</el-descriptions-item>
      <el-descriptions-item label="退货渠道">{{ detailData.returnChannel }}</el-descriptions-item>
      <el-descriptions-item label="单据分类">{{ detailData.returnCategory }}</el-descriptions-item>
      <el-descriptions-item label="状态">
        <el-tag v-if="detailData.status === 1">待提交</el-tag>
        <el-tag v-else-if="detailData.status === 2" type="warning">已提交</el-tag>
        <el-tag v-else-if="detailData.status === 3" type="warning">审核中</el-tag>
        <el-tag v-else-if="detailData.status === 4" type="success">已审核</el-tag>
        <el-tag v-else-if="detailData.status === 5" type="success">已完成</el-tag>
        <el-tag v-else-if="detailData.status === 6" type="danger">已拒绝</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="退货原因" :span="2">{{ detailData.returnReason }}</el-descriptions-item>
      <el-descriptions-item label="申请人">{{ detailData.applyUserName }}</el-descriptions-item>
      <el-descriptions-item label="申请时间">{{ detailData.applyTime }}</el-descriptions-item>
      <el-descriptions-item label="审核人">{{ detailData.auditUserName }}</el-descriptions-item>
      <el-descriptions-item label="审核时间">{{ detailData.auditTime }}</el-descriptions-item>
      <el-descriptions-item label="审核备注" :span="2">{{ detailData.auditRemark }}</el-descriptions-item>
      <el-descriptions-item label="备注" :span="2">{{ detailData.remark }}</el-descriptions-item>
    </el-descriptions>
    <!-- 退货产品列表 -->
    <div class="mt-4" v-if="detailData?.products?.length">
      <h4 class="mb-2">退货产品明细</h4>
      <el-table :data="detailData.products" border>
        <el-table-column label="产品名称" prop="productName" />
        <el-table-column label="产品编号" prop="productNo" />
        <el-table-column label="规格型号" prop="specModel" />
        <el-table-column label="退货数量" prop="returnCount" align="center" />
        <el-table-column label="退货单价" prop="returnPrice" align="center">
          <template #default="scope">{{ scope.row.returnPrice?.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column label="退货总价" prop="returnTotalPrice" align="center">
          <template #default="scope">
            <span class="text-red-500">{{ scope.row.returnTotalPrice?.toFixed(2) }}</span>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <template #footer>
      <el-button @click="detailVisible = false">关闭</el-button>
    </template>
  </el-dialog>

  <!-- 审核弹窗 -->
  <el-dialog v-model="auditVisible" title="审核退货单" width="500px">
    <el-form :model="auditForm" label-width="80px">
      <el-form-item label="审核结果" required>
        <el-radio-group v-model="auditForm.status">
          <el-radio :value="4">通过</el-radio>
          <el-radio :value="6">拒绝</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="审核备注">
        <el-input
          v-model="auditForm.remark"
          type="textarea"
          :rows="3"
          placeholder="请输入审核备注"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="auditVisible = false">取消</el-button>
      <el-button type="primary" @click="handleAudit">确认</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as OrderReturnApi from '@/api/crm/order/return'
import OrderReturnForm from './OrderReturnForm.vue'

defineOptions({ name: 'CrmOrderReturn' })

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
    await ElMessageBox.confirm('确认提交该退货申请?', '提示', {
      type: 'warning'
    })
    await OrderReturnApi.submitOrderReturn(id)
    ElMessage.success('提交成功')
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
    ElMessage.success('审核成功')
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
    await ElMessageBox.confirm('确认删除该退货单?', '提示', {
      type: 'warning'
    })
    await OrderReturnApi.deleteOrderReturn(id)
    ElMessage.success('删除成功')
    getList()
  } catch {}
}

/** 初始化 */
onMounted(() => {
  getList()
})
</script>
