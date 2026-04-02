<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="120px" v-loading="formLoading">
      <el-form-item label="薪资月份" prop="salaryMonth">
        <el-input v-model="formData.salaryMonth" placeholder="如：2026-03" />
      </el-form-item>
      <el-form-item label="部门ID">
        <el-input-number v-model="formData.deptId" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item label="应发人数">
        <el-input-number v-model="formData.totalEmployees" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item label="应发合计">
        <el-input-number v-model="formData.totalGross" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item label="扣款合计">
        <el-input-number v-model="formData.totalDeduction" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item label="实发合计">
        <el-input-number v-model="formData.totalNet" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item label="单位承担合计">
        <el-input-number v-model="formData.totalCompanyCost" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="formData.status" placeholder="请选择">
          <el-option label="计算中" :value="0" />
          <el-option label="待审核" :value="1" />
          <el-option label="已审核" :value="2" />
          <el-option label="已发放" :value="3" />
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
import { SalaryRecordApi, SalaryRecordVO } from '@/api/system/hr/salary'
defineOptions({ name: 'RecordForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<SalaryRecordVO>>({})
const formRules = reactive({ salaryMonth: [{ required: true, message: '薪资月份不能为空', trigger: 'blur' }] })
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = type === 'create' ? '新增月度薪资' : '编辑月度薪资'; formType.value = type
  formData.value = { status: 0, totalEmployees: 0, totalGross: 0, totalDeduction: 0, totalNet: 0, totalCompanyCost: 0 }
  if (id) { formLoading.value = true; try { formData.value = await SalaryRecordApi.get(id) } finally { formLoading.value = false } }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate(); formLoading.value = true
  try {
    if (formType.value === 'create') { await SalaryRecordApi.create(formData.value as SalaryRecordVO); message.success(t('common.createSuccess')) }
    else { await SalaryRecordApi.update(formData.value as SalaryRecordVO); message.success(t('common.updateSuccess')) }
    dialogVisible.value = false; emit('success')
  } finally { formLoading.value = false }
}
</script>
