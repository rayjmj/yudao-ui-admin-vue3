<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item label="岗位名称" prop="positionName">
        <el-input v-model="formData.positionName" placeholder="请输入岗位名称" />
      </el-form-item>
      <el-form-item label="部门" prop="deptId">
        <el-tree-select
          v-model="formData.deptId"
          :data="deptList"
          :props="defaultProps"
          check-strictly
          node-key="id"
          placeholder="请选择部门"
          class="!w-full"
        />
      </el-form-item>
      <el-form-item label="招聘人数" prop="count">
        <el-input-number v-model="formData.count" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item label="岗位要求" prop="requirements">
        <el-input v-model="formData.requirements" type="textarea" :rows="3" />
      </el-form-item>
      <el-form-item label="截止日期" prop="deadline">
        <el-date-picker v-model="formData.deadline" type="date" value-format="YYYY-MM-DD" class="!w-full" />
      </el-form-item>
      <el-form-item label="招聘负责人" prop="recruiterId">
        <el-select v-model="formData.recruiterId" filterable placeholder="请选择负责人" class="!w-full">
          <el-option v-for="item in userList" :key="item.id" :label="item.nickname" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="formData.status" placeholder="请选择">
          <el-option label="草稿" :value="0" />
          <el-option label="审批中" :value="1" />
          <el-option label="招聘中" :value="2" />
          <el-option label="已完成" :value="3" />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">确 定</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { RecruitmentDemandApi, RecruitmentDemandVO } from '@/api/system/hr/recruitment'
import * as DeptApi from '@/api/system/dept'
import * as UserApi from '@/api/system/user'
import { UserVO } from '@/api/system/user'
import { defaultProps, handleTree } from '@/utils/tree'

defineOptions({ name: 'DemandForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<RecruitmentDemandVO>>({})
const formRules = reactive({ positionName: [{ required: true, message: '岗位名称不能为空', trigger: 'blur' }] })
const formRef = ref()
const deptList = ref<Tree[]>([])
const userList = ref<UserVO[]>([])

const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = type === 'create' ? '新增招聘需求' : '编辑招聘需求'; formType.value = type
  formData.value = { status: 0, count: 1 }
  deptList.value = handleTree(await DeptApi.getSimpleDeptList())
  userList.value = await UserApi.getSimpleUserList()
  if (id) { formLoading.value = true; try { formData.value = await RecruitmentDemandApi.get(id) } finally { formLoading.value = false } }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate(); formLoading.value = true
  try {
    if (formType.value === 'create') { await RecruitmentDemandApi.create(formData.value as RecruitmentDemandVO); message.success(t('common.createSuccess')) }
    else { await RecruitmentDemandApi.update(formData.value as RecruitmentDemandVO); message.success(t('common.updateSuccess')) }
    dialogVisible.value = false; emit('success')
  } finally { formLoading.value = false }
}
</script>
