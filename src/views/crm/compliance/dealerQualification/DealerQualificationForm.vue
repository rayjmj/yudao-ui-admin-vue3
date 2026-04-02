<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item label="经销商" prop="dealerId">
        <el-select v-model="formData.dealerId" placeholder="请选择经销商" filterable class="!w-1/1">
          <el-option v-for="d in dealerList" :key="d.id" :label="d.name" :value="d.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="资质类型" prop="qualType">
        <el-radio-group v-model="formData.qualType">
          <el-radio :value="1">营业执照</el-radio>
          <el-radio :value="2">经营许可证</el-radio>
          <el-radio :value="3">GSP证书</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="资质编号" prop="qualNo">
        <el-input v-model="formData.qualNo" placeholder="请输入资质编号" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="有效期开始" prop="validFrom">
            <el-date-picker v-model="formData.validFrom" type="date" value-format="YYYY-MM-DD" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="有效期截止" prop="validTo">
            <el-date-picker v-model="formData.validTo" type="date" value-format="YYYY-MM-DD" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="资质文件" prop="fileUrl">
        <el-input v-model="formData.fileUrl" placeholder="请输入资质文件地址" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio :value="0">有效</el-radio>
          <el-radio :value="1">即将过期</el-radio>
          <el-radio :value="2">已过期</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { DealerQualificationApi, DealerQualificationVO } from '@/api/crm/compliance/dealerQualification'
import { DealerApi } from '@/api/crm/dealer'

defineOptions({ name: 'DealerQualificationForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, dealerId: undefined, qualType: 1, qualNo: undefined,
  validFrom: undefined, validTo: undefined, fileUrl: undefined, status: 0
})
const formRules = reactive({
  dealerId: [{ required: true, message: '经销商不能为空', trigger: 'change' }],
  qualType: [{ required: true, message: '资质类型不能为空', trigger: 'change' }],
  qualNo: [{ required: true, message: '资质编号不能为空', trigger: 'blur' }]
})
const formRef = ref()
const dealerList = ref<any[]>([])

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  dealerList.value = await DealerApi.getDealerSimpleList()
  if (id) {
    formLoading.value = true
    try { formData.value = await DealerQualificationApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as DealerQualificationVO
    if (formType.value === 'create') {
      await DealerQualificationApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await DealerQualificationApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, dealerId: undefined, qualType: 1, qualNo: undefined,
    validFrom: undefined, validTo: undefined, fileUrl: undefined, status: 0
  }
  formRef.value?.resetFields()
}
</script>
