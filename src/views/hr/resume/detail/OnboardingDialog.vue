<template>
  <Dialog title="确认入职 - 提交审批" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="rules" label-width="100px">
      <el-form-item label="候选人">
        <el-input :model-value="resume.name" disabled />
      </el-form-item>
      <el-form-item label="入职日期" prop="entryDate">
        <el-date-picker
v-model="formData.entryDate" type="date" value-format="YYYY-MM-DD"
          placeholder="选择入职日期" class="!w-full" />
      </el-form-item>
      <el-form-item label="入职部门" prop="deptId">
        <el-tree-select
v-model="formData.deptId" :data="deptList"
          :props="{ label: 'name', value: 'id', children: 'children' }"
          check-strictly node-key="id" placeholder="选择部门" class="!w-full" />
      </el-form-item>
      <el-form-item label="入职岗位" prop="postId">
        <el-select v-model="formData.postId" placeholder="选择岗位" class="!w-full" clearable>
          <el-option v-for="post in postList" :key="post.id" :label="post.name" :value="post.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="薪资(元/月)" prop="salary">
        <el-input-number v-model="formData.salary" :min="0" controls-position="right" class="!w-full" />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" type="textarea" :rows="3" placeholder="请输入备注" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleSubmit">提交审批</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { OnboardingApi, OnboardingVO } from '@/api/hr/onboarding'
import * as DeptApi from '@/api/system/dept'
import * as PostApi from '@/api/system/post'
import type { ResumeVO } from '@/api/hr/resume'

const props = defineProps<{ resume: ResumeVO }>()
const message = useMessage()
const dialogVisible = ref(false)
const loading = ref(false)
const formRef = ref()
const deptList = ref<any[]>([])
const postList = ref<any[]>([])

const formData = ref<OnboardingVO>({
  resumeId: 0,
  name: '',
  deptId: undefined as any,
  postId: undefined as any,
  entryDate: '',
  salary: undefined as any,
  remark: ''
})

const rules = reactive({
  entryDate: [{ required: true, message: '请选择入职日期', trigger: 'change' }],
  deptId: [{ required: true, message: '请选择入职部门', trigger: 'change' }]
})

const open = async () => {
  dialogVisible.value = true
  formData.value = {
    resumeId: props.resume.id,
    name: props.resume.name,
    deptId: undefined as any,
    postId: undefined as any,
    entryDate: '',
    salary: props.resume.expectedSalaryMin || undefined,
    remark: ''
  }
  // 加载部门和岗位列表
  try {
    deptList.value = await DeptApi.getSimpleDeptList()
  } catch {}
  try {
    postList.value = await PostApi.getSimplePostList()
  } catch {}
}
defineExpose({ open })

const handleSubmit = async () => {
  await formRef.value.validate()
  loading.value = true
  try {
    // 1. 创建入职审批单
    const onboardingId = await OnboardingApi.create(formData.value)
    // 2. 发起 BPM 审批
    await OnboardingApi.submit(onboardingId)
    message.success('入职审批已提交，等待审批')
    dialogVisible.value = false
    emit('success')
  } finally {
    loading.value = false
  }
}

const emit = defineEmits(['success'])
</script>
