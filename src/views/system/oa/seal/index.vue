<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('systemOa.seal.sealType')" prop="sealType">
        <el-select v-model="queryParams.sealType" :placeholder="t('systemOa.common.pleaseSelect')" clearable class="!w-200px">
          <el-option v-for="opt in sealTypeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('systemOa.common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('systemOa.common.pleaseSelect')" clearable class="!w-200px">
          <el-option v-for="opt in sealStatusOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('systemOa.common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('systemOa.common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['bpm:oa-seal:create']">
          <Icon icon="ep:plus" class="mr-5px" />{{ t('systemOa.common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column align="center" prop="id" min-width="80">
        <template #header>
          <span class="whitespace-nowrap">ID</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('systemOa.seal.sealType')" align="center" prop="sealType" width="100">
        <template #default="{ row }">
          {{ sealTypeText(row.sealType) }}
        </template>
      </el-table-column>
      <el-table-column :label="t('systemOa.seal.documentName')" align="center" prop="documentName" show-overflow-tooltip />
      <el-table-column :label="t('systemOa.seal.copies')" align="center" prop="copies" width="80" />
      <el-table-column :label="t('systemOa.seal.usePurpose')" align="center" prop="usePurpose" show-overflow-tooltip />
      <el-table-column :label="t('systemOa.common.status')" align="center" prop="status" width="80">
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="info">{{ t('systemOa.common.pendingApproval') }}</el-tag>
          <el-tag v-else-if="row.status === 1" type="success">{{ t('systemOa.common.approved') }}</el-tag>
          <el-tag v-else-if="row.status === 2" type="danger">{{ t('systemOa.common.rejected') }}</el-tag>
          <el-tag v-else-if="row.status === 3">{{ t('systemOa.common.sealed') }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('systemOa.common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column :label="t('systemOa.common.action')" align="center" width="150" fixed="right">
        <template #default="scope">
          <el-button
link type="warning" @click="handleSubmit(scope.row.id)"
            v-if="scope.row.status === 0 || scope.row.status === 2"
            v-hasPermi="['bpm:oa-seal:update']">{{ t('systemOa.common.submitApproval') }}</el-button>
          <el-button
link type="primary" @click="openForm('update', scope.row.id)"
            v-if="scope.row.status === 0 || scope.row.status === 2"
            v-hasPermi="['bpm:oa-seal:update']">{{ t('systemOa.common.edit') }}</el-button>
          <el-button
link type="danger" @click="handleDelete(scope.row.id)"
            v-if="scope.row.status === 0"
            v-hasPermi="['bpm:oa-seal:delete']">{{ t('systemOa.common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <SealForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { SealApi, SealVO } from '@/api/system/oa/seal'
import SealForm from './SealForm.vue'

defineOptions({ name: 'SystemOaSeal' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const total = ref(0)
const list = ref<SealVO[]>([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, sealType: undefined, status: undefined })

const sealTypeKeys = ['', 'company', 'contract', 'finance', 'legal'] as const
const sealTypeText = (type: number) => {
  const key = sealTypeKeys[type]
  return key ? t(`systemOa.seal.types.${key}`) : ''
}

const sealTypeOptions = computed(() =>
  sealTypeKeys.slice(1).map((key, i) => ({
    value: i + 1,
    label: t(`systemOa.seal.types.${key}`)
  }))
)

const sealStatusOptions = computed(() => [
  { value: 0, label: t('systemOa.common.pendingApproval') },
  { value: 1, label: t('systemOa.common.approved') },
  { value: 2, label: t('systemOa.common.rejected') },
  { value: 3, label: t('systemOa.common.sealed') }
])

const getList = async () => { loading.value = true; try { const data = await SealApi.getPage(queryParams); list.value = data.list; total.value = data.total } catch {} finally { loading.value = false } }
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryParams.sealType = undefined; queryParams.status = undefined; handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => { try { await message.delConfirm(); await SealApi.delete(id); message.success(t('common.delSuccess')); await getList() } catch {} }
const handleSubmit = async (id: number) => { try { await message.confirm(t('systemOa.common.confirmSubmitApproval')); await SealApi.submit(id); message.success(t('systemOa.common.submitSuccess')); await getList() } catch {} }
onMounted(() => getList())
</script>
