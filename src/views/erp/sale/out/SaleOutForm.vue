<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="1440">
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
          <el-form-item :label="t('erp.sale.out.form.no')" prop="no">
            <el-input
              disabled
              v-model="formData.no"
              :placeholder="t('erp.sale.out.form.noPlaceholder')"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.sale.out.form.outTime')" prop="outTime">
            <el-date-picker
              v-model="formData.outTime"
              type="date"
              value-format="x"
              :placeholder="t('erp.sale.out.form.outTimePlaceholder')"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.sale.out.form.orderNo')" prop="orderNo">
            <el-input v-model="formData.orderNo" readonly>
              <template #append>
                <el-button @click="openSaleOrderOutEnableList">
                  <Icon icon="ep:search" />
                  {{ t('erp.sale.out.form.select') }}
                </el-button>
              </template>
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.sale.out.form.customer')" prop="customerId">
            <GenericRemoteIdSelect
              v-model="formData.customerId"
              disabled
              class="!w-1/1"
              :placeholder="t('erp.sale.out.form.customerPlaceholder')"
              :build-params="(kw) => ({ name: kw || undefined })"
              :load-page="CustomerApi.getCustomerPage"
              :load-one="CustomerApi.getCustomer"
              :label-formatter="(c) => c.name"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.sale.out.form.saleUser')" prop="saleUserId">
            <GenericRemoteIdSelect
              v-model="formData.saleUserId"
              class="!w-1/1"
              :disabled="disabled"
              :placeholder="t('erp.sale.out.form.saleUserPlaceholder')"
              :build-params="(kw) => ({ keyword: kw || undefined })"
              :load-page="getUserPage"
              :load-one="getUser"
              :label-formatter="(u) => u.nickname || u.username"
            />
          </el-form-item>
        </el-col>
        <el-col :span="16">
          <el-form-item :label="t('erp.sale.out.form.remark')" prop="remark">
            <el-input
              type="textarea"
              v-model="formData.remark"
              :rows="1"
              :placeholder="t('erp.sale.out.form.remarkPlaceholder')"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.sale.out.form.attachment')" prop="fileUrl">
            <UploadFile :is-show-tip="false" v-model="formData.fileUrl" :limit="1" />
          </el-form-item>
        </el-col>
      </el-row>
      <!-- 子表的表单 -->
      <ContentWrap>
        <el-tabs v-model="subTabsName" class="-mt-15px -mb-10px">
          <el-tab-pane :label="t('erp.sale.out.form.itemTab')" name="item">
            <SaleOutItemForm ref="itemFormRef" :items="formData.items" :disabled="disabled" />
          </el-tab-pane>
        </el-tabs>
      </ContentWrap>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item :label="t('erp.sale.out.form.discountPercent')" prop="discountPercent">
            <el-input-number
              v-model="formData.discountPercent"
              controls-position="right"
              :min="0"
              :precision="2"
              :placeholder="t('erp.sale.out.form.discountPercentPlaceholder')"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.sale.out.form.discountPrice')" prop="discountPrice">
            <el-input
              disabled
              v-model="formData.discountPrice"
              :formatter="erpPriceInputFormatter"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.sale.out.form.totalPrice')">
            <el-input
              disabled
              :model-value="formData.totalPrice - formData.otherPrice"
              :formatter="erpPriceInputFormatter"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.sale.out.form.otherPrice')" prop="otherPrice">
            <el-input-number
              v-model="formData.otherPrice"
              controls-position="right"
              :min="0"
              :precision="2"
              :placeholder="t('erp.sale.out.form.otherPricePlaceholder')"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.sale.out.form.account')" prop="accountId">
            <GenericRemoteIdSelect
              v-model="formData.accountId"
              class="!w-1/1"
              :placeholder="t('erp.sale.out.form.accountPlaceholder')"
              :build-params="(kw) => ({ name: kw || undefined })"
              :load-page="AccountApi.getAccountPage"
              :load-one="AccountApi.getAccount"
              :label-formatter="(a) => (a.no ? `${a.name}（${a.no}）` : a.name)"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.sale.out.form.totalReceivable')">
            <el-input disabled v-model="formData.totalPrice" :formatter="erpPriceInputFormatter" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading" v-if="!disabled">
        {{ t('common.ok') }}
      </el-button>
      <el-button @click="dialogVisible = false">
        {{ t('common.cancel') }}
      </el-button>
    </template>
  </Dialog>

  <!-- 可出库的订单列表 -->
  <SaleOrderOutEnableList ref="saleOrderOutEnableListRef" @success="handleSaleOrderChange" />
