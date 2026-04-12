<template>
  <div>
    <div class="flex justify-end mb-12px">
      <el-button type="primary" size="small" @click="handleAdd" v-hasPermi="['hr:interview:create']">
        <Icon icon="ep:plus" class="mr-5px" />安排面试
      </el-button>
    </div>
    <el-empty v-if="list.length === 0" description="暂无面试记录" />
    <el-table v-else :data="list" :stripe="true">
      <el-table-column label="轮次" align="center" prop="round" width="70">
        <template #default="{ row }">第{{ row.round }}轮</template>
      </el-table-column>
      <el-table-column label="轮次名称" align="center" prop="roundName" min-width="100" />
      <el-table-column label="面试时间" align="center" prop="interviewTime" min-width="160" />
      <el-table-column label="时长(分钟)" align="center" prop="duration" width="100" />
      <el-table-column label="结果" align="center" prop="result" width="90">
        <template #default="{ row }">
          <dict-tag :type="DICT_TYPE.HR_INTERVIEW_RESULT" :value="row.result" />
        </template>
      </el-table-column>
      <el-table-column label="评分" align="center" prop="score" width="80">
        <template #default="{ row }">
          <el-rate v-if="row.score" v-model="row.score" disabled show-score text-color="#ff9900" />
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="评价" align="center" prop="evaluation" min-width="200" show-overflow-tooltip />
      <el-table-column label="操作" align="center" width="120">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleEdit(row)" v-hasPermi="['hr:interview:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(row.id)" v-hasPermi="['hr:interview:delete']">删除</el-button>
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
    message.success('删除成功')
    await fetchList()
  } catch {}
}

watch(() => props.resumeId, () => fetchList(), { immediate: true })
</script>
