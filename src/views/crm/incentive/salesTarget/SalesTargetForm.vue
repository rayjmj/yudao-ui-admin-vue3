<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('crm.ui.incentive.salesTarget.salesTarget.lbl38d0bf')" prop="dimensionType">
        <el-select v-model="formData.dimensionType" :placeholder="t('common.selectText')" @change="onDimensionTypeChange">
          <el-option :label="t('crm.ui.incentive.salesTarget.salesTarget.lbl806d7f')" :value="1" />
          <el-option :label="t('crm.ui.incentive.salesTarget.salesTarget.lbl087555')" :value="2" />
          <el-option :label="t('crm.ui.incentive.salesTarget.salesTarget.lbl0c32a3')" :value="3" />
          <el-option :label="t('crm.ui.compliance.adverseEvent.adverseEvent.lbl6a62cc')" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item :label="dimensionLabel" prop="dimensionId" v-if="formData.dimensionType && formData.dimensionType !== 1">
        <GenericRemoteDeptIdSelect
          v-if="formData.dimensionType === 2"
          v-model="formData.dimensionId"
          :placeholder="t('crm.ui.incentive.salesTarget.salesTarget.lblbb4031')"
        />
        <GenericRemoteIdSelect
          v-else-if="formData.dimensionType === 3"
          v-model="formData.dimensionId"
          :placeholder="t('crm.ui.business.business.lbl882e62')"
          :build-params="(kw) => ({ keyword: kw || undefined })"
          :load-page="UserApi.getUserPage"
          :load-one="UserApi.getUser"
          :label-formatter="(u) => `${u.nickname}（${u.username} #${u.id}）`"
        />
        <GenericRemoteIdSelect
          v-else-if="formData.dimensionType === 4"
          v-model="formData.dimensionId"
          :placeholder="t('crm.ui.incentive.rebatePolicy.rebatePolicy.lbl516c09')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="DealerApi.getDealerPage"
          :load-one="DealerApi.getDealer"
          :label-formatter="(d) => `${d.name}（${d.dealerNo}）`"
        />
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.salesTarget.salesTarget.lble1c5ee')" prop="productLine">
        <el-select v-model="formData.productLine" :placeholder="t('common.selectText')">
          <el-option :label="t('crm.ui.incentive.salesTarget.salesTarget.lblc8f994')" :value="0" />
          <el-option :label="t('crm.ui.incentive.salesTarget.salesTarget.oK')" :value="1" />
          <el-option label="RGP" :value="2" />
          <el-option :label="t('crm.ui.incentive.salesTarget.salesTarget.lbl70b375')" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.salesTarget.salesTarget.lbl81ce34')" prop="periodType">
        <el-select v-model="formData.periodType" :placeholder="t('common.selectText')">
          <el-option :label="t('crm.ui.incentive.salesTarget.salesTarget.lbl6d25c6')" :value="1" />
          <el-option :label="t('crm.ui.incentive.salesTarget.salesTarget.lble53588')" :value="2" />
          <el-option :label="t('crm.ui.incentive.salesTarget.salesTarget.lbl1a7434')" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.commissionRecord.commissionRecord.lblf67531')" prop="periodValue">
        <el-input v-model="formData.periodValue" :placeholder="t('crm.ui.incentive.salesTarget.salesTarget.q1202603')" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.salesTarget.salesTarget.lbl472e3b')" prop="targetAmount">
        <el-input-number v-model="formData.targetAmount" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.salesTarget.salesTarget.lblcad41f')" prop="actualAmount">
        <el-input-number v-model="formData.actualAmount" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.salesTarget.salesTarget.lbl5b9507')" prop="completionRate">
        <el-input-number v-model="formData.completionRate" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.lbl1480e3')" prop="remark">
        <el-input v-model="formData.remark" type="textarea" :rows="3" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">{{ t('common.ok') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { SalesTargetApi, SalesTargetVO } from '@/api/crm/incentive'
import * as UserApi from '@/api/system/user'
import { DealerApi } from '@/api/crm/dealer'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import GenericRemoteDeptIdSelect from '@/components/RemoteSelect/GenericRemoteDeptIdSelect.vue'

defineOptions({ name: 'SalesTargetForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<SalesTargetVO>>({})

const dimensionLabel = computed(() => {
  const t = formData.value.dimensionType
  if (t === 2) return '大区/部门'
  if (t === 3) return '员工（用户）'
  if (t === 4) return '经销商'
  return '维度'
})

const onDimensionTypeChange = () => {
  formData.value.dimensionId = undefined
  if (formData.value.dimensionType === 1) {
    formData.value.dimensionId = 0
  }
}

const formRules = reactive({
  dimensionType: [{ required: true, message: '维度类型不能为空', trigger: 'change' }],
  dimensionId: [
    {
      validator: (_: any, val: any, cb: any) => {
        const dt = formData.value.dimensionType
        if (!dt || dt === 1) return cb()
        if (val === undefined || val === null || val === '') {
          return cb(new Error('请选择维度对象'))
        }
        cb()
      },
      trigger: 'change'
    }
  ],
  periodType: [{ required: true, message: '周期类型不能为空', trigger: 'change' }],
  periodValue: [{ required: true, message: '周期值不能为空', trigger: 'blur' }],
  targetAmount: [{ required: true, message: '目标金额不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增销售目标' : '编辑销售目标'
  formType.value = type
  formData.value = { productLine: 0, targetAmount: 0, actualAmount: 0, completionRate: 0 }
  formLoading.value = true
  try {
    if (id) {
      formData.value = await SalesTargetApi.get(id)
      if (formData.value.dimensionType === 1 && formData.value.dimensionId == null) {
        formData.value.dimensionId = 0
      }
    }
  } finally {
    formLoading.value = false
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  if (formData.value.dimensionType === 1) {
    formData.value.dimensionId = 0
  }
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await SalesTargetApi.create(formData.value as SalesTargetVO)
      message.success(t('common.createSuccess'))
    } else {
      await SalesTargetApi.update(formData.value as SalesTargetVO)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}
</script>
