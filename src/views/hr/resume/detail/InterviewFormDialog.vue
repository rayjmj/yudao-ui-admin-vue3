<template>
  <Dialog :title="isEdit ? '编辑面试记录' : '安排面试'" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="rules" label-width="100px">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="面试轮次" prop="round">
            <el-input-number v-model="formData.round" :min="1" :max="10" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="轮次名称" prop="roundName">
            <el-select v-model="formData.roundName" placeholder="请选择" class="!w-full" allow-create filterable>
              <el-option label="初试" value="初试" />
              <el-option label="复试" value="复试" />
              <el-option label="终面" value="终面" />
              <el-option label="HR面" value="HR面" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="面试时间" prop="interviewTime">
        <el-date-picker
v-model="formData.interviewTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss"
          placeholder="选择面试时间" class="!w-full" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="面试时长" prop="duration">
            <el-input-number v-model="formData.duration" :min="0" placeholder="分钟" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="面试结果" prop="result">
            <el-select v-model="formData.result" placeholder="请选择" class="!w-full">
              <el-option
v-for="dict in getIntDictOptions(DICT_TYPE.HR_INTERVIEW_RESULT)" :key="dict.value"
                :label="dict.label" :value="dict.value" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="综合评分" prop="score">
        <el-rate v-model="formData.score" show-text :texts="['差', '较差', '一般', '较好', '优秀']" />
      </el-form-item>
      <el-form-item label="面试评价" prop="evaluation">
        <el-input v-model="formData.evaluation" type="textarea" :rows="4" placeholder="请输入面试评价" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleSubmit">确认</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { InterviewApi, InterviewRecordVO } from '@/api/hr/interview'

const message = useMessage()
const dialogVisible = ref(false)
const loading = ref(false)
const isEdit = ref(false)
const formRef = ref()
const formData = ref<InterviewRecordVO>({} as InterviewRecordVO)
const rules = reactive({
  round: [{ required: true, message: '请输入面试轮次', trigger: 'blur' }],
  interviewTime: [{ required: true, message: '请选择面试时间', trigger: 'change' }]
})

const open = (resumeId: number, row?: InterviewRecordVO) => {
  dialogVisible.value = true
  isEdit.value = !!row
  if (row) {
    formData.value = { ...row }
  } else {
    formData.value = {
      resumeId,
      round: 1,
      roundName: '初试',
      interviewTime: '',
      duration: 60,
      result: 0,
      score: 0,
      evaluation: ''
    } as InterviewRecordVO
  }
}
defineExpose({ open })

const handleSubmit = async () => {
  await formRef.value.validate()
  loading.value = true
  try {
    if (isEdit.value) {
      await InterviewApi.update(formData.value)
      message.success('修改成功')
    } else {
      await InterviewApi.create(formData.value)
      message.success('面试安排成功')
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    loading.value = false
  }
}

const emit = defineEmits(['success'])
</script>
