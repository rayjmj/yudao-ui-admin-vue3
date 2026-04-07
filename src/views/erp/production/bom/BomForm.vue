<!-- ERP BOM 新增/修改 -->
<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="1040px">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="110px"
      v-loading="formLoading"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('erp.production.bom.form.product')" prop="productId">
            <GenericRemoteIdSelect
              v-model="formData.productId"
              class="!w-1/1"
              :placeholder="t('erp.production.bom.form.productPlaceholder')"
              :build-params="(kw) => ({ name: kw || undefined })"
              :load-page="ProductApi.getProductPage"
              :load-one="ProductApi.getProduct"
              :label-formatter="(p) => (p.barCode ? `${p.name}（${p.barCode}）` : p.name)"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('erp.production.bom.form.version')" prop="version">
            <el-input v-model="formData.version" :placeholder="t('erp.production.bom.form.versionPlaceholder')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('common.status')" prop="status">
            <el-radio-group v-model="formData.status">
              <el-radio
                v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
                :key="dict.value"
                :value="dict.value"
              >
                {{ dict.label }}
              </el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item :label="t('erp.production.bom.form.remark')" prop="remark">
            <el-input
              type="textarea"
              v-model="formData.remark"
              :rows="2"
              :placeholder="t('erp.production.bom.form.remarkPlaceholder')"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <ContentWrap>
        <div class="mb-10px">
          <el-button type="primary" plain @click="addItemRow">
            <Icon icon="ep:plus" class="mr-5px" />
            {{ t('erp.production.bom.form.addItem') }}
          </el-button>
        </div>
        <el-table :data="formData.items" border table-layout="auto">
          <el-table-column type="index" width="50" align="center" />
          <el-table-column :label="t('erp.production.bom.form.material')" min-width="220">
            <template #default="{ row }">
              <GenericRemoteIdSelect
                v-model="row.materialId"
                class="!w-1/1"
                :placeholder="t('erp.production.bom.form.materialPlaceholder')"
                :build-params="(kw) => ({ name: kw || undefined })"
                :load-page="ProductApi.getProductPage"
                :load-one="ProductApi.getProduct"
                :label-formatter="(p) => (p.barCode ? `${p.name}（${p.barCode}）` : p.name)"
              />
            </template>
          </el-table-column>
          <el-table-column :label="t('erp.production.bom.form.quantity')" width="160">
            <template #default="{ row }">
              <el-input-number
                v-model="row.quantity"
                :min="0.0001"
                :precision="4"
                controls-position="right"
                class="!w-1/1"
              />
            </template>
          </el-table-column>
          <el-table-column :label="t('erp.production.bom.form.unit')" width="160">
            <template #default="{ row }">
              <el-select
                v-model="row.unitId"
                clearable
                :placeholder="t('erp.production.bom.form.unitPlaceholder')"
                class="!w-1/1"
              >
                <el-option v-for="u in unitList" :key="u.id" :label="u.name" :value="u.id" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column :label="t('erp.production.bom.form.itemRemark')" min-width="140">
            <template #default="{ row }">
              <el-input v-model="row.remark" />
            </template>
          </el-table-column>
          <el-table-column :label="t('common.operate')" width="90" align="center" fixed="right">
            <template #default="{ $index }">
              <el-button link type="danger" @click="removeItemRow($index)">
                {{ t('action.del') }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </ContentWrap>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" :loading="formLoading" @click="submitForm">{{ t('common.ok') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ProductApi } from '@/api/erp/product/product'
import { ProductUnitApi, ProductUnitVO } from '@/api/erp/product/unit'
import { ErpBomApi, ErpBomVO } from '@/api/erp/production/bom'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'

defineOptions({ name: 'ErpBomForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formRef = ref()
const formType = ref<'create' | 'update'>('create')

const unitList = ref<ProductUnitVO[]>([])

const formData = ref<ErpBomVO>({
  productId: undefined as any,
  version: '',
  status: 0,
  remark: '',
  items: []
})

const formRules = reactive({
  productId: [{ required: true, message: () => t('erp.production.bom.form.productRequired'), trigger: 'change' }],
  version: [{ required: true, message: () => t('erp.production.bom.form.versionRequired'), trigger: 'blur' }],
  status: [{ required: true, message: () => t('erp.production.bom.form.statusRequired'), trigger: 'change' }]
})

const resetForm = () => {
  formData.value = {
    productId: undefined as any,
    version: '',
    status: 0,
    remark: '',
    items: []
  }
  formRef.value?.resetFields()
}

const addItemRow = () => {
  if (!formData.value.items) formData.value.items = []
  formData.value.items.push({
    materialId: undefined as any,
    quantity: 1,
    unitId: undefined,
    remark: ''
  })
}

const removeItemRow = (index: number) => {
  formData.value.items?.splice(index, 1)
}

const open = async (type: 'create' | 'update', id?: number) => {
  dialogVisible.value = true
  formType.value = type
  resetForm()
  if (unitList.value.length === 0) {
    unitList.value = await ProductUnitApi.getProductUnitSimpleList()
  }
  if (type === 'create') {
    dialogTitle.value = t('erp.production.bom.form.titleCreate')
    addItemRow()
  } else if (id) {
    dialogTitle.value = t('erp.production.bom.form.titleUpdate')
    formLoading.value = true
    try {
      const data = await ErpBomApi.getBom(id)
      formData.value = {
        id: data.id,
        bomNo: data.bomNo,
        productId: data.productId,
        version: data.version,
        status: data.status ?? 0,
        remark: data.remark,
        items: (data.items || []).map((it: any) => ({
          id: it.id,
          materialId: it.materialId,
          quantity: it.quantity,
          unitId: it.unitId,
          remark: it.remark
        }))
      }
      if (!formData.value.items?.length) addItemRow()
    } finally {
      formLoading.value = false
    }
  }
}

defineExpose({ open })

const emit = defineEmits(['success'])

const submitForm = async () => {
  await formRef.value?.validate()
  if (!formData.value.items?.length) {
    message.warning(t('erp.production.bom.form.itemsRequired'))
    return
  }
  for (const row of formData.value.items) {
    if (!row.materialId || row.quantity == null) {
      message.warning(t('erp.production.bom.form.itemLineInvalid'))
      return
    }
  }
  formLoading.value = true
  try {
    const payload: ErpBomVO = {
      id: formData.value.id,
      productId: formData.value.productId,
      version: formData.value.version,
      status: formData.value.status,
      remark: formData.value.remark,
      items: formData.value.items!.map((it) => ({
        materialId: it.materialId,
        quantity: it.quantity,
        unitId: it.unitId,
        remark: it.remark
      }))
    }
    if (formType.value === 'create') {
      await ErpBomApi.createBom(payload)
      message.success(t('common.createSuccess'))
    } else {
      await ErpBomApi.updateBom(payload)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}
</script>
