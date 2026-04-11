<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="650px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('crm.ui.incentive.rebatePolicy.rebatePolicy.zhengCeMingCheng')" prop="name">
        <el-input v-model="formData.name" :placeholder="t('crm.ui.incentive.rebatePolicy.rebatePolicy.qingShuRuZhengCeMingCheng')" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.rebatePolicy.rebatePolicy.shiYongJingXiaoShang')" prop="dealerId">
        <el-radio-group v-model="dealerScope" class="mb-10px" @change="onDealerScopeChange">
          <el-radio :value="0">通用（全经销商）</el-radio>
          <el-radio :value="1">指定经销商（远程搜索）</el-radio>
        </el-radio-group>
        <GenericRemoteIdSelect
          v-if="dealerScope === 1"
          v-model="formData.dealerId"
          :placeholder="t('crm.ui.incentive.rebatePolicy.rebatePolicy.shuRuJingXiaoShangMingChengSouSuo')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="DealerApi.getDealerPage"
          :load-one="DealerApi.getDealer"
          :label-formatter="(d) => `${d.name}（${d.dealerNo || d.id}）`"
        />
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.rebatePolicy.rebatePolicy.jingXiaoShangJiBie')" prop="dealerLevel">
        <el-input v-model="formData.dealerLevel" :placeholder="t('crm.ui.incentive.rebatePolicy.rebatePolicy.ruJinPaiYinPai')" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.rebatePolicy.rebatePolicy.fanLiLeiXing')" prop="rebateType">
        <el-radio-group v-model="formData.rebateType">
          <el-radio :value="1">年返</el-radio>
          <el-radio :value="2">季返</el-radio>
          <el-radio :value="3">达量奖</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="t('crm.ui.dealer.pricePolicy.pricePolicy.shengXiaoRiQi')" prop="effectiveDate">
        <el-date-picker v-model="formData.effectiveDate" type="date" value-format="YYYY-MM-DD" :placeholder="t('common.selectText')" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.dealer.pricePolicy.pricePolicy.shiXiaoRiQi')" prop="expiryDate">
        <el-date-picker v-model="formData.expiryDate" type="date" value-format="YYYY-MM-DD" :placeholder="t('common.selectText')" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio :value="0">启用</el-radio>
          <el-radio :value="1">禁用</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.commissionRule.commissionRule.jieTiGuiZe')" prop="ladderRules">
        <el-input v-model="formData.ladderRules" type="textarea" :rows="5" placeholder='[{"min":0,"max":500000,"rate":0.02},{"min":500000,"max":1000000,"rate":0.03}]' />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">{{ t('common.ok') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { RebatePolicyApi, RebatePolicyVO } from '@/api/crm/incentive'
import { DealerApi } from '@/api/crm/dealer'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

defineOptions({ name: 'RebatePolicyForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
/** 0=全经销商(dealerId=0) 1=指定经销商 */
const dealerScope = ref(0)
const formData = ref<Partial<RebatePolicyVO>>({})

const onDealerScopeChange = (v: number) => {
  if (v === 0) {
    formData.value.dealerId = 0
  } else {
    formData.value.dealerId = undefined
  }
}
const formRules = reactive({
  name: [{ required: true, message: '政策名称不能为空', trigger: 'blur' }],
  rebateType: [{ required: true, message: '返利类型不能为空', trigger: 'change' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增返利政策' : '编辑返利政策'
  formType.value = type
  formData.value = { rebateType: 1, status: 0, dealerId: 0 }
  dealerScope.value = 0
  formLoading.value = true
  try {
    if (id) {
      formData.value = await RebatePolicyApi.get(id)
      const did = formData.value.dealerId
      if (did == null || did === 0) {
        formData.value.dealerId = 0
        dealerScope.value = 0
      } else {
        dealerScope.value = 1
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
  if (dealerScope.value === 0) {
    formData.value.dealerId = 0
  }
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await RebatePolicyApi.create(formData.value as RebatePolicyVO)
      message.success(t('common.createSuccess'))
    } else {
      await RebatePolicyApi.update(formData.value as RebatePolicyVO)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}
</script>
