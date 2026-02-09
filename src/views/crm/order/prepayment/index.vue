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
      <el-form-item label="单号" prop="paymentNo">
        <el-input
          v-model="queryParams.paymentNo"
          placeholder="请输入预付款单号"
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
      <el-form-item label="金额类型" prop="paymentType">
        <el-select
          v-model="queryParams.paymentType"
          placeholder="请选择金额类型"
          clearable
          class="!w-240px"
        >
          <el-option label="预付款" :value="1" />
          <el-option label="镜片款" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item label="支付方式" prop="paymentMethod">
        <el-select
          v-model="queryParams.paymentMethod"
          placeholder="请选择支付方式"
          clearable
          class="!w-240px"
        >
          <el-option label="银行转账" :value="1" />
          <el-option label="支付宝" :value="2" />
          <el-option label="微信" :value="3" />
          <el-option label="现金" :value="4" />
          <el-option label="其他" :value="5" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择状态"
          clearable
          class="!w-240px"
        >
          <el-option label="待确认" :value="1" />
          <el-option label="已确认" :value="2" />
          <el-option label="已使用" :value="3" />
          <el-option label="已退款" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['crm:order-prepayment:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="预付款单号" align="center" prop="paymentNo" width="160" />
      <el-table-column label="客户名称" align="center" prop="customerName" width="150" />
      <el-table-column label="金额类型" align="center" prop="paymentType" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.paymentType === 1" type="primary">预付款</el-tag>
          <el-tag v-else-if="scope.row.paymentType === 2" type="success">镜片款</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="单据金额" align="center" prop="paymentAmount" width="120">
        <template #default="scope">
          <span class="text-green-500">{{ scope.row.paymentAmount?.toFixed(2) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="已使用金额" align="center" prop="usedAmount" width="120">
        <template #default="scope">
          <span class="text-orange-500">{{ scope.row.usedAmount?.toFixed(2) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="余额" align="center" prop="balanceAmount" width="120">
        <template #default="scope">
          <span class="text-blue-500">{{ scope.row.balanceAmount?.toFixed(2) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="支付方式" align="center" prop="paymentMethod" width="100">
        <template #default="scope">
          <span v-if="scope.row.paymentMethod === 1">银行转账</span>
          <span v-else-if="scope.row.paymentMethod === 2">支付宝</span>
          <span v-else-if="scope.row.paymentMethod === 3">微信</span>
          <span v-else-if="scope.row.paymentMethod === 4">现金</span>
          <span v-else>其他</span>
        </template>
      </el-table-column>
      <el-table-column label="付款日期" align="center" prop="paymentDate" width="120" />
      <el-table-column label="状态" align="center" prop="status" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 1">待确认</el-tag>
          <el-tag v-else-if="scope.row.status === 2" type="success">已确认</el-tag>
          <el-tag v-else-if="scope.row.status === 3" type="warning">已使用</el-tag>
          <el-tag v-else-if="scope.row.status === 4" type="info">已退款</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="确认人" align="center" prop="confirmUserName" width="100" />
      <el-table-column label="确认时间" align="center" prop="confirmTime" width="170" />
      <el-table-column label="备注" align="center" prop="remark" width="150" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="170" />
      <el-table-column label="操作" align="center" fixed="right" width="180">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['crm:order-prepayment:update']"
            v-if="scope.row.status === 1"
          >
            编辑
          </el-button>
          <el-button
            link
            type="success"
            @click="handleConfirm(scope.row.id)"
            v-hasPermi="['crm:order-prepayment:update']"
            v-if="scope.row.status === 1"
          >
            确认
          </el-button>
          <el-button
            link
            type="primary"
            @click="openDetail(scope.row.id)"
            v-hasPermi="['crm:order-prepayment:query']"
          >
            详情
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['crm:order-prepayment:delete']"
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
  <PrepaymentForm ref="formRef" @success="getList" />

  <!-- 详情弹窗 -->
  <el-dialog v-model="detailVisible" title="预付款详情" width="700px">
    <el-descriptions :column="2" border v-if="detailData">
      <el-descriptions-item label="预付款单号">{{ detailData.paymentNo }}</el-descriptions-item>
      <el-descriptions-item label="客户名称">{{ detailData.customerName }}</el-descriptions-item>
      <el-descriptions-item label="金额类型">
        <el-tag v-if="detailData.paymentType === 1" type="primary">预付款</el-tag>
        <el-tag v-else-if="detailData.paymentType === 2" type="success">镜片款</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="支付方式">
        <span v-if="detailData.paymentMethod === 1">银行转账</span>
        <span v-else-if="detailData.paymentMethod === 2">支付宝</span>
        <span v-else-if="detailData.paymentMethod === 3">微信</span>
        <span v-else-if="detailData.paymentMethod === 4">现金</span>
        <span v-else>其他</span>
      </el-descriptions-item>
      <el-descriptions-item label="单据金额">
        <span class="text-green-500">{{ detailData.paymentAmount?.toFixed(2) }}</span>
      </el-descriptions-item>
      <el-descriptions-item label="付款日期">{{ detailData.paymentDate }}</el-descriptions-item>
      <el-descriptions-item label="预留前金额">{{ detailData.advanceAmount?.toFixed(2) }}</el-descriptions-item>
      <el-descriptions-item label="预留余额">{{ detailData.remainingAmount?.toFixed(2) }}</el-descriptions-item>
      <el-descriptions-item label="已使用金额">
        <span class="text-orange-500">{{ detailData.usedAmount?.toFixed(2) }}</span>
      </el-descriptions-item>
      <el-descriptions-item label="余额">
        <span class="text-blue-500">{{ detailData.balanceAmount?.toFixed(2) }}</span>
      </el-descriptions-item>
      <el-descriptions-item label="状态">
        <el-tag v-if="detailData.status === 1">待确认</el-tag>
        <el-tag v-else-if="detailData.status === 2" type="success">已确认</el-tag>
        <el-tag v-else-if="detailData.status === 3" type="warning">已使用</el-tag>
        <el-tag v-else-if="detailData.status === 4" type="info">已退款</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="确认人">{{ detailData.confirmUserName }}</el-descriptions-item>
      <el-descriptions-item label="确认时间">{{ detailData.confirmTime }}</el-descriptions-item>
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
import { ElMessage, ElMessageBox } from 'element-plus'
import * as PrepaymentApi from '@/api/crm/order/prepayment'
import PrepaymentForm from './PrepaymentForm.vue'

defineOptions({ name: 'CrmOrderPrepayment' })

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
    await ElMessageBox.confirm('确认该预付款记录?', '提示', {
      type: 'warning'
    })
    await PrepaymentApi.confirmPrepayment(id)
    ElMessage.success('确认成功')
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
    await ElMessageBox.confirm('确认删除该预付款记录?', '提示', {
      type: 'warning'
    })
    await PrepaymentApi.deleteOrderPrepayment(id)
    ElMessage.success('删除成功')
    getList()
  } catch {}
}

/** 初始化 */
onMounted(() => {
  getList()
})
</script>