</template>
<script setup lang="ts">
import { SaleOutApi, SaleOutVO } from '@/api/erp/sale/out'
import SaleOutItemForm from './components/SaleOutItemForm.vue'
import { CustomerApi } from '@/api/erp/sale/customer'
import { AccountApi } from '@/api/erp/finance/account'
import { erpPriceInputFormatter, erpPriceMultiply } from '@/utils'
import SaleOrderOutEnableList from '@/views/erp/sale/order/components/SaleOrderOutEnableList.vue'
import { SaleOrderVO } from '@/api/erp/sale/order'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import { getUser, getUserPage } from '@/api/system/user'

/** ERP 销售出库表单 */
defineOptions({ name: 'SaleOutForm' })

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
  saleUserId: undefined,
  outTime: undefined,
  remark: undefined,
  fileUrl: '',
  discountPercent: 0,
  discountPrice: 0,
  totalPrice: 0,
  otherPrice: 0,
  orderNo: undefined,
  items: [],
  no: undefined // 出库单号，后端返回
})
const formRules = reactive({
  customerId: [{ required: true, message: t('erp.sale.out.rules.customerRequired'), trigger: 'blur' }],
  outTime: [{ required: true, message: t('erp.sale.out.rules.outTimeRequired'), trigger: 'blur' }]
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
    // 计算
    const totalPrice = val.items.reduce((prev, curr) => prev + curr.totalPrice, 0)
    const discountPrice =
      val.discountPercent != null ? erpPriceMultiply(totalPrice, val.discountPercent / 100.0) : 0
    formData.value.discountPrice = discountPrice
    formData.value.totalPrice = totalPrice - discountPrice + val.otherPrice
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
      formData.value = await SaleOutApi.getSaleOut(id)
      if (formData.value.fileUrl == null) {
        formData.value.fileUrl = ''
      }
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

/** 打开【可出库的订单列表】弹窗 */
const saleOrderOutEnableListRef = ref() // 可出库的订单列表 Ref
const openSaleOrderOutEnableList = () => {
  saleOrderOutEnableListRef.value.open()
}

const handleSaleOrderChange = (order: SaleOrderVO) => {
  // 将订单设置到出库单
  formData.value.orderId = order.id
  formData.value.orderNo = order.no
  formData.value.customerId = order.customerId
  formData.value.accountId = order.accountId
  formData.value.saleUserId = order.saleUserId
  formData.value.discountPercent = order.discountPercent
  formData.value.remark = order.remark
  formData.value.fileUrl = order.fileUrl ?? ''
  // 将订单项设置到出库单项
  order.items.forEach((item) => {
    item.totalCount = item.count
    item.count = item.totalCount - item.outCount
    item.orderItemId = item.id
    item.id = undefined
  })
  formData.value.items = order.items.filter((item) => item.count > 0)
}

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  await formRef.value.validate()
  await itemFormRef.value.validate()
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value as unknown as SaleOutVO
    if (formType.value === 'create') {
      await SaleOutApi.createSaleOut(data)
      message.success(t('common.createSuccess'))
    } else {
      await SaleOutApi.updateSaleOut(data)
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
    saleUserId: undefined,
    outTime: undefined,
    remark: undefined,
    fileUrl: '',
    discountPercent: 0,
    discountPrice: 0,
    totalPrice: 0,
    otherPrice: 0,
    items: []
  }
  formRef.value?.resetFields()
}
</script>
