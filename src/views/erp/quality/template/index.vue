<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('erp.quality.template.name')" prop="name">
        <el-input v-model="queryParams.name" :placeholder="t('erp.quality.template.namePlaceholder')" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('erp.quality.template.inspectionType')" prop="inspectionType">
        <el-select v-model="queryParams.inspectionType" :placeholder="t('common.selectText')" clearable class="!w-240px">
          <el-option v-for="dict in getIntDictOptions(DICT_TYPE.ERP_QUALITY_INSPECTION_TYPE)" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('common.selectText')" clearable class="!w-240px">
          <el-option :label="t('erp.quality.template.enabled')" :value="0" />
          <el-option :label="t('erp.quality.template.disabled')" :value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:quality-template:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('erp.quality.template.name')" align="center" prop="name" min-width="180px" />
      <el-table-column :label="t('erp.quality.template.inspectionType')" align="center" prop="inspectionType" min-width="130px">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ERP_QUALITY_INSPECTION_TYPE" :value="scope.row.inspectionType" />
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.quality.template.product')" align="center" prop="productName" min-width="160px" />
      <el-table-column :label="t('erp.quality.template.inspectionItemCount')" align="center" min-width="100px">
        <template #default="scope">{{ scope.row.items ? scope.row.items.length : 0 }}</template>
      </el-table-column>
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="100px">
        <template #default="scope">
          <el-tag :type="scope.row.status === 0 ? 'success' : 'info'">
            {{ scope.row.status === 0 ? t('erp.quality.template.enabled') : t('erp.quality.template.disabled') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180px" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['erp:quality-template:update']">{{ t('action.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['erp:quality-template:delete']">{{ t('action.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <TemplateForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { QualityTemplateApi, QualityTemplateVO } from '@/api/erp/quality/template'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import TemplateForm from './TemplateForm.vue'

defineOptions({ name: 'ErpQualityTemplate' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<QualityTemplateVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, name: undefined, inspectionType: undefined, status: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await QualityTemplateApi.getPage(queryParams)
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
    await QualityTemplateApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
