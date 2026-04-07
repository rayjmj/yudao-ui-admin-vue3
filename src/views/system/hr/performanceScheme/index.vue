<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('hr.performance.schemeName')" prop="name">
        <el-input v-model="queryParams.name" :placeholder="t('hr.performance.schemeNamePlaceholder')" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('hr.performance.periodType')" prop="periodType">
        <el-select v-model="queryParams.periodType" :placeholder="t('hr.performance.form.selectPlaceholder')" clearable class="!w-240px">
          <el-option v-for="dict in getIntDictOptions(DICT_TYPE.HR_PERFORMANCE_PERIOD_TYPE)" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('hr.performance.form.selectPlaceholder')" clearable class="!w-240px">
          <el-option v-for="dict in getIntDictOptions(DICT_TYPE.HR_PERFORMANCE_STATUS)" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['system:hr-performance:create']">
          <Icon icon="ep:plus" class="mr-5px" />{{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" table-layout="auto">
      <el-table-column label="ID" align="center" prop="id" min-width="72" />
      <el-table-column :label="t('hr.performance.schemeName')" align="center" prop="name" min-width="200" show-overflow-tooltip />
      <el-table-column :label="t('hr.performance.periodType')" align="center" prop="periodType" min-width="130">
        <template #default="{ row }">
          <dict-tag :type="DICT_TYPE.HR_PERFORMANCE_PERIOD_TYPE" :value="row.periodType" />
        </template>
      </el-table-column>
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="100">
        <template #default="{ row }">
          <dict-tag :type="DICT_TYPE.HR_PERFORMANCE_STATUS" :value="row.status" />
        </template>
      </el-table-column>
      <el-table-column :label="t('common.remark')" align="center" prop="remark" min-width="140" show-overflow-tooltip />
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="170" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['system:hr-performance:update']">{{ t('action.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['system:hr-performance:delete']">{{ t('action.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <SchemeForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { PerformanceSchemeApi, PerformanceSchemeVO } from '@/api/system/hr/performance'
import SchemeForm from './SchemeForm.vue'

defineOptions({ name: 'SystemHrPerformanceScheme' })

const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const total = ref(0)
const list = ref<PerformanceSchemeVO[]>([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, name: undefined, periodType: undefined, status: undefined })

const getList = async () => {
  loading.value = true
  try { const data = await PerformanceSchemeApi.getPage(queryParams); list.value = data.list; total.value = data.total } catch {} finally { loading.value = false }
}
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryParams.name = undefined; queryParams.periodType = undefined; queryParams.status = undefined; handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => { try { await message.delConfirm(); await PerformanceSchemeApi.delete(id); message.success(t('common.delSuccess')); await getList() } catch {} }
onMounted(() => getList())
</script>
