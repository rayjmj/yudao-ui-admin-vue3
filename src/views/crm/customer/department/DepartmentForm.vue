<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item label="客户" prop="customerId">
        <el-select v-model="formData.customerId" placeholder="请选择客户" filterable class="!w-1/1">
          <el-option v-for="c in customerList" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="科室名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入科室名称" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="联系人" prop="contactPerson">
            <el-input v-model="formData.contactPerson" placeholder="请输入联系人" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="联系电话" prop="contactMobile">
            <el-input v-model="formData.contactMobile" placeholder="请输入联系电话" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="已安装设备" prop="installedDevices">
        <el-input type="textarea" v-model="formData.installedDevices" placeholder="请输入已安装设备信息" />
      </el-form-item>
      <el-form-item label="竞品信息" prop="competitorInfo">
        <el-input type="textarea" v-model="formData.competitorInfo" placeholder="请输入竞品信息" />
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
import { CustomerDepartmentApi, CustomerDepartmentVO } from '@/api/crm/customerDepartment'
import * as CustomerApi from '@/api/crm/customer'

defineOptions({ name: 'DepartmentForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, customerId: undefined, name: undefined,
  contactPerson: undefined, contactMobile: undefined,
  installedDevices: undefined, competitorInfo: undefined, remark: undefined
})
const formRules = reactive({
  customerId: [{ required: true, message: '客户不能为空', trigger: 'change' }],
  name: [{ required: true, message: '科室名称不能为空', trigger: 'blur' }]
})
const formRef = ref()
const customerList = ref<any[]>([])

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  try { customerList.value = await CustomerApi.getCustomerSimpleList() } catch {}
  if (id) {
    formLoading.value = true
    try { formData.value = await CustomerDepartmentApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as CustomerDepartmentVO
    if (formType.value === 'create') {
      await CustomerDepartmentApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await CustomerDepartmentApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, customerId: undefined, name: undefined,
    contactPerson: undefined, contactMobile: undefined,
    installedDevices: undefined, competitorInfo: undefined, remark: undefined
  }
  formRef.value?.resetFields()
}
</script>
