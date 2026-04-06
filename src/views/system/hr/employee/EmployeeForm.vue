<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="700px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.employee.userId')" prop="userId">
            <GenericRemoteIdSelect
              v-model="formData.userId"
              :placeholder="t('hr.employee.userSearchPlaceholder')"
              :build-params="(kw) => ({ keyword: kw || undefined })"
              :load-page="UserApi.getUserPage"
              :load-one="UserApi.getUser"
              :label-formatter="(u) => `${u.nickname}（${u.username} #${u.id}）`"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('hr.employee.employeeNo')" prop="employeeNo">
            <el-input v-model="formData.employeeNo" :placeholder="t('hr.employee.employeeNoPlaceholder')" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.employee.name')" prop="name">
            <el-input v-model="formData.name" :placeholder="t('hr.employee.namePlaceholder')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('hr.employee.gender')" prop="gender">
            <el-radio-group v-model="formData.gender">
              <el-radio :value="1">{{ t('hr.employee.male') }}</el-radio>
              <el-radio :value="2">{{ t('hr.employee.female') }}</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.employee.idCard')" prop="idCard">
            <el-input v-model="formData.idCard" :placeholder="t('hr.employee.idCardPlaceholder')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('hr.employee.birthDate')" prop="birthDate">
            <el-date-picker v-model="formData.birthDate" type="date" value-format="YYYY-MM-DD" class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.employee.education')" prop="education">
            <el-select v-model="formData.education" :placeholder="t('common.selectText')">
              <el-option v-for="dict in getIntDictOptions(DICT_TYPE.HR_EMPLOYEE_EDUCATION)" :key="dict.value" :label="dict.label" :value="dict.value" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('hr.employee.jobLevel')" prop="jobLevel">
            <el-input-number v-model="formData.jobLevel" :min="1" class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.employee.entryDate')" prop="entryDate">
            <el-date-picker v-model="formData.entryDate" type="date" value-format="YYYY-MM-DD" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('hr.employee.regularizationDate')" prop="regularizationDate">
            <el-date-picker v-model="formData.regularizationDate" type="date" value-format="YYYY-MM-DD" class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.employee.contractStartDate')" prop="contractStartDate">
            <el-date-picker v-model="formData.contractStartDate" type="date" value-format="YYYY-MM-DD" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('hr.employee.contractEndDateLabel')" prop="contractEndDate">
            <el-date-picker v-model="formData.contractEndDate" type="date" value-format="YYYY-MM-DD" class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.employee.employeeType')" prop="employeeType">
            <el-select v-model="formData.employeeType" :placeholder="t('common.selectText')">
              <el-option v-for="dict in getIntDictOptions(DICT_TYPE.HR_EMPLOYEE_TYPE)" :key="dict.value" :label="dict.label" :value="dict.value" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('common.status')" prop="status">
            <el-radio-group v-model="formData.status">
              <el-radio :value="0">{{ t('hr.employee.statusActive') }}</el-radio>
              <el-radio :value="1">{{ t('hr.employee.statusLeft') }}</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('hr.employee.leaveDate')" prop="leaveDate" v-if="formData.status === 1">
        <el-date-picker v-model="formData.leaveDate" type="date" value-format="YYYY-MM-DD" class="!w-full" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.employee.emergencyContact')" prop="emergencyContact">
            <el-input v-model="formData.emergencyContact" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('hr.employee.emergencyMobile')" prop="emergencyMobile">
            <el-input v-model="formData.emergencyMobile" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">{{ t('common.ok') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { HrEmployeeApi, HrEmployeeVO } from '@/api/system/hr/employee'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import * as UserApi from '@/api/system/user'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

defineOptions({ name: 'EmployeeForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<HrEmployeeVO>>({})
const formRules = reactive({
  userId: [{ required: true, message: t('hr.employee.form.userIdRequired'), trigger: 'blur' }],
  employeeNo: [{ required: true, message: t('hr.employee.form.employeeNoRequired'), trigger: 'blur' }],
  name: [{ required: true, message: t('hr.employee.form.nameRequired'), trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? t('hr.employee.form.createTitle') : t('hr.employee.form.editTitle')
  formType.value = type
  formData.value = { status: 0, employeeType: 1 }
  if (id) {
    formLoading.value = true
    try {
      formData.value = await HrEmployeeApi.get(id)
    } finally {
      formLoading.value = false
    }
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
