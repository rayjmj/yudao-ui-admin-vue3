<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item label="发票号" prop="invoiceNo">
        <el-input v-model="queryParams.invoiceNo" placeholder="请输入发票号" clearable @keyup.enter="handleQuery" class="!w-240px" />
      </el-form-item>
      <el-form-item label="发票类型" prop="invoiceType">
        <el-select v-model="queryParams.invoiceType" placeholder="请选择" clearable class="!w-200px">
          <el-option label="销售发票" :value="1" />
          <el-option label="采购发票" :value="2" />
          <el-option label="费用发票" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable class="!w-150px">
          <el-option label="待认证" :value="10" />
          <el-option label="已认证" :value="20" />
          <el-option label="已作废" :value="30" />
        </el-select>
      </el-form-item>
      <el-form-item label="开票日期" prop="invoiceDate">
        <el-date-picker v-model="queryParams.invoiceDate" value-format="YYYY-MM-DD HH:mm:ss" type="daterange"
          start-placeholder="开始日期" end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]" class="!w-240px" />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:invoice:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="发票号" align="center" prop="invoiceNo" min-width="160" />
      <el-table-column label="发票类型" align="center" prop="invoiceType" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.invoiceType === 1">销售发票</el-tag>
          <el-tag v-else-if="scope.row.invoiceType === 2" type="warning">采购发票</el-tag>
          <el-tag v-else-if="scope.row.invoiceType === 3" type="info">费用发票</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="发票号码" align="center" prop="invoiceNumber" width="120" />
      <el-table-column label="开票日期" align="center" prop="invoiceDate" :formatter="dateFormatter" width="180" />
      <el-table-column label="购方名称" align="center" prop="buyerName" min-width="140" />
      <el-table-column label="销方名称" align="center" prop="sellerName" min-width="140" />
      <el-table-column label="价税合计" align="right" prop="totalAmount" width="120">
        <template #default="scope">{{ scope.row.totalAmount?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column label="税额" align="right" prop="taxAmount" width="100">
        <template #default="scope">{{ scope.row.taxAmount?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status" width="90">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 10">待认证</el-tag>
          <el-tag v-else-if="scope.row.status === 20" type="success">已认证</el-tag>
          <el-tag v-else-if="scope.row.status === 30" type="danger">已作废</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="操作" align="center" fixed="right" width="220">
        <template #default="scope">
          <el-button link @click="openForm('detail', scope.row.id)" v-hasPermi="['erp:invoice:query']">详情</el-button>
          <el-button link type="primary" @click="openForm('update', scope.row.id)"
            v-hasPermi="['erp:invoice:update']" v-if="scope.row.status === 10">编辑</el-button>
          <el-button link type="success" @click="handleVerify(scope.row.id)"
            v-hasPermi="['erp:invoice:verify']" v-if="scope.row.status === 10">认证</el-button>
          <el-button link type="danger" @click="handleVoid(scope.row.id)"
            v-hasPermi="['erp:invoice:void']" v-if="scope.row.status !== 30">作废</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)"
            v-hasPermi="['erp:invoice:delete']" v-if="scope.row.status === 10">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <InvoiceForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { InvoiceApi, InvoiceVO } from '@/api/erp/finance/invoice'
import InvoiceForm from './InvoiceForm.vue'

defineOptions({ name: 'ErpInvoice' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<InvoiceVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1, pageSize: 10,
  invoiceNo: undefined, invoiceType: undefined, status: undefined, invoiceDate: [] as any
})
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try { const data = await InvoiceApi.getInvoicePage(queryParams); list.value = data.list; total.value = data.total } finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }

const handleDelete = async (id: number) => {
  try { await message.delConfirm(); await InvoiceApi.deleteInvoice(id); message.success(t('common.delSuccess')); await getList() } catch {}
}

const handleVerify = async (id: number) => {
  try { await message.confirm('确认认证该发票？'); await InvoiceApi.verifyInvoice(id); message.success('认证成功'); await getList() } catch {}
}

const handleVoid = async (id: number) => {
  try { await message.confirm('确认作废该发票？作废后不可恢复'); await InvoiceApi.voidInvoice(id); message.success('已作废'); await getList() } catch {}
}

onMounted(() => getList())
</script>
