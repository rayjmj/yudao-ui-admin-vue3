<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('crm.ui.marketing.demo.list.shiDaiBianHao')" prop="demoNo">
        <el-input v-model="queryParams.demoNo" :placeholder="t('crm.ui.marketing.demo.list.qingShuRuShiDaiBianHao')" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')"><Icon icon="ep:plus" class="mr-5px" />{{ t('common.add') }}</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" stripe table-layout="auto">
      <el-table-column :label="t('crm.ui.business.detail.list.chanPin')" align="center" prop="productId" />
      <el-table-column :label="t('crm.ui.marketing.demo.list.guiGeCanShu')" align="center" prop="specParams" />
      <el-table-column :label="t('crm.ui.business.components.businessProduct.shuLiang')" align="right" prop="quantity" />
      <el-table-column :label="t('crm.ui.marketing.demo.list.kuCunWeiZhi')" align="center" prop="locationType">
        <template #default="scope">
          <el-tag v-if="scope.row.locationType === 1">公司仓库</el-tag>
          <el-tag v-else-if="scope.row.locationType === 2" type="success">医院</el-tag>
          <el-tag v-else-if="scope.row.locationType === 3" type="warning">经销商</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)">{{ t('common.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)">{{ t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <DemoStockForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { DemoStockApi, DemoStockVO } from '@/api/crm/marketing/demo'
import DemoStockForm from '../demoStock/DemoStockForm.vue'

defineOptions({ name: 'CrmDemo' })

const message = useMessage()
const { t } = useI18n()
const loading = ref(false)
const total = ref(0)
const list = ref<DemoStockVO[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  demoNo: undefined
})
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await DemoStockApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await DemoStockApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
