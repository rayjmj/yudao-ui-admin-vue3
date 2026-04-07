<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('hr.performance.score.employee')" prop="userId">
        <GenericRemoteIdSelect
          v-model="queryParams.userId"
          :placeholder="t('hr.performance.score.employeeIdPlaceholder')"
          class="!w-240px"
          :build-params="(kw) => ({ keyword: kw || undefined })"
          :load-page="UserApi.getUserPage"
          :load-one="UserApi.getUser"
          :label-formatter="(u) => `${u.nickname}（#${u.id}）`"
        />
      </el-form-item>
      <el-form-item :label="t('hr.performance.score.period')" prop="periodValue">
        <el-input v-model="queryParams.periodValue" :placeholder="t('hr.performance.score.periodValuePlaceholder')" clearable class="!w-240px" />
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('hr.performance.score.selectPlaceholder')" clearable class="!w-240px">
          <el-option :label="t('hr.performance.score.statusSelfEval')" :value="0" />
          <el-option :label="t('hr.performance.score.statusManagerEval')" :value="1" />
          <el-option :label="t('hr.performance.score.statusHrConfirm')" :value="2" />
          <el-option :label="t('hr.performance.score.statusCompleted')" :value="3" />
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
      <el-table-column :label="t('hr.performance.score.employeeId')" align="center" prop="userId" min-width="120" />
      <el-table-column :label="t('hr.performance.score.period')" align="center" prop="periodValue" min-width="120" />
      <el-table-column :label="t('hr.performance.score.totalScore')" align="center" prop="totalScore" min-width="110" />
      <el-table-column :label="t('hr.performance.score.grade')" align="center" prop="grade" min-width="90">
        <template #default="{ row }">
          <el-tag :type="row.grade === 'S' ? 'danger' : row.grade === 'A' ? 'success' : row.grade === 'B' ? '' : row.grade === 'C' ? 'warning' : 'info'">{{ row.grade }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="140">
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="info">{{ t('hr.performance.score.statusSelfEval') }}</el-tag>
          <el-tag v-else-if="row.status === 1" type="warning">{{ t('hr.performance.score.statusManagerEval') }}</el-tag>
          <el-tag v-else-if="row.status === 2">{{ t('hr.performance.score.statusHrConfirm') }}</el-tag>
          <el-tag v-else type="success">{{ t('hr.performance.score.statusCompleted') }}</el-tag>
        </template>
      </el-table-column>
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
  <ScoreForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { PerformanceScoreApi, PerformanceScoreVO } from '@/api/system/hr/performance'
import * as UserApi from '@/api/system/user'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import ScoreForm from './ScoreForm.vue'

defineOptions({ name: 'SystemHrPerformanceScore' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const total = ref(0)
const list = ref<PerformanceScoreVO[]>([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, userId: undefined, periodValue: undefined, status: undefined })

const getList = async () => { loading.value = true; try { const data = await PerformanceScoreApi.getPage(queryParams); list.value = data.list; total.value = data.total } catch {} finally { loading.value = false } }
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryParams.userId = undefined; queryParams.periodValue = undefined; queryParams.status = undefined; handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => { try { await message.delConfirm(); await PerformanceScoreApi.delete(id); message.success(t('common.delSuccess')); await getList() } catch {} }
onMounted(() => getList())
</script>
