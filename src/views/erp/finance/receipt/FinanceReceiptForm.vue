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
          <el-form-item :label="t('erp.ui.finance.receipt.financeReceipt.shouKuanDanHao')" prop="no">
            <el-input disabled v-model="formData.no" :placeholder="t('crm.ui.contract.contract.baoCunShiZiDongShengCheng')" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.ui.finance.receipt.financeReceipt.shouKuanShiJian')" prop="receiptTime">
            <el-date-picker
              v-model="formData.receiptTime"
              type="date"
              value-format="x"
              :placeholder="t('erp.ui.finance.receipt.financeReceipt.xuanZeShouKuanShiJian')"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('crm.ui.doctor.list.keHu')" prop="customerId">
            <GenericRemoteIdSelect
              v-model="formData.customerId"
              :placeholder="t('crm.ui.business.business.qingXuanZeKeHu')"
              :build-params="(kw) => ({ name: kw || undefined })"
              :load-page="CustomerApi.getCustomerPage"
              :load-one="CustomerApi.getCustomer"
              :label-formatter="(c) => c.name"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.ui.finance.payment.financePayment.caiWuRenYuan')" prop="financeUserId">
            <GenericRemoteIdSelect
              v-model="formData.financeUserId"
              :placeholder="t('erp.ui.finance.payment.financePayment.qingXuanZeCaiWuRenYuan')"
              :build-params="(kw) => ({ keyword: kw || undefined })"
              :load-page="UserApi.getUserPage"
              :load-one="UserApi.getUser"
              :label-formatter="(u) => `${u.nickname}（${u.username}）`"
            />
          </el-form-item>
        </el-col>
        <el-col :span="16">
          <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.beiZhu')" prop="remark">
            <el-input
              type="textarea"
              v-model="formData.remark"
              :rows="1"
              :placeholder="t('crm.ui.business.business.qingShuRuBeiZhu')"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('crm.ui.followup.list.fuJian')" prop="fileUrl">
            <UploadFile :is-show-tip="false" v-model="formData.fileUrl" :limit="1" />
          </el-form-item>
        </el-col>
      </el-row>
      <!-- 子表的表单 -->
      <ContentWrap>
        <el-tabs v-model="subTabsName" class="-mt-15px -mb-10px">
          <el-tab-pane :label="t('erp.ui.finance.payment.financePayment.caiGouRuKuTuiHuoDan')" name="item">
            <FinanceReceiptItemForm
              ref="itemFormRef"
              :customer-id="formData.customerId"
              :items="formData.items"
              :disabled="disabled"
            />
          </el-tab-pane>
        </el-tabs>
      </ContentWrap>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item :label="t('erp.ui.finance.receipt.financeReceipt.shouKuanZhangHu')" prop="accountId">
            <GenericRemoteIdSelect
              v-model="formData.accountId"
              class="!w-1/1"
              :placeholder="t('erp.ui.finance.payment.financePayment.qingXuanZeJieSuanZhangHu')"
              :build-params="(kw) => ({ name: kw || undefined })"
              :load-page="AccountApi.getAccountPage"
              :load-one="AccountApi.getAccount"
              :label-formatter="(a) => (a.no ? `${a.name}（${a.no}）` : a.name)"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.ui.finance.receipt.financeReceipt.heJiShouKuan')" prop="totalPrice">
            <el-input disabled v-model="formData.totalPrice" :formatter="erpPriceInputFormatter" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.ui.finance.payment.financePayment.youHuiJinE')" prop="discountPrice">
            <el-input-number
              v-model="formData.discountPrice"
              controls-position="right"
              :precision="2"
              :placeholder="t('erp.ui.finance.payment.financePayment.qingShuRuYouHuiJinE')"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.ui.finance.receipt.financeReceipt.shiJiShouKuan')">
            <el-input
              disabled
              v-model="formData.receiptPrice"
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
import { FinanceReceiptApi, FinanceReceiptVO } from '@/api/erp/finance/receipt'
import FinanceReceiptItemForm from './components/FinanceReceiptItemForm.vue'
import { erpPriceInputFormatter } from '@/utils'
import * as UserApi from '@/api/system/user'
import { AccountApi } from '@/api/erp/finance/account'
import { CustomerApi } from '@/api/erp/sale/customer'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

/** ERP 收款单表单 */
defineOptions({ name: 'FinanceReceiptForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改；detail - 详情
const formData = ref({
  id: undefined,
  customerId: undefined,
  accountId: undefined,
  financeUserId: undefined,
  receiptTime: undefined,
  remark: undefined,
  fileUrl: '',
  totalPrice: 0,
  discountPrice: 0,
  receiptPrice: 0,
  items: [],
  no: undefined // 订单单号，后端返回
})
const formRules = reactive({
  customerId: [{ required: true, message: '客户不能为空', trigger: 'blur' }],
  receiptTime: [{ required: true, message: '订单时间不能为空', trigger: 'blur' }]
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
    const totalPrice = val.items.reduce((prev, curr) => prev + curr.receiptPrice, 0)
    formData.value.totalPrice = totalPrice
    formData.value.receiptPrice = totalPrice - val.discountPrice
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
      formData.value = await FinanceReceiptApi.getFinanceReceipt(id)
      if (formData.value.fileUrl == null) {
        formData.value.fileUrl = ''
      }
    } catch {
      /* 加载失败由全局拦截器提示，避免未捕获的 Promise */
    } finally {
      formLoading.value = false
    }
  }
  if (!id) {
    try {
      const { list } = await AccountApi.getAccountPage({ pageNo: 1, pageSize: 100 })
      const defaultAccount = list.find((item) => item.defaultStatus)
      if (defaultAccount) {
        formData.value.accountId = defaultAccount.id
      }
    } catch {
      /* pageSize 上限等导致失败时不阻塞打开表单 */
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
    const data = formData.value as unknown as FinanceReceiptVO
    if (formType.value === 'create') {
      await FinanceReceiptApi.createFinanceReceipt(data)
      message.success(t('common.createSuccess'))
    } else {
      await FinanceReceiptApi.updateFinanceReceipt(data)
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
    customerId: undefined,
    accountId: undefined,
    financeUserId: undefined,
    receiptTime: undefined,
    remark: undefined,
    fileUrl: '',
    totalPrice: 0,
    discountPrice: 0,
    receiptPrice: 0,
    items: [],
    no: undefined
  }
  formRef.value?.resetFields()
}
</script>
