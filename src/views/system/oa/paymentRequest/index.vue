<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('pageLabels.p3f339a6ee3')" prop="paymentType">
        <el-select v-model="queryParams.paymentType" :placeholder="t('pageLabels.p382f4b5559')" clearable class="!w-200px">
          <el-option :label="t('pageLabels.p79db1bc77c')" :value="1" />
          <el-option :label="t('pageLabels.p10f14ce56c')" :value="2" />
          <el-option :label="t('pageLabels.p5f3d34a194')" :value="3" />
          <el-option :label="t('pageLabels.p1a26edf94a')" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('pageLabels.p62e951a692')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('pageLabels.p382f4b5559')" clearable class="!w-200px">
          <el-option :label="t('pageLabels.p0f436818c0')" :value="0" />
          <el-option :label="t('pageLabels.p07ee4e62b3')" :value="1" />
          <el-option :label="t('pageLabels.p4b3c9650f8')" :value="2" />
          <el-option :label="t('pageLabels.pe944e4d672')" :value="3" />
          <el-option :label="t('pageLabels.pb35b40fe4f')" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('pageLabels.pf04090805c') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('pageLabels.p3d81345303') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['system:oa-payment-request:create']">
          <Icon icon="ep:plus" class="mr-5px" />{{ t('pageLabels.p2cd9e6ce81') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="ID" align="center" prop="id" width="60" />
      <el-table-column :label="t('pageLabels.pd69a948ec7')" align="center" prop="requestNo" width="140" />
      <el-table-column :label="t('pageLabels.p3f339a6ee3')" align="center" prop="paymentType" width="100">
        <template #default="{ row }">
          {{ ['','采购款','服务费','租金','其他'][row.paymentType] || '' }}
        </template>
      </el-table-column>
      <el-table-column :label="t('pageLabels.pe3c1d683ad')" align="center" prop="payeeName" show-overflow-tooltip />
      <el-table-column :label="t('pageLabels.pd890d302f7')" align="center" prop="amount" width="120" />
      <el-table-column :label="t('pageLabels.p62e951a692')" align="center" prop="status" width="80">
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="info">草稿</el-tag>
          <el-tag v-else-if="row.status === 1" type="warning">审批中</el-tag>
          <el-tag v-else-if="row.status === 2" type="success">已通过</el-tag>
          <el-tag v-else-if="row.status === 3" type="danger">已驳回</el-tag>
          <el-tag v-else-if="row.status === 4">已付款</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('pageLabels.p84e3802f60')" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column :label="t('pageLabels.pf3ea6d345e')" align="center" width="150" fixed="right">
        <template #default="scope">
          <el-button
            link type="warning" @click="handleSubmit(scope.row.id)"
            v-if="scope.row.status === 0 || scope.row.status === 3"
            v-hasPermi="['system:oa-payment-request:update']">{{ t('pageLabels.p25d9be0724') }}</el-button>
          <el-button
            link type="primary" @click="openForm('update', scope.row.id)"
            v-if="scope.row.status === 0 || scope.row.status === 3"
            v-hasPermi="['system:oa-payment-request:update']">{{ t('pageLabels.pa7f814c0a4') }}</el-button>
          <el-button
            link type="danger" @click="handleDelete(scope.row.id)"
            v-if="scope.row.status === 0"
            v-hasPermi="['system:oa-payment-request:delete']">{{ t('pageLabels.p3755f56f2f') }}</el-button>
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
const handleSubmit = async (id: number) => { try { await message.confirm('确认提交审批？'); await PaymentRequestApi.submit(id); message.success('提交成功'); await getList() } catch {} }
onMounted(() => getList())
</script>
