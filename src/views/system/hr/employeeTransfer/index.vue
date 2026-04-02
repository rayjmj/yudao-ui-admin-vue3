<template>
  <ContentWrap>
    <el-form ref="queryFormRef" :inline="true" :model="queryParams" class="-mb-15px" label-width="80px">
      <el-form-item label="异动类型" prop="transferType">
        <el-select v-model="queryParams.transferType" class="!w-200px" clearable placeholder="请选择">
          <el-option label="调岗" :value="1" />
          <el-option label="调薪" :value="2" />
          <el-option label="晋升" :value="3" />
          <el-option label="降级" :value="4" />
          <el-option label="转正" :value="5" />
          <el-option label="离职" :value="6" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" class="!w-200px" clearable placeholder="请选择">
          <el-option label="草稿" :value="0" />
          <el-option label="审批中" :value="1" />
          <el-option label="已生效" :value="2" />
          <el-option label="已驳回" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon class="mr-5px" icon="ep:search" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon class="mr-5px" icon="ep:refresh" /> 重置</el-button>
        <el-button v-hasPermi="['system:hr-employee-transfer:create']" plain type="primary" @click="handleCreate()">
          <Icon class="mr-5px" icon="ep:plus" /> 新建异动
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column align="center" label="编号" prop="id" width="80" />
      <el-table-column align="center" label="员工ID" prop="employeeId" width="100" />
      <el-table-column align="center" label="异动类型" prop="transferType" width="100">
        <template #default="{ row }">{{ transferTypeMap[row.transferType] || '未知' }}</template>
      </el-table-column>
      <el-table-column align="center" label="生效日期" prop="effectiveDate" width="120" />
      <el-table-column align="center" label="原部门" prop="oldDeptId" width="100" />
      <el-table-column align="center" label="新部门" prop="newDeptId" width="100" />
      <el-table-column align="center" label="原职级" prop="oldJobLevel" width="80" />
      <el-table-column align="center" label="新职级" prop="newJobLevel" width="80" />
      <el-table-column align="center" label="异动原因" prop="reason" show-overflow-tooltip />
      <el-table-column align="center" label="状态" prop="status" width="100">
        <template #default="{ row }">
          <el-tag :type="statusTagType[row.status]">{{ statusMap[row.status] }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column align="center" label="操作" width="240">
        <template #default="{ row }">
          <el-button v-hasPermi="['system:hr-employee-transfer:query']" link type="primary" @click="handleDetail(row)">详情</el-button>
          <el-button v-if="row.status === 0 || row.status === 3" v-hasPermi="['system:hr-employee-transfer:update']" link type="primary" @click="handleUpdate(row)">编辑</el-button>
          <el-button v-if="row.status === 0" v-hasPermi="['system:hr-employee-transfer:update']" link type="success" @click="handleEffect(row)">生效</el-button>
          <el-button v-if="row.status === 0" v-hasPermi="['system:hr-employee-transfer:delete']" link type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination v-model:limit="queryParams.pageSize" v-model:page="queryParams.pageNo" :total="total" @pagination="getList" />
  </ContentWrap>

  <TransferForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { EmployeeTransferApi } from '@/api/system/hr/employeeTransfer'
import TransferForm from './TransferForm.vue'

defineOptions({ name: 'HrEmployeeTransfer' })

const message = useMessage()
const loading = ref(true)
const total = ref(0)
const list = ref<any[]>([])
const queryParams = reactive({
  pageNo: 1, pageSize: 10,
  transferType: undefined as number | undefined,
  status: undefined as number | undefined
})
const queryFormRef = ref()
const formRef = ref()

const transferTypeMap: Record<number, string> = {
  1: '调岗', 2: '调薪', 3: '晋升', 4: '降级', 5: '转正', 6: '离职'
}
const statusMap: Record<number, string> = { 0: '草稿', 1: '审批中', 2: '已生效', 3: '已驳回' }
const statusTagType: Record<number, string> = { 0: 'info', 1: 'warning', 2: 'success', 3: 'danger' }

const getList = async () => {
  loading.value = true
  try {
    const data = await EmployeeTransferApi.getTransferPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value?.resetFields(); handleQuery() }
const handleCreate = () => { formRef.value?.open('create') }
const handleUpdate = (row: any) => { formRef.value?.open('update', row.id) }
const handleDetail = (row: any) => { formRef.value?.open('detail', row.id) }

const handleEffect = async (row: any) => {
  try {
    await message.confirm('确认生效该异动记录？将自动更新员工档案。')
    await EmployeeTransferApi.effectTransfer(row.id)
    message.success('生效成功')
    await getList()
  } catch {}
}

const handleDelete = async (row: any) => {
  try {
    await message.delConfirm()
    await EmployeeTransferApi.deleteTransfer(row.id)
    message.success('删除成功')
    await getList()
  } catch {}
}

onMounted(() => { getList() })
</script>
