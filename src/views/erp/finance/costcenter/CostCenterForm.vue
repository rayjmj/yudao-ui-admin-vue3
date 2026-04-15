<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('erp.ui.finance.costcenter.costCenter.shangJiZhongXin')" prop="parentId">
        <el-tree-select
          v-model="formData.parentId"
          :data="centerTree"
          :props="{ label: 'name', value: 'id', children: 'children' }"
          :placeholder="t('erp.ui.finance.costcenter.costCenter.qingXuanZeShangJiChengBenZhongXin')"
          clearable
          check-strictly
          default-expand-all
        />
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.account.account.bianMa')" prop="code">
        <el-input v-model="formData.code" :placeholder="t('erp.ui.finance.account.account.qingShuRuBianMa')" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.product.category.productCategory.mingCheng')" prop="name">
        <el-input v-model="formData.name" :placeholder="t('crm.ui.product.category.productCategory.qingShuRuMingCheng')" />
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)" :key="dict.value" :value="dict.value">{{ dict.label }}</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.beiZhu')" prop="remark">
        <el-input v-model="formData.remark" type="textarea" :placeholder="t('crm.ui.business.business.qingShuRuBeiZhu')" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">{{ t('common.ok') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { handleTree } from '@/utils/tree'
import { CostCenterApi, CostCenterVO } from '@/api/erp/finance/costcenter'

defineOptions({ name: 'CostCenterForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const centerTree = ref([])
const formData = ref({
  id: undefined, parentId: undefined, code: undefined, name: undefined, status: 0, remark: undefined
})
const formRules = reactive({
  code: [{ required: true, message: '编码不能为空', trigger: 'blur' }],
  name: [{ required: true, message: '名称不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  const data = await CostCenterApi.getCostCenterList({})
  centerTree.value = handleTree(data, 'id', 'parentId')
  if (id) {
    formLoading.value = true
    try { formData.value = await CostCenterApi.getCostCenter(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as CostCenterVO
    if (formType.value === 'create') {
      await CostCenterApi.createCostCenter(data)
      message.success(t('common.createSuccess'))
    } else {
      await CostCenterApi.updateCostCenter(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = { id: undefined, parentId: undefined, code: undefined, name: undefined, status: 0, remark: undefined }
  formRef.value?.resetFields()
}
</script>
