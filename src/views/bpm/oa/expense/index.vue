<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form ref="queryFormRef" :inline="true" :model="queryParams" class="-mb-15px" label-width="80px">
      <el-form-item :label="t('pageLabels.p4761e6b8c4')" prop="expenseType">
        <el-select v-model="queryParams.expenseType" class="!w-200px" clearable :placeholder="t('pageLabels.p382f4b5559')">
          <el-option :label="t('pageLabels.p4f074bbcbe')" :value="1" />
          <el-option :label="t('pageLabels.p578f5fe3dc')" :value="2" />
          <el-option :label="t('pageLabels.p4fb5c52c92')" :value="3" />
          <el-option :label="t('pageLabels.p5fab4c6b64')" :value="4" />
          <el-option :label="t('pageLabels.pc24eaa6a6b')" :value="5" />
          <el-option :label="t('pageLabels.p1b5f31bdd6')" :value="6" />
          <el-option :label="t('pageLabels.p1a26edf94a')" :value="7" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('pageLabels.p62e951a692')" prop="status">
        <el-select v-model="queryParams.status" class="!w-200px" clearable :placeholder="t('pageLabels.p382f4b5559')">
          <el-option :label="t('pageLabels.p0f436818c0')" :value="0" />
          <el-option :label="t('pageLabels.p07ee4e62b3')" :value="1" />
          <el-option :label="t('pageLabels.p4b3c9650f8')" :value="2" />
          <el-option :label="t('pageLabels.pe944e4d672')" :value="3" />
          <el-option :label="t('pageLabels.pb35b40fe4f')" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery">
          <Icon class="mr-5px" icon="ep:search" /> {{ t('pageLabels.pf04090805c') }}
        </el-button>
        <el-button @click="resetQuery">
          <Icon class="mr-5px" icon="ep:refresh" /> {{ t('pageLabels.p3d81345303') }}
        </el-button>
        <el-button v-hasPermi="['bpm:oa-expense:create']" plain type="primary" @click="handleCreate()">
          <Icon class="mr-5px" icon="ep:plus" /> {{ t('pageLabels.pcb9ba3217c') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column align="center" :label="t('pageLabels.p5a06b86d14')" prop="expenseNo" width="180" />
      <el-table-column align="center" :label="t('pageLabels.p4761e6b8c4')" prop="expenseType" width="100">
        <template #default="{ row }">
          {{ expenseTypeMap[row.expenseType] || '未知' }}
        </template>
      </el-table-column>
      <el-table-column align="center" :label="t('pageLabels.p824168a11b')" prop="totalAmount" width="120">
        <template #default="{ row }">
          {{ row.totalAmount ? '¥' + Number(row.totalAmount).toFixed(2) : '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" :label="t('pageLabels.p0675851fc1')" prop="description" show-overflow-tooltip />
      <el-table-column align="center" :label="t('pageLabels.p62e951a692')" prop="status" width="100">
        <template #default="{ row }">
          <el-tag :type="statusTagType[row.status]">{{ statusMap[row.status] }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :formatter="dateFormatter" align="center" :label="t('pageLabels.pe85ad6ea52')" prop="createTime" width="180" />
      <el-table-column align="center" :label="t('pageLabels.pf3ea6d345e')" width="240">
        <template #default="{ row }">
          <el-button v-hasPermi="['bpm:oa-expense:query']" link type="primary" @click="handleDetail(row)">
            {{ t('pageLabels.p4f55ee1e68') }}
          </el-button>
          <el-button v-if="row.status === 0" v-hasPermi="['bpm:oa-expense:create']" link type="success" @click="handleSubmit(row)">
            {{ t('pageLabels.p25d9be0724') }}
          </el-button>
          <el-button v-if="row.status === 0 || row.status === 3" v-hasPermi="['bpm:oa-expense:update']" link type="primary" @click="handleUpdate(row)">
            {{ t('pageLabels.pa7f814c0a4') }}
          </el-button>
          <el-button v-if="row.status === 0" v-hasPermi="['bpm:oa-expense:delete']" link type="danger" @click="handleDelete(row)">
            {{ t('pageLabels.p3755f56f2f') }}
          </el-button>
          <el-button v-if="row.processInstanceId" link type="primary" @click="handleProcessDetail(row)">
            {{ t('pageLabels.pacf014bff8') }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      v-model:limit="queryParams.pageSize"
      v-model:page="queryParams.pageNo"
      :total="total"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 表单弹窗 -->
  <ExpenseForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import * as ExpenseApi from '@/api/bpm/oa/expense'
import ExpenseForm from './ExpenseForm.vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'BpmOaExpense' })

const message = useMessage()
const router = useRouter()

const loading = ref(true)
const total = ref(0)
const list = ref<any[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  expenseType: undefined as number | undefined,
  status: undefined as number | undefined
})
const queryFormRef = ref()
const formRef = ref()

const expenseTypeMap: Record<number, string> = {
  1: '差旅', 2: '交通', 3: '餐饮', 4: '办公用品', 5: '业务招待', 6: '通讯', 7: '其他'
}
const statusMap: Record<number, string> = {
  0: '草稿', 1: '审批中', 2: '已通过', 3: '已驳回', 4: '已付款'
}
const statusTagType: Record<number, string> = {
  0: 'info', 1: 'warning', 2: 'success', 3: 'danger', 4: ''
}

const getList = async () => {
  loading.value = true
  try {
    const data = await ExpenseApi.getExpensePage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  handleQuery()
}

const handleCreate = () => {
  formRef.value?.open('create')
}

const handleUpdate = (row: any) => {
  formRef.value?.open('update', row.id)
}

const handleDetail = (row: any) => {
  formRef.value?.open('detail', row.id)
}

const handleSubmit = async (row: any) => {
  try {
    await message.confirm('确认提交审批？')
    await ExpenseApi.submitExpense(row.id)
    message.success('提交成功')
    await getList()
  } catch {}
}

const handleDelete = async (row: any) => {
  try {
    await message.delConfirm()
    await ExpenseApi.deleteExpense(row.id)
    message.success('删除成功')
    await getList()
  } catch {}
}

const handleProcessDetail = (row: any) => {
  router.push({
    name: 'BpmProcessInstanceDetail',
    query: { id: row.processInstanceId }
  })
}

onMounted(() => {
  getList()
})
</script>
