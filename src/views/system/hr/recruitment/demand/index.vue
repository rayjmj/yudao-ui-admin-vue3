<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('hr.recruitment.positionName')" prop="positionName">
        <el-input v-model="queryParams.positionName" :placeholder="t('hr.recruitment.inputPlaceholder')" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('hr.recruitment.selectPlaceholder')" clearable class="!w-240px">
          <el-option :label="t('hr.recruitment.statusDraft')" :value="0" />
          <el-option :label="t('hr.recruitment.statusApproving')" :value="1" />
          <el-option :label="t('hr.recruitment.statusRecruiting')" :value="2" />
          <el-option :label="t('hr.recruitment.statusCompleted')" :value="3" />
        </el-select>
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
    <el-table v-loading="loading" :data="list" :stripe="true" table-layout="auto">
      <el-table-column label="ID" align="center" prop="id" min-width="72" />
      <el-table-column :label="t('hr.recruitment.positionName')" align="center" prop="positionName" min-width="200" show-overflow-tooltip />
      <el-table-column :label="t('hr.recruitment.count')" align="center" prop="count" min-width="100" />
      <el-table-column :label="t('hr.recruitment.deadline')" align="center" prop="deadline" min-width="120" />
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="120">
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="info">{{ t('hr.recruitment.statusDraft') }}</el-tag>
          <el-tag v-else-if="row.status === 1" type="warning">{{ t('hr.recruitment.statusApproving') }}</el-tag>
          <el-tag v-else-if="row.status === 2">{{ t('hr.recruitment.statusRecruiting') }}</el-tag>
          <el-tag v-else type="success">{{ t('hr.recruitment.statusCompleted') }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="170" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['system:hr-recruitment:update']">{{ t('action.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['system:hr-recruitment:delete']">{{ t('action.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <DemandForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { RecruitmentDemandApi, RecruitmentDemandVO } from '@/api/system/hr/recruitment'
import DemandForm from './DemandForm.vue'

defineOptions({ name: 'SystemHrRecruitmentDemand' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const total = ref(0)
const list = ref<RecruitmentDemandVO[]>([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, positionName: undefined, deptId: undefined, status: undefined })

const getList = async () => { loading.value = true; try { const data = await RecruitmentDemandApi.getPage(queryParams); list.value = data.list; total.value = data.total } catch {} finally { loading.value = false } }
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryParams.positionName = undefined; queryParams.deptId = undefined; queryParams.status = undefined; handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => { try { await message.delConfirm(); await RecruitmentDemandApi.delete(id); message.success(t('common.delSuccess')); await getList() } catch {} }
onMounted(() => getList())
</script>
