<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="700px">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-row>
        <el-col :span="12">
          <el-form-item label="客户" prop="customerId">
            <el-select
              v-model="formData.customerId"
              placeholder="请选择客户"
              filterable
              class="!w-full"
            >
              <el-option
                v-for="customer in customerList"
                :key="customer.id"
                :label="customer.name"
                :value="customer.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="金额类型" prop="paymentType">
            <el-select v-model="formData.paymentType" placeholder="请选择金额类型" class="!w-full">
              <el-option label="预付款" :value="1" />
              <el-option label="镜片款" :value="2" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="单据金额" prop="paymentAmount">
            <el-input-number
              v-model="formData.paymentAmount"
              :precision="2"
              :min="0"
              class="!w-full"
              placeholder="请输入单据金额"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="预留前金额" prop="advanceAmount">
            <el-input-number
              v-model="formData.advanceAmount"
              :precision="2"
              :min="0"
              class="!w-full"
              placeholder="请输入预留前金额"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="支付方式" prop="paymentMethod">
            <el-select v-model="formData.paymentMethod" placeholder="请选择支付方式" class="!w-full">
              <el-option label="银行转账" :value="1" />
              <el-option label="支付宝" :value="2" />
              <el-option label="微信" :value="3" />
              <el-option label="现金" :value="4" />
              <el-option label="其他" :value="5" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="付款日期" prop="paymentDate">
            <el-date-picker
              v-model="formData.paymentDate"
              type="date"
              value-format="YYYY-MM-DD"
              placeholder="请选择付款日期"
              class="!w-full"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="支付截图" prop="paymentImages">
        <el-input v-model="formData.paymentImages" placeholder="请输入支付截图URL" />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input
          v-model="formData.remark"
          type="textarea"
          :rows="3"
          placeholder="请输入备注"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">确定</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import * as PrepaymentApi from '@/api/crm/order/prepayment'
import * as CustomerApi from '@/api/crm/customer'

defineOptions({ name: 'PrepaymentForm' })

const emit = defineEmits(['success'])

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formRef = ref()

// 客户列表
const customerList = ref<any[]>([])

// 表单数据
const formData = reactive<PrepaymentApi.OrderPrepaymentVO>({
  id: undefined,
  customerId: undefined as any,
  paymentType: 1,
  paymentAmount: 0,
  advanceAmount: 0,
  paymentMethod: 1,
  paymentDate: undefined,
  paymentImages: undefined,
  remark: undefined
})

// 表单验证规则
const formRules = {
  customerId: [{ required: true, message: '请选择客户', trigger: 'change' }],
  paymentType: [{ required: true, message: '请选择金额类型', trigger: 'change' }],
  paymentAmount: [{ required: true, message: '请输入单据金额', trigger: 'blur' }]
}

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增预付款' : '编辑预付款'
  formType.value = type
  resetForm()

  // 加载客户列表
  await loadCustomerList()

  if (id) {
    formLoading.value = true
    try {
      const data = await PrepaymentApi.getOrderPrepayment(id)
      Object.assign(formData, data)
    } finally {
      formLoading.value = false
    }
  }
}

/** 加载客户列表 */
const loadCustomerList = async () => {
  try {
    const data = await CustomerApi.getCustomerPage({ pageNo: 1, pageSize: 100 })
    customerList.value = data.list
  } catch {}
}

/** 提交表单 */
const submitForm = async () => {
  await formRef.value?.validate()
  formLoading.value = true
  try {
    const data = { ...formData }
    if (formType.value === 'create') {
      await PrepaymentApi.createOrderPrepayment(data)
      ElMessage.success('新增成功')
    } else {
      await PrepaymentApi.updateOrderPrepayment(data)
      ElMessage.success('修改成功')
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.id = undefined
  formData.customerId = undefined as any
  formData.paymentType = 1
  formData.paymentAmount = 0
  formData.advanceAmount = 0
  formData.paymentMethod = 1
  formData.paymentDate = undefined
  formData.paymentImages = undefined
  formData.remark = undefined
  formRef.value?.resetFields()
}

defineExpose({ open })
</script>
