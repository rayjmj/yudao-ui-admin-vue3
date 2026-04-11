<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('crm.ui.incentive.commission.list.yuanGong')" prop="userId">
        <GenericRemoteIdSelect
          v-model="formData.userId"
          :placeholder="t('crm.ui.business.business.shuRuXingMingZhangHaoHuoShouJiHaoSouSuo')"
          :build-params="(kw) => ({ keyword: kw || undefined })"
          :load-page="UserApi.getUserPage"
          :load-one="UserApi.getUser"
          :label-formatter="(u) => `${u.nickname}（${u.username} #${u.id}）`"
        />
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.commissionRecord.commissionRecord.zhouQiZhi')" prop="periodValue">
        <el-input v-model="formData.periodValue" :placeholder="t('crm.ui.incentive.commissionRecord.commissionRecord.ruV3')" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.commissionRecord.commissionRecord.tiChengGuiZe')" prop="ruleId">
        <GenericRemoteIdSelect
          v-model="formData.ruleId"
          :placeholder="t('crm.ui.incentive.commissionRecord.commissionRecord.shuRuGuiZeMingChengSouSuo')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="CommissionRuleApi.getPage"
          :load-one="CommissionRuleApi.get"
          :label-formatter="(r) => r.name"
        />
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.commissionRecord.commissionRecord.jiShuJinE')" prop="baseAmount">
        <el-input-number v-model="formData.baseAmount" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.commission.list.tiChengJinE')" prop="commissionAmount">
        <el-input-number v-model="formData.commissionAmount" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.commission.list.shenHeZhuangTai')" prop="auditStatus">
        <el-select v-model="formData.auditStatus" :placeholder="t('common.selectText')">
          <el-option :label="t('crm.ui.incentive.commissionRecord.commissionRecord.daiShenHe')" :value="0" />
          <el-option :label="t('crm.ui.incentive.commissionRecord.commissionRecord.shenHeZhong')" :value="1" />
          <el-option :label="t('crm.ui.dealer.projectFiling.list.yiTongGuo')" :value="2" />
          <el-option :label="t('crm.ui.dealer.projectFiling.list.yiBoHui')" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.commissionRecord.commissionRecord.faFangZhuangTai')" prop="paymentStatus">
        <el-radio-group v-model="formData.paymentStatus">
          <el-radio :value="0">未发放</el-radio>
          <el-radio :value="1">已发放</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">{{ t('common.ok') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { CommissionRecordApi, CommissionRecordVO, CommissionRuleApi } from '@/api/crm/incentive'
import * as UserApi from '@/api/system/user'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

defineOptions({ name: 'CommissionRecordForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<CommissionRecordVO>>({})
const formRules = reactive({
  userId: [{ required: true, message: '请选择员工', trigger: 'change' }],
  ruleId: [{ required: true, message: '请选择提成规则', trigger: 'change' }],
  periodValue: [{ required: true, message: '周期值不能为空', trigger: 'blur' }],
  baseAmount: [{ required: true, message: '基数金额不能为空', trigger: 'blur' }],
  commissionAmount: [{ required: true, message: '提成金额不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增提成明细' : '编辑提成明细'
  formType.value = type
  formData.value = { baseAmount: 0, commissionAmount: 0, auditStatus: 0, paymentStatus: 0 }
  if (id) {
    formLoading.value = true
    try {
      formData.value = await CommissionRecordApi.get(id)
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
      await CommissionRecordApi.create(formData.value as CommissionRecordVO)
      message.success(t('common.createSuccess'))
    } else {
      await CommissionRecordApi.update(formData.value as CommissionRecordVO)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}
</script>
