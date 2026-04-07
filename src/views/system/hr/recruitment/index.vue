<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('hr.recruitment.positionName')" prop="positionName">
        <el-input v-model="queryParams.positionName" :placeholder="t('hr.recruitment.positionNamePlaceholder')" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('hr.recruitment.statusFilterPlaceholder')" clearable class="!w-240px">
          <el-option v-for="dict in getIntDictOptions(DICT_TYPE.HR_RECRUITMENT_STATUS)" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('hr.recruitment.dept')" prop="deptId">
        <el-tree-select
          v-model="queryParams.deptId"
          :data="deptList"
          :props="defaultProps"
          check-strictly
          node-key="id"
          :placeholder="t('hr.recruitment.deptPlaceholder')"
          clearable
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['system:hr-recruitment:create']">
          <Icon icon="ep:plus" class="mr-5px" />{{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('hr.recruitment.positionName')" prop="positionName" min-width="160" />
      <el-table-column :label="t('hr.recruitment.dept')" prop="deptName" min-width="140" />
      <el-table-column :label="t('hr.recruitment.count')" align="right" prop="count" min-width="100" />
      <el-table-column :label="t('hr.recruitment.requirements')" prop="requirements" min-width="200" show-overflow-tooltip />
      <el-table-column :label="t('hr.recruitment.deadline')" align="center" prop="deadline" min-width="130" />
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="120">
        <template #default="{ row }">
          <dict-tag :type="DICT_TYPE.HR_RECRUITMENT_STATUS" :value="row.status" />
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="170" />
      <el-table-column :label="t('common.operate')" align="center" min-width="200" fixed="right">
        <template #default="scope">
          <el-button link type="warning" @click="handleSubmit(scope.row.id)"
            v-if="scope.row.status === 0 || scope.row.status === 3">{{ t('hr.recruitment.submitAudit') }}</el-button>
          <el-button link type="primary" @click="openForm('update', scope.row.id)"
            v-hasPermi="['system:hr-recruitment:update']"
            v-if="scope.row.status === 0 || scope.row.status === 3">{{ t('action.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)"
            v-hasPermi="['system:hr-recruitment:delete']"
            v-if="scope.row.status === 0">{{ t('action.delete') }}</el-button>
        </template>
      </el-table-column>
      <template #empty>
        <el-empty :description="t('hr.salary.noData')" />
      </template>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <DemandForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { RecruitmentDemandApi, RecruitmentDemandVO } from '@/api/system/hr/recruitment'
import DemandForm from './demand/DemandForm.vue'
import * as DeptApi from '@/api/system/dept'
import { defaultProps, handleTree } from '@/utils/tree'

defineOptions({ name: 'HrRecruitment' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const total = ref(0)
const list = ref<RecruitmentDemandVO[]>([])
const deptList = ref<Tree[]>([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, positionName: undefined, deptId: undefined, status: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await RecruitmentDemandApi.getPage(queryParams)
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
const handleSubmit = async (id: number) => {
  try {
    await message.confirm(t('hr.recruitment.submitAuditConfirm'))
    await RecruitmentDemandApi.submit(id)
    message.success(t('hr.recruitment.submitAuditSuccess'))
    await getList()
  } catch {}
}
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await RecruitmentDemandApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}
onMounted(async () => {
  await getList()
  deptList.value = handleTree(await DeptApi.getSimpleDeptList())
})
</script>
