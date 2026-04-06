<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="1080">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
      :disabled="disabled"
    >
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item :label="t('erp.ui.finance.payment.financePayment.lbl3f87a0')" prop="no">
            <el-input disabled v-model="formData.no" :placeholder="t('crm.ui.contract.contract.lbla47d06')" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.ui.finance.payment.financePayment.lbldb69d3')" prop="paymentTime">
            <el-date-picker
              v-model="formData.paymentTime"
              type="date"
              value-format="x"
              :placeholder="t('erp.ui.finance.payment.financePayment.lbl7e35d3')"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.ui.finance.payment.financePayment.lbl9eb0f0')" prop="supplierId">
            <GenericRemoteIdSelect
              v-model="formData.supplierId"
              :placeholder="t('erp.ui.finance.payment.financePayment.lble8d5df')"
              :build-params="(kw) => ({ name: kw || undefined })"
              :load-page="SupplierApi.getSupplierPage"
              :load-one="SupplierApi.getSupplier"
              :label-formatter="(s) => s.name"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.ui.finance.payment.financePayment.lblb17a0d')" prop="financeUserId">
            <GenericRemoteIdSelect
              v-model="formData.financeUserId"
              :placeholder="t('erp.ui.finance.payment.financePayment.lblc1297d')"
              :build-params="(kw) => ({ keyword: kw || undefined })"
              :load-page="UserApi.getUserPage"
              :load-one="UserApi.getUser"
              :label-formatter="(u) => `${u.nickname}（${u.username}）`"
            />
          </el-form-item>
        </el-col>
        <el-col :span="16">
          <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.lbl1480e3')" prop="remark">
            <el-input
              type="textarea"
              v-model="formData.remark"
              :rows="1"
              :placeholder="t('crm.ui.business.business.lbl09d957')"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('crm.ui.followup.list.lblfe6c41')" prop="fileUrl">
            <UploadFile :is-show-tip="false" v-model="formData.fileUrl" :limit="1" />
          </el-form-item>
        </el-col>
      </el-row>
      <!-- 子表的表单 -->
      <ContentWrap>
        <el-tabs v-model="subTabsName" class="-mt-15px -mb-10px">
          <el-tab-pane :label="t('erp.ui.finance.payment.financePayment.lblc0df82')" name="item">
            <FinancePaymentItemForm
              ref="itemFormRef"
              :supplier-id="formData.supplierId"
              :items="formData.items"
              :disabled="disabled"
            />
          </el-tab-pane>
        </el-tabs>
      </ContentWrap>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item :label="t('erp.ui.finance.banktransfer.bankTransfer.lbl67df43')" prop="accountId">
            <GenericRemoteIdSelect
              v-model="formData.accountId"
              class="!w-1/1"
              :placeholder="t('erp.ui.finance.payment.financePayment.lbl9ca08a')"
              :build-params="(kw) => ({ name: kw || undefined })"
              :load-page="AccountApi.getAccountPage"
              :load-one="AccountApi.getAccount"
              :label-formatter="(a) => (a.no ? `${a.name}（${a.no}）` : a.name)"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.ui.finance.payment.financePayment.lbl376e57')" prop="totalPrice">
            <el-input disabled v-model="formData.totalPrice" :formatter="erpPriceInputFormatter" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.ui.finance.payment.financePayment.lblabdb4c')" prop="discountPrice">
            <el-input-number
              v-model="formData.discountPrice"
              controls-position="right"
              :precision="2"
              :placeholder="t('erp.ui.finance.payment.financePayment.lbl91dda6')"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.ui.finance.payment.financePayment.lbldb1731')">
            <el-input
              disabled
              v-model="formData.paymentPrice"
              :formatter="erpPriceInputFormatter"
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading" v-if="!disabled">
        {{ t('common.ok') }}
      </el-button>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { FinancePaymentApi, FinancePaymentVO } from '@/api/erp/finance/payment'
import FinancePaymentItemForm from './components/FinancePaymentItemForm.vue'
import { SupplierApi } from '@/api/erp/purchase/supplier'
import { erpPriceInputFormatter, erpPriceMultiply } from '@/utils'
import * as UserApi from '@/api/system/user'
import { AccountApi } from '@/api/erp/finance/account'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

/** ERP 付款单表单 */
defineOptions({ name: 'FinancePaymentForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改；detail - 详情
const formData = ref({
  id: undefined,
  supplierId: undefined,
  accountId: undefined,
  financeUserId: undefined,
  paymentTime: undefined,
  remark: undefined,
  fileUrl: '',
  totalPrice: 0,
  discountPrice: 0,
  paymentPrice: 0,
  items: [],
  no: undefined // 订单单号，后端返回
})
const formRules = reactive({
  supplierId: [{ required: true, message: '供应商不能为空', trigger: 'blur' }],
  paymentTime: [{ required: true, message: '订单时间不能为空', trigger: 'blur' }]
})
const disabled = computed(() => formType.value === 'detail')
const formRef = ref() // 表单 Ref
/** 子表的表单 */
const subTabsName = ref('item')
const itemFormRef = ref()

/** 计算 discountPrice、totalPrice 价格 */
watch(
  () => formData.value,
  (val) => {
    if (!val) {
      return
    }
    const totalPrice = val.items.reduce((prev, curr) => prev + curr.paymentPrice, 0)
    formData.value.totalPrice = totalPrice
    formData.value.paymentPrice = totalPrice - val.discountPrice
  },
  { deep: true }
)

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await FinancePaymentApi.getFinancePayment(id)
    } finally {
      formLoading.value = false
    }
  }
  if (!id) {
    const { list } = await AccountApi.getAccountPage({ pageNo: 1, pageSize: 500 })
    const defaultAccount = list.find((item) => item.defaultStatus)
    if (defaultAccount) {
      formData.value.accountId = defaultAccount.id
    }
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  await formRef.value.validate()
  await itemFormRef.value.validate()
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value as unknown as FinancePaymentVO
    if (formType.value === 'create') {
      await FinancePaymentApi.createFinancePayment(data)
      message.success(t('common.createSuccess'))
    } else {
      await FinancePaymentApi.updateFinancePayment(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    supplierId: undefined,
    accountId: undefined,
    financeUserId: undefined,
    paymentTime: undefined,
    remark: undefined,
    fileUrl: undefined,
    totalPrice: 0,
    discountPrice: 0,
    paymentPrice: 0,
    items: [],
    no: undefined
  }
  formRef.value?.resetFields()
}
</script>
