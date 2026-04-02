<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="700px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="120px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="员工ID" prop="employeeId">
            <el-input-number v-model="formData.employeeId" :min="1" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="薪资结构ID">
            <el-input-number v-model="formData.structureId" :min="1" class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="社保方案ID">
            <el-input-number v-model="formData.insuranceSchemeId" :min="1" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="生效日期">
            <el-date-picker v-model="formData.effectiveDate" type="date" value-format="YYYY-MM-DD" class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="基本工资">
            <el-input-number v-model="formData.baseSalary" :precision="2" :min="0" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="岗位工资">
            <el-input-number v-model="formData.postSalary" :precision="2" :min="0" class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="绩效工资基数">
            <el-input-number v-model="formData.performanceSalary" :precision="2" :min="0" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="社保缴费基数">
            <el-input-number v-model="formData.insuranceBase" :precision="2" :min="0" class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="公积金缴费基数">
            <el-input-number v-model="formData.housingFundBase" :precision="2" :min="0" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="工资卡银行">
            <el-input v-model="formData.bankName" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="工资卡账号">
        <el-input v-model="formData.bankAccount" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">确 定</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { EmployeeSalaryApi, EmployeeSalaryVO } from '@/api/system/hr/salary'
defineOptions({ name: 'EmployeeSalaryForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<EmployeeSalaryVO>>({})
const formRules = reactive({ employeeId: [{ required: true, message: '员工ID不能为空', trigger: 'blur' }] })
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = type === 'create' ? '新增员工薪资' : '编辑员工薪资'; formType.value = type
  formData.value = { baseSalary: 0, postSalary: 0, performanceSalary: 0, insuranceBase: 0, housingFundBase: 0 }
  if (id) { formLoading.value = true; try { formData.value = await EmployeeSalaryApi.get(id) } finally { formLoading.value = false } }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate(); formLoading.value = true
  try {
    if (formType.value === 'create') { await EmployeeSalaryApi.create(formData.value as EmployeeSalaryVO); message.success(t('common.createSuccess')) }
    else { await EmployeeSalaryApi.update(formData.value as EmployeeSalaryVO); message.success(t('common.updateSuccess')) }
    dialogVisible.value = false; emit('success')
  } finally { formLoading.value = false }
}
</script>
