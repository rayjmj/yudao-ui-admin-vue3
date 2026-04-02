<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item label="付款类型" prop="paymentType">
        <el-select v-model="queryParams.paymentType" placeholder="请选择" clearable class="!w-200px">
          <el-option label="采购款" :value="1" />
          <el-option label="服务费" :value="2" />
          <el-option label="租金" :value="3" />
          <el-option label="其他" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择" clearable class="!w-200px">
          <el-option label="草稿" :value="0" />
          <el-option label="审批中" :value="1" />
          <el-option label="已通过" :value="2" />
          <el-option label="已驳回" :value="3" />
          <el-option label="已付款" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['system:oa-payment-request:create']">
          <Icon icon="ep:plus" class="mr-5px" />新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="ID" align="center" prop="id" width="60" />
      <el-table-column label="申请单号" align="center" prop="requestNo" width="140" />
      <el-table-column label="付款类型" align="center" prop="paymentType" width="100">
        <template #default="{ row }">
          {{ ['','采购款','服务费','租金','其他'][row.paymentType] || '' }}
        </template>
      </el-table-column>
      <el-table-column label="收款方" align="center" prop="payeeName" show-overflow-tooltip />
      <el-table-column label="付款金额" align="center" prop="amount" width="120" />
      <el-table-column label="状态" align="center" prop="status" width="80">
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="info">草稿</el-tag>
          <el-tag v-else-if="row.status === 1" type="warning">审批中</el-tag>
          <el-tag v-else-if="row.status === 2" type="success">已通过</el-tag>
          <el-tag v-else-if="row.status === 3" type="danger">已驳回</el-tag>
          <el-tag v-else-if="row.status === 4">已付款</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="操作" align="center" width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['system:oa-payment-request:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['system:oa-payment-request:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <PaymentRequestForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { PaymentRequestApi, PaymentRequestVO } from '@/api/system/oa/paymentRequest'
import PaymentRequestForm from './PaymentRequestForm.vue'

defineOptions({ name: 'SystemOaPaymentRequest' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const total = ref(0)
const list = ref<PaymentRequestVO[]>([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, paymentType: undefined, status: undefined })

const getList = async () => { loading.value = true; try { const data = await PaymentRequestApi.getPage(queryParams); list.value = data.list; total.value = data.total } catch {} finally { loading.value = false } }
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryParams.paymentType = undefined; queryParams.status = undefined; handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => { try { await message.delConfirm(); await PaymentRequestApi.delete(id); message.success(t('common.delSuccess')); await getList() } catch {} }
onMounted(() => getList())
</script>
