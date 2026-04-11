<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="700px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.business.detail.list.chanPin')" prop="productId">
            <GenericRemoteIdSelect
              v-model="formData.productId"
              :placeholder="t('crm.ui.marketing.demoStock.demoStock.shuRuChanPinMingChengSouSuo')"
              :build-params="(kw) => ({ name: kw || undefined })"
              :load-page="getProductPage"
              :load-one="getProduct"
              :label-formatter="(p) => `${p.name}（${p.no}）`"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.serviceQuality.recall.recall.zhaoHuiPiCi')" prop="batchNo">
            <el-input v-model="formData.batchNo" :placeholder="t('crm.ui.serviceQuality.recall.recall.qingShuRuZhaoHuiPiCiHao')" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('crm.ui.serviceQuality.recall.recall.zhaoHuiYuanYin')" prop="reason">
        <el-input type="textarea" v-model="formData.reason" :placeholder="t('crm.ui.serviceQuality.recall.recall.qingShuRuZhaoHuiYuanYin')" :rows="3" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.serviceQuality.recall.recall.guanLianBuLiangShiJian')" prop="adverseEventId">
        <GenericRemoteIdSelect
          v-model="formData.adverseEventId"
          :placeholder="t('crm.ui.serviceQuality.recall.recall.shuRuShiJianBianHaoSouSuo')"
          :build-params="(kw) => ({ eventNo: kw || undefined })"
          :load-page="AdverseEventApi.getPage"
          :load-one="AdverseEventApi.get"
          :label-formatter="(e) => `${e.eventNo}（#${e.id}）`"
        />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.serviceQuality.recall.recall.yingHuiShouShuLiang')" prop="recallCount">
            <el-input-number v-model="formData.recallCount" :min="0" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.serviceQuality.recall.recall.yiHuiShouShuLiang')" prop="returnedCount">
            <el-input-number v-model="formData.returnedCount" :min="0" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.serviceQuality.recall.recall.tongZhiZhuangTai')" prop="notifyStatus">
            <el-radio-group v-model="formData.notifyStatus">
              <el-radio :value="0">未通知</el-radio>
              <el-radio :value="1">已通知</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.serviceQuality.recall.recall.zhaoHuiZhuangTai')" prop="status">
            <el-radio-group v-model="formData.status">
              <el-radio :value="0">进行中</el-radio>
              <el-radio :value="1">已完成</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('crm.ui.serviceQuality.recall.recall.sheJiJingXiaoShang')" prop="affectedDealerIds">
        <el-input v-model="formData.affectedDealerIds" :placeholder="t('crm.ui.serviceQuality.recall.recall.jSONID')" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.serviceQuality.recall.recall.sheJiYiYuan')" prop="affectedCustomerIds">
        <el-input v-model="formData.affectedCustomerIds" :placeholder="t('crm.ui.serviceQuality.recall.recall.jSONID2')" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">{{ t('common.ok') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ProductRecallApi, ProductRecallVO } from '@/api/crm/serviceQuality/recall'
import { getProductPage, getProduct } from '@/api/crm/product'
import { AdverseEventApi } from '@/api/crm/compliance/adverseEvent'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

defineOptions({ name: 'RecallForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, productId: undefined, batchNo: undefined, reason: undefined,
  adverseEventId: undefined, affectedDealerIds: undefined, affectedCustomerIds: undefined,
  notifyStatus: 0, recallCount: 0, returnedCount: 0, status: 0
})
const formRules = reactive({
  productId: [{ required: true, message: '请选择产品', trigger: 'change' }],
  batchNo: [{ required: true, message: '召回批次不能为空', trigger: 'blur' }],
  reason: [{ required: true, message: '召回原因不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await ProductRecallApi.get(id)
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
    const data = formData.value as unknown as ProductRecallVO
    if (formType.value === 'create') {
      await ProductRecallApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await ProductRecallApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, productId: undefined, batchNo: undefined, reason: undefined,
    adverseEventId: undefined, affectedDealerIds: undefined, affectedCustomerIds: undefined,
    notifyStatus: 0, recallCount: 0, returnedCount: 0, status: 0
  }
  formRef.value?.resetFields()
}
</script>
