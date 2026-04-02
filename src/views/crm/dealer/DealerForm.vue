<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px" v-loading="formLoading">
      <el-form-item label="经销商名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入经销商名称" />
      </el-form-item>
      <el-form-item label="经销商编号" prop="dealerNo">
        <el-input v-model="formData.dealerNo" placeholder="请输入经销商编号" />
      </el-form-item>
      <el-form-item label="级别" prop="level">
        <el-radio-group v-model="formData.level">
          <el-radio :value="1">总代</el-radio>
          <el-radio :value="2">省代</el-radio>
          <el-radio :value="3">市代</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="上级经销商" prop="parentId">
        <el-select v-model="formData.parentId" placeholder="请选择上级经销商" filterable clearable class="!w-1/1">
          <el-option v-for="d in dealerList" :key="d.id" :label="d.name" :value="d.id" />
        </el-select>
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="联系人" prop="contactPerson">
            <el-input v-model="formData.contactPerson" placeholder="请输入联系人" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="手机" prop="mobile">
            <el-input v-model="formData.mobile" placeholder="请输入手机" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="许可证号" prop="licenseNo">
            <el-input v-model="formData.licenseNo" placeholder="请输入经营许可证号" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="许可证到期" prop="licenseExpireDate">
            <el-date-picker v-model="formData.licenseExpireDate" type="date" value-format="YYYY-MM-DD" placeholder="请选择" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="授权区域" prop="regionIds">
        <el-input v-model="formData.regionIds" placeholder="请输入授权区域（JSON数组）" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio :value="0">正常</el-radio>
          <el-radio :value="1">冻结</el-radio>
          <el-radio :value="2">终止</el-radio>
        </el-radio-group>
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
import { DealerApi, DealerVO } from '@/api/crm/dealer'

defineOptions({ name: 'DealerForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, name: undefined, dealerNo: undefined, level: 1, parentId: undefined,
  regionIds: undefined, contactPerson: undefined, mobile: undefined,
  licenseNo: undefined, licenseExpireDate: undefined, status: 0, remark: undefined
})
const formRules = reactive({
  name: [{ required: true, message: '经销商名称不能为空', trigger: 'blur' }],
  dealerNo: [{ required: true, message: '经销商编号不能为空', trigger: 'blur' }],
  level: [{ required: true, message: '级别不能为空', trigger: 'change' }]
})
const formRef = ref()
const dealerList = ref<any[]>([])

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  try { dealerList.value = await DealerApi.getDealerSimpleList() } catch {}
  if (id) {
    formLoading.value = true
    try { formData.value = await DealerApi.getDealer(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as DealerVO
    if (formType.value === 'create') {
      await DealerApi.createDealer(data)
      message.success(t('common.createSuccess'))
    } else {
      await DealerApi.updateDealer(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, name: undefined, dealerNo: undefined, level: 1, parentId: undefined,
    regionIds: undefined, contactPerson: undefined, mobile: undefined,
    licenseNo: undefined, licenseExpireDate: undefined, status: 0, remark: undefined
  }
  formRef.value?.resetFields()
}
</script>
