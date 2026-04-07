<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('crm.dealer.name')" prop="name">
        <el-input v-model="queryParams.name" :placeholder="t('crm.dealer.namePlaceholder')" clearable @keyup.enter="handleQuery" class="!w-240px" />
      </el-form-item>
      <el-form-item :label="t('crm.dealer.dealerNo')" prop="dealerNo">
        <el-input v-model="queryParams.dealerNo" :placeholder="t('crm.dealer.dealerNoPlaceholder')" clearable @keyup.enter="handleQuery" class="!w-240px" />
      </el-form-item>
      <el-form-item :label="t('crm.dealer.level')" prop="level">
        <el-select v-model="queryParams.level" :placeholder="t('crm.dealer.levelPlaceholder')" clearable class="!w-240px">
          <el-option v-for="dict in getIntDictOptions(DICT_TYPE.CRM_DEALER_LEVEL)" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('crm.dealer.statusPlaceholder')" clearable class="!w-240px">
          <el-option v-for="dict in getIntDictOptions(DICT_TYPE.CRM_DEALER_STATUS)" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:dealer:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
        <el-button type="success" plain @click="handleExport" :loading="exportLoading" v-hasPermi="['crm:dealer:export']">
          <Icon icon="ep:download" class="mr-5px" /> {{ t('common.export') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('crm.dealer.dealerNo')" align="center" prop="dealerNo" min-width="140px" />
      <el-table-column :label="t('crm.dealer.name')" align="center" prop="name" min-width="180px" />
      <el-table-column :label="t('crm.dealer.level')" align="center" prop="level" min-width="100px">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.CRM_DEALER_LEVEL" :value="scope.row.level" />
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.dealer.contactPerson')" align="center" prop="contactPerson" min-width="120px" />
      <el-table-column :label="t('crm.dealer.mobile')" align="center" prop="mobile" min-width="130px" />
      <el-table-column :label="t('crm.dealer.licenseNo')" align="center" prop="licenseNo" min-width="160px" />
      <el-table-column :label="t('crm.dealer.licenseExpireDate')" align="center" prop="licenseExpireDate" min-width="120px">
        <template #default="scope">
          <span :class="isExpiringSoon(scope.row.licenseExpireDate) ? 'text-red-500 font-bold' : ''">
            {{ scope.row.licenseExpireDate }}
          </span>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="100px">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.CRM_DEALER_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column :label="t('common.remark')" align="center" prop="remark" />
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180px" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:dealer:update']">{{ t('action.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:dealer:delete']">{{ t('action.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <DealerForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { DealerApi, DealerVO } from '@/api/crm/dealer'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import DealerForm from './DealerForm.vue'

defineOptions({ name: 'CrmDealer' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<DealerVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1, pageSize: 10,
  name: undefined, dealerNo: undefined, level: undefined, status: undefined
})
const queryFormRef = ref()
const exportLoading = ref(false)

const isExpiringSoon = (date: string) => {
  if (!date) return false
  const d = new Date(date)
  const now = new Date()
  const diff = (d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  return diff <= 30 && diff >= 0
}

const getList = async () => {
  loading.value = true
  try {
    const data = await DealerApi.getDealerPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }

const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await DealerApi.deleteDealer(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

const handleExport = async () => {
  try {
    await message.exportConfirm()
    exportLoading.value = true
    const data = await DealerApi.exportDealer(queryParams)
    download.excel(data, t('crm.dealer.exportFileName'))
  } catch {} finally { exportLoading.value = false }
}

onMounted(async () => { await getList() })
</script>
