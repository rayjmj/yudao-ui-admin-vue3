<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="700px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="120px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.insurance.name')" prop="name">
            <el-input v-model="formData.name" :placeholder="t('hr.salary.insurance.schemePlaceholder')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.insurance.city')" prop="city">
            <el-input v-model="formData.city" :placeholder="t('hr.salary.insurance.cityExamplePlaceholder')" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.insurance.pensionCompanyRate')">
            <el-input-number v-model="formData.pensionCompanyRate" :precision="4" :min="0" :max="1" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.insurance.pensionPersonalRate')">
            <el-input-number v-model="formData.pensionPersonalRate" :precision="4" :min="0" :max="1" class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.insurance.medicalCompanyRate')">
            <el-input-number v-model="formData.medicalCompanyRate" :precision="4" :min="0" :max="1" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.insurance.medicalPersonalRate')">
            <el-input-number v-model="formData.medicalPersonalRate" :precision="4" :min="0" :max="1" class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.insurance.unemploymentCompanyRate')">
            <el-input-number v-model="formData.unemploymentCompanyRate" :precision="4" :min="0" :max="1" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.insurance.unemploymentPersonalRate')">
            <el-input-number v-model="formData.unemploymentPersonalRate" :precision="4" :min="0" :max="1" class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.insurance.injuryCompanyRate')">
            <el-input-number v-model="formData.injuryCompanyRate" :precision="4" :min="0" :max="1" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.insurance.maternityCompanyRate')">
            <el-input-number v-model="formData.maternityCompanyRate" :precision="4" :min="0" :max="1" class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.insurance.housingFundCompanyRate')">
            <el-input-number v-model="formData.housingFundCompanyRate" :precision="4" :min="0" :max="1" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.insurance.housingFundPersonalRate')">
            <el-input-number v-model="formData.housingFundPersonalRate" :precision="4" :min="0" :max="1" class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.insurance.baseMin')">
            <el-input-number v-model="formData.baseMin" :precision="2" :min="0" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('hr.salary.insurance.baseMax')">
            <el-input-number v-model="formData.baseMax" :precision="2" :min="0" class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('common.status')" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio :value="0">{{ t('hr.salary.insurance.statusEnabled') }}</el-radio>
          <el-radio :value="1">{{ t('hr.salary.insurance.statusDisabled') }}</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">{{ t('common.ok') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { SocialInsuranceSchemeApi, SocialInsuranceSchemeVO } from '@/api/system/hr/salary'
defineOptions({ name: 'InsuranceForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<SocialInsuranceSchemeVO>>({})
const formRules = computed(() => ({
  name: [{ required: true, message: t('hr.salary.insurance.nameRequired'), trigger: 'blur' }],
  city: [{ required: true, message: t('hr.salary.insurance.cityRequired'), trigger: 'blur' }]
}))
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = type === 'create' ? t('hr.salary.insurance.createTitle') : t('hr.salary.insurance.editTitle'); formType.value = type
  formData.value = { status: 0, pensionCompanyRate: 0, pensionPersonalRate: 0, medicalCompanyRate: 0, medicalPersonalRate: 0, unemploymentCompanyRate: 0, unemploymentPersonalRate: 0, injuryCompanyRate: 0, maternityCompanyRate: 0, housingFundCompanyRate: 0, housingFundPersonalRate: 0, baseMin: 0, baseMax: 0 }
  if (id) { formLoading.value = true; try { formData.value = await SocialInsuranceSchemeApi.get(id) } finally { formLoading.value = false } }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate(); formLoading.value = true
  try {
    if (formType.value === 'create') { await SocialInsuranceSchemeApi.create(formData.value as SocialInsuranceSchemeVO); message.success(t('common.createSuccess')) }
    else { await SocialInsuranceSchemeApi.update(formData.value as SocialInsuranceSchemeVO); message.success(t('common.updateSuccess')) }
    dialogVisible.value = false; emit('success')
  } finally { formLoading.value = false }
}
</script>
