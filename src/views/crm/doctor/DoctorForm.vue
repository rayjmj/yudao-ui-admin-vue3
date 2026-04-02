<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item label="所属客户" prop="customerId">
        <el-select v-model="formData.customerId" placeholder="请选择客户" filterable class="!w-1/1" @change="handleCustomerChange">
          <el-option v-for="c in customerList" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="所属科室" prop="departmentId">
        <el-select v-model="formData.departmentId" placeholder="请选择科室" filterable clearable class="!w-1/1">
          <el-option v-for="d in departmentList" :key="d.id" :label="d.name" :value="d.id" />
        </el-select>
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="医师姓名" prop="name">
            <el-input v-model="formData.name" placeholder="请输入医师姓名" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="职称" prop="title">
            <el-input v-model="formData.title" placeholder="请输入职称" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="专业方向" prop="specialty">
            <el-input v-model="formData.specialty" placeholder="请输入专业方向" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="KOL级别" prop="kolLevel">
            <el-select v-model="formData.kolLevel" placeholder="请选择" class="!w-1/1">
              <el-option label="国家级" :value="1" />
              <el-option label="省级" :value="2" />
              <el-option label="区域级" :value="3" />
              <el-option label="普通" :value="4" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="培训认证" prop="trainingCertified">
        <el-switch v-model="formData.trainingCertified" active-text="已认证" inactive-text="未认证" />
      </el-form-item>
      <el-form-item label="学术信息" prop="academicInfo">
        <el-input type="textarea" v-model="formData.academicInfo" placeholder="请输入学术信息" />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input type="textarea" v-model="formData.remark" placeholder="请输入备注" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { DoctorApi, DoctorVO } from '@/api/crm/doctor'
import { CustomerDepartmentApi } from '@/api/crm/customerDepartment'
import * as CustomerApi from '@/api/crm/customer'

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
const customerList = ref<any[]>([])
const departmentList = ref<any[]>([])

const handleCustomerChange = async (customerId: number) => {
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
  try { customerList.value = await CustomerApi.getCustomerSimpleList() } catch {}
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
