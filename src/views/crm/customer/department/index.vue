<template>
  <div>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('crm.customerDepartment.customer')" prop="customerId">
        <GenericRemoteIdSelect
          v-model="queryParams.customerId"
          class="!w-240px"
          :placeholder="t('crm.customerDepartment.customerPlaceholder')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="CustomerApi.getCustomerPage"
          :load-one="CustomerApi.getCustomer"
          :label-formatter="(c) => c.name"
        />
      </el-form-item>
      <el-form-item :label="t('crm.customerDepartment.name')" prop="name">
        <el-input v-model="queryParams.name" :placeholder="t('crm.customerDepartment.namePlaceholder')" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:customer-department:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('crm.customerDepartment.name')" align="center" prop="name" min-width="160px" />
      <el-table-column :label="t('crm.customerDepartment.customerName')" align="center" prop="customerName" min-width="160px" />
      <el-table-column :label="t('crm.customerDepartment.contactPerson')" align="center" prop="contactPerson" min-width="120px" />
      <el-table-column :label="t('crm.customerDepartment.contactMobile')" align="center" prop="contactMobile" min-width="140px" />
      <el-table-column :label="t('crm.customerDepartment.installedDevices')" align="center" prop="installedDevices" />
      <el-table-column :label="t('common.remark')" align="center" prop="remark" />
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180px" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:customer-department:update']">{{ t('action.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:customer-department:delete']">{{ t('action.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <DepartmentForm ref="formRef" @success="getList" />
  </div>
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { CustomerDepartmentApi, CustomerDepartmentVO } from '@/api/crm/customerDepartment'
import * as CustomerApi from '@/api/crm/customer'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import DepartmentForm from './DepartmentForm.vue'

defineOptions({ name: 'CrmCustomerDepartment' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<CustomerDepartmentVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, customerId: undefined, name: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await CustomerDepartmentApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } catch {} finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await CustomerDepartmentApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(async () => {
  await getList()
})
</script>
