<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="检验单号" prop="inspectionNo">
        <el-input v-model="queryParams.inspectionNo" placeholder="请输入检验单号" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="检验类型" prop="inspectionType">
        <el-select v-model="queryParams.inspectionType" placeholder="请选择" clearable class="!w-240px">
          <el-option label="IQC来料检验" :value="1" />
          <el-option label="OQC出货检验" :value="2" />
          <el-option label="过程检验" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="检验结果" prop="result">
        <el-select v-model="queryParams.result" placeholder="请选择" clearable class="!w-240px">
          <el-option label="待检" :value="0" />
          <el-option label="合格" :value="1" />
          <el-option label="不合格" :value="2" />
          <el-option label="让步接收" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:quality-inspection:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="检验单号" align="center" prop="inspectionNo" width="180px" />
      <el-table-column label="检验类型" align="center" prop="inspectionType" width="130px">
        <template #default="scope">
          <el-tag v-if="scope.row.inspectionType === 1">IQC来料检验</el-tag>
          <el-tag v-else-if="scope.row.inspectionType === 2" type="success">OQC出货检验</el-tag>
          <el-tag v-else-if="scope.row.inspectionType === 3" type="warning">过程检验</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="产品" align="center" prop="productName" width="160px" />
      <el-table-column label="批次号" align="center" prop="batchNo" width="150px" />
      <el-table-column label="送检数量" align="center" prop="quantity" width="100px" />
      <el-table-column label="抽检数量" align="center" prop="sampleQuantity" width="100px" />
      <el-table-column label="检验日期" align="center" prop="inspectionDate" :formatter="dateFormatter2" width="120px" />
      <el-table-column label="检验结果" align="center" prop="result" width="110px">
        <template #default="scope">
          <el-tag v-if="scope.row.result === 0" type="info">待检</el-tag>
          <el-tag v-else-if="scope.row.result === 1" type="success">合格</el-tag>
          <el-tag v-else-if="scope.row.result === 2" type="danger">不合格</el-tag>
          <el-tag v-else-if="scope.row.result === 3" type="warning">让步接收</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180px" />
      <el-table-column label="操作" align="center" width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['erp:quality-inspection:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['erp:quality-inspection:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <InspectionForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter, dateFormatter2 } from '@/utils/formatTime'
import { QualityInspectionApi, QualityInspectionVO } from '@/api/erp/quality/inspection'
import InspectionForm from './InspectionForm.vue'

defineOptions({ name: 'ErpQualityInspection' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<QualityInspectionVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, inspectionNo: undefined, inspectionType: undefined, result: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await QualityInspectionApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await QualityInspectionApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
