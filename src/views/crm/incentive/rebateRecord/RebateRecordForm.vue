<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.jingXiaoShang')" prop="dealerId">
        <GenericRemoteIdSelect
          v-model="formData.dealerId"
          :placeholder="t('crm.ui.incentive.rebatePolicy.rebatePolicy.shuRuJingXiaoShangMingChengSouSuo')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="DealerApi.getDealerPage"
          :load-one="DealerApi.getDealer"
          :label-formatter="(d) => `${d.name}（${d.dealerNo || d.id}）`"
        />
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.rebateRecord.rebateRecord.fanLiZhengCe')" prop="policyId">
        <GenericRemoteIdSelect
          v-model="formData.policyId"
          :placeholder="t('crm.ui.incentive.rebateRecord.rebateRecord.shuRuZhengCeMingChengSouSuo')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="RebatePolicyApi.getPage"
          :load-one="RebatePolicyApi.get"
          :label-formatter="(p) => p.name"
        />
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.commissionRecord.commissionRecord.zhouQiZhi')" prop="periodValue">
        <el-input v-model="formData.periodValue" :placeholder="t('crm.ui.incentive.rebateRecord.rebateRecord.q1')" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.rebate.list.caiGouJinE')" prop="purchaseAmount">
        <el-input-number v-model="formData.purchaseAmount" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.rebate.list.fanLiJinE')" prop="rebateAmount">
        <el-input-number v-model="formData.rebateAmount" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.rebateRecord.rebateRecord.jieSuanFangShi')" prop="settleType">
        <el-radio-group v-model="formData.settleType">
          <el-radio :value="1">现金</el-radio>
          <el-radio :value="2">抵扣货款</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.commission.list.shenHeZhuangTai')" prop="auditStatus">
        <el-select v-model="formData.auditStatus" :placeholder="t('common.selectText')">
          <el-option :label="t('crm.ui.incentive.commissionRecord.commissionRecord.daiShenHe')" :value="0" />
          <el-option :label="t('crm.ui.incentive.commissionRecord.commissionRecord.shenHeZhong')" :value="1" />
          <el-option :label="t('crm.ui.dealer.projectFiling.list.yiTongGuo')" :value="2" />
          <el-option :label="t('crm.ui.dealer.projectFiling.list.yiBoHui')" :value="3" />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">{{ t('common.ok') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { RebatePolicyApi, RebateRecordApi, RebateRecordVO } from '@/api/crm/incentive'
import { DealerApi } from '@/api/crm/dealer'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

defineOptions({ name: 'RebateRecordForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<RebateRecordVO>>({})
const formRules = reactive({
  dealerId: [{ required: true, message: '请选择经销商', trigger: 'change' }],
  policyId: [{ required: true, message: '请选择返利政策', trigger: 'change' }],
  periodValue: [{ required: true, message: '周期值不能为空', trigger: 'blur' }],
  purchaseAmount: [{ required: true, message: '采购金额不能为空', trigger: 'blur' }],
  rebateAmount: [{ required: true, message: '返利金额不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增返利核算' : '编辑返利核算'
  formType.value = type
  formData.value = { purchaseAmount: 0, rebateAmount: 0, settleType: 1, auditStatus: 0 }
  if (id) {
    formLoading.value = true
    try {
      formData.value = await RebateRecordApi.get(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await RebateRecordApi.create(formData.value as RebateRecordVO)
      message.success(t('common.createSuccess'))
    } else {
      await RebateRecordApi.update(formData.value as RebateRecordVO)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}
</script>
