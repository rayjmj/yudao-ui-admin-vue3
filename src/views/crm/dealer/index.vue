<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="经销商名" prop="name">
        <el-input v-model="queryParams.name" placeholder="请输入经销商名称" clearable @keyup.enter="handleQuery" class="!w-240px" />
      </el-form-item>
      <el-form-item label="编号" prop="dealerNo">
        <el-input v-model="queryParams.dealerNo" placeholder="请输入经销商编号" clearable @keyup.enter="handleQuery" class="!w-240px" />
      </el-form-item>
      <el-form-item label="级别" prop="level">
        <el-select v-model="queryParams.level" placeholder="请选择级别" clearable class="!w-240px">
          <el-option label="总代" :value="1" />
          <el-option label="省代" :value="2" />
          <el-option label="市代" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable class="!w-240px">
          <el-option label="正常" :value="0" />
          <el-option label="冻结" :value="1" />
          <el-option label="终止" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:dealer:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
        <el-button type="success" plain @click="handleExport" :loading="exportLoading" v-hasPermi="['crm:dealer:export']">
          <Icon icon="ep:download" class="mr-5px" /> 导出
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="编号" align="center" prop="dealerNo" width="140px" />
      <el-table-column label="经销商名称" align="center" prop="name" width="180px" />
      <el-table-column label="级别" align="center" prop="level" width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.level === 1" type="danger">总代</el-tag>
          <el-tag v-else-if="scope.row.level === 2" type="warning">省代</el-tag>
          <el-tag v-else-if="scope.row.level === 3" type="info">市代</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="联系人" align="center" prop="contactPerson" width="120px" />
      <el-table-column label="手机" align="center" prop="mobile" width="130px" />
      <el-table-column label="许可证号" align="center" prop="licenseNo" width="160px" />
      <el-table-column label="许可证到期" align="center" prop="licenseExpireDate" width="120px">
        <template #default="scope">
          <span :class="isExpiringSoon(scope.row.licenseExpireDate) ? 'text-red-500 font-bold' : ''">
            {{ scope.row.licenseExpireDate }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status" width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" type="success">正常</el-tag>
          <el-tag v-else-if="scope.row.status === 1" type="warning">冻结</el-tag>
          <el-tag v-else-if="scope.row.status === 2" type="danger">终止</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180px" />
      <el-table-column label="操作" align="center" width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:dealer:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:dealer:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <DealerForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { DealerApi, DealerVO } from '@/api/crm/dealer'
import DealerForm from './DealerForm.vue'

defineOptions({ name: 'CrmDealer' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<DealerVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1, pageSize: 10,
  name: undefined, dealerNo: undefined, level: undefined, status: undefined
})
const queryFormRef = ref()
const exportLoading = ref(false)

const isExpiringSoon = (date: string) => {
  if (!date) return false
  const d = new Date(date)
  const now = new Date()
  const diff = (d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  return diff <= 30 && diff >= 0
}

const getList = async () => {
  loading.value = true
  try {
    const data = await DealerApi.getDealerPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }

const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await DealerApi.deleteDealer(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

const handleExport = async () => {
  try {
    await message.exportConfirm()
    exportLoading.value = true
    const data = await DealerApi.exportDealer(queryParams)
    download.excel(data, '经销商.xls')
  } catch {} finally { exportLoading.value = false }
}

onMounted(async () => { await getList() })
</script>
