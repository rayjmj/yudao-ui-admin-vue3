<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('erp.quality.inspection.no')" prop="inspectionNo">
        <el-input v-model="queryParams.inspectionNo" :placeholder="t('erp.quality.inspection.noPlaceholder')" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('erp.quality.inspection.inspectionType')" prop="inspectionType">
        <el-select v-model="queryParams.inspectionType" :placeholder="t('common.selectText')" clearable class="!w-240px">
          <el-option :label="t('erp.quality.inspection.typeIQC')" :value="1" />
          <el-option :label="t('erp.quality.inspection.typeOQC')" :value="2" />
          <el-option :label="t('erp.quality.inspection.typeProcess')" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('erp.quality.inspection.result')" prop="result">
        <el-select v-model="queryParams.result" :placeholder="t('common.selectText')" clearable class="!w-240px">
          <el-option :label="t('erp.quality.inspection.resultPending')" :value="0" />
          <el-option :label="t('erp.quality.inspection.resultPass')" :value="1" />
          <el-option :label="t('erp.quality.inspection.resultFail')" :value="2" />
          <el-option :label="t('erp.quality.inspection.resultConcession')" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:quality-inspection:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('erp.quality.inspection.no')" align="center" prop="inspectionNo" min-width="180px" />
      <el-table-column :label="t('erp.quality.inspection.inspectionType')" align="center" prop="inspectionType" min-width="130px">
        <template #default="scope">
          <el-tag v-if="scope.row.inspectionType === 1">{{ t('erp.quality.inspection.typeIQC') }}</el-tag>
          <el-tag v-else-if="scope.row.inspectionType === 2" type="success">{{ t('erp.quality.inspection.typeOQC') }}</el-tag>
          <el-tag v-else-if="scope.row.inspectionType === 3" type="warning">{{ t('erp.quality.inspection.typeProcess') }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.quality.inspection.product')" align="center" prop="productName" min-width="160px" />
      <el-table-column :label="t('erp.quality.inspection.batchNo')" align="center" prop="batchNo" min-width="150px" />
      <el-table-column :label="t('erp.quality.inspection.quantity')" align="center" prop="quantity" min-width="100px" />
      <el-table-column :label="t('erp.quality.inspection.sampleQuantity')" align="center" prop="sampleQuantity" min-width="100px" />
      <el-table-column :label="t('erp.quality.inspection.inspectionDate')" align="center" prop="inspectionDate" :formatter="dateFormatter2" min-width="120px" />
      <el-table-column :label="t('erp.quality.inspection.result')" align="center" prop="result" min-width="110px">
        <template #default="scope">
          <el-tag v-if="scope.row.result === 0" type="info">{{ t('erp.quality.inspection.resultPending') }}</el-tag>
          <el-tag v-else-if="scope.row.result === 1" type="success">{{ t('erp.quality.inspection.resultPass') }}</el-tag>
          <el-tag v-else-if="scope.row.result === 2" type="danger">{{ t('erp.quality.inspection.resultFail') }}</el-tag>
          <el-tag v-else-if="scope.row.result === 3" type="warning">{{ t('erp.quality.inspection.resultConcession') }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.remark')" align="center" prop="remark" />
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180px" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['erp:quality-inspection:update']">{{ t('action.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['erp:quality-inspection:delete']">{{ t('action.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <InspectionForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter, dateFormatter2 } from '@/utils/formatTime'
import { QualityInspectionApi, QualityInspectionVO } from '@/api/erp/quality/inspection'
import InspectionForm from './InspectionForm.vue'

defineOptions({ name: 'ErpQualityInspection' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<QualityInspectionVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, inspectionNo: undefined, inspectionType: undefined, result: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await QualityInspectionApi.getPage(queryParams)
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
    await QualityInspectionApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
