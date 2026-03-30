<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item label="上级科目" prop="parentId">
        <el-tree-select v-model="formData.parentId" :data="accountTree"
          :props="{ label: 'accountName', value: 'id', children: 'children' }"
          placeholder="请选择上级科目（根科目留空）" clearable check-strictly default-expand-all class="!w-full" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="科目编码" prop="accountCode">
            <el-input v-model="formData.accountCode" placeholder="请输入科目编码，如1001" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="科目名称" prop="accountName">
            <el-input v-model="formData.accountName" placeholder="请输入科目名称" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="根类型" prop="rootType">
            <el-select v-model="formData.rootType" placeholder="请选择根类型" class="!w-full">
              <el-option label="资产" :value="1" />
              <el-option label="负债" :value="2" />
              <el-option label="共同" :value="3" />
              <el-option label="权益" :value="4" />
              <el-option label="成本" :value="5" />
              <el-option label="损益" :value="6" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="余额方向" prop="balanceDirection">
            <el-radio-group v-model="formData.balanceDirection">
              <el-radio :value="1">借</el-radio>
              <el-radio :value="2">贷</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="是否科目组" prop="isGroup">
            <el-radio-group v-model="formData.isGroup">
              <el-radio :value="true">是（汇总科目，不可记账）</el-radio>
              <el-radio :value="false">否（明细科目，可记账）</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="排序" prop="sort">
            <el-input-number v-model="formData.sort" :min="0" controls-position="right" class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)" :key="dict.value" :value="dict.value">
            {{ dict.label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" type="textarea" placeholder="请输入备注" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { handleTree } from '@/utils/tree'
import { ChartOfAccountApi, ChartOfAccountVO } from '@/api/erp/finance/chartofaccount'

defineOptions({ name: 'ChartOfAccountForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const accountTree = ref([])
const formData = ref({
  id: undefined as any,
  parentId: undefined as any,
  accountCode: undefined as any,
  accountName: undefined as any,
  rootType: undefined as any,
  balanceDirection: 1,
  isGroup: false,
  sort: 0,
  status: 0,
  remark: undefined as any
})
const formRules = reactive({
  accountCode: [{ required: true, message: '科目编码不能为空', trigger: 'blur' }],
  accountName: [{ required: true, message: '科目名称不能为空', trigger: 'blur' }],
  rootType: [{ required: true, message: '根类型不能为空', trigger: 'change' }],
  balanceDirection: [{ required: true, message: '余额方向不能为空', trigger: 'change' }]
})
const formRef = ref()

/** 打开弹窗（支持从"添加子科目"传入parentId） */
const open = async (type: string, id?: number, parentId?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  const data = await ChartOfAccountApi.getChartOfAccountList({})
  accountTree.value = handleTree(data, 'id', 'parentId')
  if (id) {
    formLoading.value = true
    try { formData.value = await ChartOfAccountApi.getChartOfAccount(id) } finally { formLoading.value = false }
  } else if (parentId) {
    // "添加子科目"模式：自动设置父科目，并继承根类型和余额方向
    formData.value.parentId = parentId
    const parent = data.find((item: any) => item.id === parentId)
    if (parent) {
      formData.value.rootType = parent.rootType
      formData.value.balanceDirection = parent.balanceDirection
    }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const reqData = formData.value as unknown as ChartOfAccountVO
    if (formType.value === 'create') {
      await ChartOfAccountApi.createChartOfAccount(reqData)
      message.success(t('common.createSuccess'))
    } else {
      await ChartOfAccountApi.updateChartOfAccount(reqData)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, parentId: undefined, accountCode: undefined, accountName: undefined,
    rootType: undefined, balanceDirection: 1, isGroup: false, sort: 0, status: 0, remark: undefined
  }
  formRef.value?.resetFields()
}
</script>
