<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('crm.ui.doctor.doctor.suoShuKeHu')" prop="customerId">
        <GenericRemoteIdSelect
          v-model="formData.customerId"
          :placeholder="t('crm.ui.business.business.qingXuanZeKeHu')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="CustomerApi.getCustomerPage"
          :load-one="CustomerApi.getCustomer"
          :label-formatter="(c) => c.name"
          @update:model-value="(v) => handleCustomerChange(v)"
        />
      </el-form-item>
      <el-form-item :label="t('crm.ui.doctor.doctor.suoShuKeShi')" prop="departmentId">
        <el-select v-model="formData.departmentId" :placeholder="t('crm.ui.doctor.doctor.qingXuanZeKeShi')" filterable clearable class="!w-1/1">
          <el-option v-for="d in departmentList" :key="d.id" :label="d.name" :value="d.id" />
        </el-select>
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.doctor.doctor.yiShiXingMing')" prop="name">
            <el-input v-model="formData.name" :placeholder="t('crm.ui.doctor.doctor.qingShuRuYiShiXingMing')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.doctor.doctor.zhiCheng')" prop="title">
            <el-input v-model="formData.title" :placeholder="t('crm.ui.doctor.doctor.qingShuRuZhiCheng')" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.doctor.doctor.zhuanYeFangXiang')" prop="specialty">
            <el-input v-model="formData.specialty" :placeholder="t('crm.ui.doctor.doctor.qingShuRuZhuanYeFangXiang')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.doctor.doctor.kOL')" prop="kolLevel">
            <el-select v-model="formData.kolLevel" :placeholder="t('common.selectText')" class="!w-1/1">
              <el-option :label="t('crm.ui.doctor.doctor.guoJiaJi')" :value="1" />
              <el-option :label="t('crm.ui.doctor.doctor.shengJi')" :value="2" />
              <el-option :label="t('crm.ui.doctor.doctor.quYuJi')" :value="3" />
              <el-option :label="t('crm.ui.doctor.doctor.puTong')" :value="4" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('crm.ui.doctor.doctor.peiXunRenZheng')" prop="trainingCertified">
        <el-switch v-model="formData.trainingCertified" active-text="已认证" inactive-text="未认证" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.doctor.doctor.xueShuXinXi')" prop="academicInfo">
        <el-input type="textarea" v-model="formData.academicInfo" :placeholder="t('crm.ui.doctor.doctor.qingShuRuXueShuXinXi')" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.beiZhu')" prop="remark">
        <el-input type="textarea" v-model="formData.remark" :placeholder="t('crm.ui.business.business.qingShuRuBeiZhu')" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">{{ t('common.ok') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { DoctorApi, DoctorVO } from '@/api/crm/doctor'
import { CustomerDepartmentApi } from '@/api/crm/customerDepartment'
import * as CustomerApi from '@/api/crm/customer'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

defineOptions({ name: 'DoctorForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, customerId: undefined, departmentId: undefined, name: undefined,
  title: undefined, specialty: undefined, kolLevel: 4, academicInfo: undefined,
  trainingCertified: false, remark: undefined
})
const formRules = reactive({
  customerId: [{ required: true, message: '客户不能为空', trigger: 'change' }],
  name: [{ required: true, message: '医师姓名不能为空', trigger: 'blur' }],
  kolLevel: [{ required: true, message: 'KOL级别不能为空', trigger: 'change' }]
})
const formRef = ref()
const departmentList = ref<any[]>([])

const handleCustomerChange = async (customerId: number | undefined) => {
  formData.value.departmentId = undefined
  if (customerId) {
    try {
      const data = await CustomerDepartmentApi.getPage({ pageNo: 1, pageSize: 100, customerId })
      departmentList.value = data.list || []
    } catch { departmentList.value = [] }
  } else {
    departmentList.value = []
  }
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await DoctorApi.get(id)
      if (formData.value.customerId) await handleCustomerChange(formData.value.customerId)
    } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as DoctorVO
    if (formType.value === 'create') {
      await DoctorApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await DoctorApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, customerId: undefined, departmentId: undefined, name: undefined,
    title: undefined, specialty: undefined, kolLevel: 4, academicInfo: undefined,
    trainingCertified: false, remark: undefined
  }
  departmentList.value = []
  formRef.value?.resetFields()
}
</script>
