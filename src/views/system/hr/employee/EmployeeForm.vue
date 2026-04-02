<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="700px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="关联用户ID" prop="userId">
            <el-input-number v-model="formData.userId" :min="1" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="工号" prop="employeeNo">
            <el-input v-model="formData.employeeNo" placeholder="请输入工号" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="姓名" prop="name">
            <el-input v-model="formData.name" placeholder="请输入姓名" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="性别" prop="gender">
            <el-radio-group v-model="formData.gender">
              <el-radio :value="1">男</el-radio>
              <el-radio :value="2">女</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="身份证号" prop="idCard">
            <el-input v-model="formData.idCard" placeholder="请输入身份证号" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="出生日期" prop="birthDate">
            <el-date-picker v-model="formData.birthDate" type="date" value-format="YYYY-MM-DD" class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="学历" prop="education">
            <el-select v-model="formData.education" placeholder="请选择">
              <el-option label="高中" :value="1" />
              <el-option label="大专" :value="2" />
              <el-option label="本科" :value="3" />
              <el-option label="硕士" :value="4" />
              <el-option label="博士" :value="5" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="职级" prop="jobLevel">
            <el-input-number v-model="formData.jobLevel" :min="1" class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="入职日期" prop="entryDate">
            <el-date-picker v-model="formData.entryDate" type="date" value-format="YYYY-MM-DD" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="转正日期" prop="regularizationDate">
            <el-date-picker v-model="formData.regularizationDate" type="date" value-format="YYYY-MM-DD" class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="合同开始日" prop="contractStartDate">
            <el-date-picker v-model="formData.contractStartDate" type="date" value-format="YYYY-MM-DD" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="合同到期日" prop="contractEndDate">
            <el-date-picker v-model="formData.contractEndDate" type="date" value-format="YYYY-MM-DD" class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="员工类型" prop="employeeType">
            <el-select v-model="formData.employeeType" placeholder="请选择">
              <el-option label="正式" :value="1" />
              <el-option label="试用" :value="2" />
              <el-option label="实习" :value="3" />
              <el-option label="外包" :value="4" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态" prop="status">
            <el-radio-group v-model="formData.status">
              <el-radio :value="0">在职</el-radio>
              <el-radio :value="1">离职</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="离职日期" prop="leaveDate" v-if="formData.status === 1">
        <el-date-picker v-model="formData.leaveDate" type="date" value-format="YYYY-MM-DD" class="!w-full" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="紧急联系人" prop="emergencyContact">
            <el-input v-model="formData.emergencyContact" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="紧急电话" prop="emergencyMobile">
            <el-input v-model="formData.emergencyMobile" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">确 定</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { HrEmployeeApi, HrEmployeeVO } from '@/api/system/hr/employee'

defineOptions({ name: 'EmployeeForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<HrEmployeeVO>>({})
const formRules = reactive({
  userId: [{ required: true, message: '关联用户不能为空', trigger: 'blur' }],
  employeeNo: [{ required: true, message: '工号不能为空', trigger: 'blur' }],
  name: [{ required: true, message: '姓名不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增员工档案' : '编辑员工档案'
  formType.value = type
  formData.value = { status: 0, employeeType: 1 }
  if (id) {
    formLoading.value = true
    try { formData.value = await HrEmployeeApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await HrEmployeeApi.create(formData.value as HrEmployeeVO)
      message.success(t('common.createSuccess'))
    } else {
      await HrEmployeeApi.update(formData.value as HrEmployeeVO)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}
</script>
