<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="800px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="模板名称" prop="name">
            <el-input v-model="formData.name" placeholder="请输入模板名称" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="检验类型" prop="inspectionType">
            <el-select v-model="formData.inspectionType" placeholder="请选择" class="!w-1/1">
              <el-option label="IQC来料检验" :value="1" />
              <el-option label="OQC出货检验" :value="2" />
              <el-option label="过程检验" :value="3" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="关联产品" prop="productId">
            <el-select v-model="formData.productId" placeholder="请选择产品" filterable clearable class="!w-1/1">
              <el-option v-for="p in productList" :key="p.id" :label="p.name" :value="p.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态" prop="status">
            <el-radio-group v-model="formData.status">
              <el-radio :value="0">启用</el-radio>
              <el-radio :value="1">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <!-- 检验项管理 -->
      <el-divider content-position="left">检验项</el-divider>
      <el-row class="mb-10px">
        <el-button type="primary" plain size="small" @click="addItem">
          <Icon icon="ep:plus" class="mr-5px" /> 添加检验项
        </el-button>
      </el-row>
      <el-table :data="formData.items" border>
        <el-table-column label="序号" type="index" width="60" align="center" />
        <el-table-column label="检验项名称" min-width="150">
          <template #default="{ row }">
            <el-input v-model="row.itemName" placeholder="请输入" />
          </template>
        </el-table-column>
        <el-table-column label="检验标准" min-width="150">
          <template #default="{ row }">
            <el-input v-model="row.standard" placeholder="请输入" />
          </template>
        </el-table-column>
        <el-table-column label="检验方法" min-width="120">
          <template #default="{ row }">
            <el-input v-model="row.method" placeholder="请输入" />
          </template>
        </el-table-column>
        <el-table-column label="必检" width="80" align="center">
          <template #default="{ row }">
            <el-switch v-model="row.isRequired" />
          </template>
        </el-table-column>
        <el-table-column label="排序" width="80" align="center">
          <template #default="{ row }">
            <el-input-number v-model="row.sort" :min="0" controls-position="right" size="small" class="!w-1/1" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="70" align="center">
          <template #default="{ $index }">
            <el-button link type="danger" @click="removeItem($index)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { QualityTemplateApi, QualityTemplateVO } from '@/api/erp/quality/template'
import { ProductApi } from '@/api/erp/product'

defineOptions({ name: 'QualityTemplateForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, name: undefined, productId: undefined, categoryId: undefined,
  inspectionType: undefined, status: 0, items: [] as any[]
})
const formRules = reactive({
  name: [{ required: true, message: '模板名称不能为空', trigger: 'blur' }],
  inspectionType: [{ required: true, message: '检验类型不能为空', trigger: 'change' }]
})
const formRef = ref()
const productList = ref<any[]>([])

const addItem = () => {
  formData.value.items.push({ itemName: '', standard: '', method: '', isRequired: true, sort: formData.value.items.length })
}
const removeItem = (index: number) => { formData.value.items.splice(index, 1) }

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  productList.value = await ProductApi.getProductSimpleList()
  if (id) {
    formLoading.value = true
    try { formData.value = await QualityTemplateApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as QualityTemplateVO
    if (formType.value === 'create') {
      await QualityTemplateApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await QualityTemplateApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, name: undefined, productId: undefined, categoryId: undefined,
    inspectionType: undefined, status: 0, items: []
  }
  formRef.value?.resetFields()
}
</script>
