<template>
  <div>
    <div class="flex justify-end mb-12px">
      <el-button type="primary" size="small" @click="handleAdd" v-hasPermi="['hr:interview:create']">
        <Icon icon="ep:plus" class="mr-5px" />{{ t('hr.resume.detail.scheduleInterview') }}
      </el-button>
    </div>
    <el-empty v-if="list.length === 0" :description="t('hr.resume.detail.noInterview')" />
    <el-table v-else :data="list" :stripe="true">
      <el-table-column :label="t('hr.resume.interview.round')" align="center" prop="round" width="70">
        <template #default="{ row }">{{ t('hr.resume.interview.roundPrefix') }}{{ row.round }}{{ t('hr.resume.interview.roundSuffix') }}</template>
      </el-table-column>
      <el-table-column :label="t('hr.resume.interview.roundName')" align="center" prop="roundName" min-width="100" />
      <el-table-column :label="t('hr.resume.interview.interviewTime')" align="center" prop="interviewTime" min-width="160" />
      <el-table-column :label="t('hr.resume.interview.duration')" align="center" prop="duration" width="100" />
      <el-table-column :label="t('hr.resume.interview.result')" align="center" prop="result" width="90">
        <template #default="{ row }">
          <dict-tag :type="DICT_TYPE.HR_INTERVIEW_RESULT" :value="row.result" />
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.resume.interview.score')" align="center" prop="score" width="80">
        <template #default="{ row }">
          <el-rate v-if="row.score" v-model="row.score" disabled show-score text-color="#ff9900" />
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.resume.interview.evaluation')" align="center" prop="evaluation" min-width="200" show-overflow-tooltip />
      <el-table-column :label="t('common.operate')" align="center" width="120">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleEdit(row)" v-hasPermi="['hr:interview:update']">{{ t('action.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(row.id)" v-hasPermi="['hr:interview:delete']">{{ t('action.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <InterviewFormDialog ref="formDialogRef" @success="fetchList" />
  </div>
</template>

<script setup lang="ts">
import { DICT_TYPE } from '@/utils/dict'
import { InterviewApi, InterviewRecordVO } from '@/api/hr/interview'
import InterviewFormDialog from './InterviewFormDialog.vue'

const { t } = useI18n()
const props = defineProps<{ resumeId: number }>()
const message = useMessage()
const list = ref<InterviewRecordVO[]>([])

const fetchList = async () => {
  if (!props.resumeId) return
  try {
    list.value = await InterviewApi.getListByResumeId(props.resumeId)
  } catch {}
}

const formDialogRef = ref()
const handleAdd = () => formDialogRef.value.open(props.resumeId)
const handleEdit = (row: InterviewRecordVO) => formDialogRef.value.open(props.resumeId, row)

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await InterviewApi.delete(id)
    message.success(t('common.delSuccess'))
    await fetchList()
  } catch {}
}

watch(() => props.resumeId, () => fetchList(), { immediate: true })
</script>
