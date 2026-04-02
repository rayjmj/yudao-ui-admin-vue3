<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item label="资产名称" prop="assetName">
        <el-input v-model="formData.assetName" placeholder="请输入资产名称" />
      </el-form-item>
      <el-form-item label="资产编号" prop="assetNo">
        <el-input v-model="formData.assetNo" placeholder="自动生成或手动输入" />
      </el-form-item>
      <el-form-item label="资产类别" prop="category">
        <el-select v-model="formData.category" placeholder="请选择">
          <el-option label="电子设备" :value="1" />
          <el-option label="办公家具" :value="2" />
          <el-option label="车辆" :value="3" />
          <el-option label="其他" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item label="原值" prop="originalValue">
        <el-input-number v-model="formData.originalValue" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item label="净值" prop="netValue">
        <el-input-number v-model="formData.netValue" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item label="购置日期" prop="purchaseDate">
        <el-date-picker v-model="formData.purchaseDate" type="date" value-format="YYYY-MM-DD" class="!w-full" />
      </el-form-item>
      <el-form-item label="使用年限" prop="usefulLife">
        <el-input-number v-model="formData.usefulLife" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item label="保管人ID" prop="custodianId">
        <el-input-number v-model="formData.custodianId" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item label="存放地点" prop="location">
        <el-input v-model="formData.location" placeholder="请输入存放地点" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="formData.status" placeholder="请选择">
          <el-option label="在用" :value="0" />
          <el-option label="闲置" :value="1" />
          <el-option label="报废" :value="2" />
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
import { FixedAssetApi, FixedAssetVO } from '@/api/system/oa/asset'
defineOptions({ name: 'AssetForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<FixedAssetVO>>({})
const formRules = reactive({ assetName: [{ required: true, message: '资产名称不能为空', trigger: 'blur' }] })
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = type === 'create' ? '新增固定资产' : '编辑固定资产'; formType.value = type
  formData.value = { status: 0, originalValue: 0, netValue: 0 }
  if (id) { formLoading.value = true; try { formData.value = await FixedAssetApi.get(id) } finally { formLoading.value = false } }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate(); formLoading.value = true
  try {
    if (formType.value === 'create') { await FixedAssetApi.create(formData.value as FixedAssetVO); message.success(t('common.createSuccess')) }
    else { await FixedAssetApi.update(formData.value as FixedAssetVO); message.success(t('common.updateSuccess')) }
    dialogVisible.value = false; emit('success')
  } finally { formLoading.value = false }
}
</script>
