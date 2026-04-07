<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="800px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('erp.quality.template.name')" prop="name">
            <el-input v-model="formData.name" :placeholder="t('erp.quality.template.namePlaceholder')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('erp.quality.template.inspectionType')" prop="inspectionType">
            <el-select v-model="formData.inspectionType" :placeholder="t('common.selectText')" class="!w-1/1">
              <el-option :label="t('erp.quality.template.typeIQC')" :value="1" />
              <el-option :label="t('erp.quality.template.typeOQC')" :value="2" />
              <el-option :label="t('erp.quality.template.typeProcess')" :value="3" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('erp.quality.template.relatedProduct')" prop="productId">
            <GenericRemoteIdSelect
              v-model="formData.productId"
              class="!w-1/1"
              :placeholder="t('erp.quality.template.productPlaceholder')"
              :build-params="(kw) => ({ name: kw || undefined })"
              :load-page="ProductApi.getProductPage"
              :load-one="ProductApi.getProduct"
              :label-formatter="(p) => (p.barCode ? `${p.name}（${p.barCode}）` : p.name)"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('common.status')" prop="status">
            <el-radio-group v-model="formData.status">
              <el-radio :value="0">{{ t('erp.quality.template.enabled') }}</el-radio>
              <el-radio :value="1">{{ t('erp.quality.template.disabled') }}</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <!-- 检验项管理 -->
      <el-divider content-position="left">{{ t('erp.quality.template.inspectionItems') }}</el-divider>
      <el-row class="mb-10px">
        <el-button type="primary" plain size="small" @click="addItem">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('erp.quality.template.addItem') }}
        </el-button>
      </el-row>
      <el-table :data="formData.items" border table-layout="auto">
        <el-table-column :label="t('erp.quality.template.index')" type="index" min-width="60" align="center" />
        <el-table-column :label="t('erp.quality.template.itemName')" min-width="150">
          <template #default="{ row }">
            <el-input v-model="row.itemName" :placeholder="t('common.inputText')" />
          </template>
        </el-table-column>
        <el-table-column :label="t('erp.quality.template.standard')" min-width="150">
          <template #default="{ row }">
            <el-input v-model="row.standard" :placeholder="t('common.inputText')" />
          </template>
        </el-table-column>
        <el-table-column :label="t('erp.quality.template.method')" min-width="120">
          <template #default="{ row }">
            <el-input v-model="row.method" :placeholder="t('common.inputText')" />
          </template>
        </el-table-column>
        <el-table-column :label="t('erp.quality.template.isRequired')" min-width="80" align="center">
          <template #default="{ row }">
            <el-switch v-model="row.isRequired" />
          </template>
        </el-table-column>
        <el-table-column :label="t('common.sort')" min-width="80" align="center">
          <template #default="{ row }">
            <el-input-number v-model="row.sort" :min="0" controls-position="right" size="small" class="!w-1/1" />
          </template>
        </el-table-column>
        <el-table-column :label="t('common.operate')" min-width="70" align="center">
          <template #default="{ $index }">
            <el-button link type="danger" @click="removeItem($index)">{{ t('action.delete') }}</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">{{ t('erp.quality.template.confirm') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('erp.quality.template.cancel') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { QualityTemplateApi, QualityTemplateVO } from '@/api/erp/quality/template'
import { ProductApi } from '@/api/erp/product/product'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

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
  name: [{ required: true, message: t('erp.quality.template.form.nameRequired'), trigger: 'blur' }],
  inspectionType: [{ required: true, message: t('erp.quality.template.form.inspectionTypeRequired'), trigger: 'change' }]
})
const formRef = ref()
const addItem = () => {
  formData.value.items.push({ itemName: '', standard: '', method: '', isRequired: true, sort: formData.value.items.length })
}
const removeItem = (index: number) => { formData.value.items.splice(index, 1) }

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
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
