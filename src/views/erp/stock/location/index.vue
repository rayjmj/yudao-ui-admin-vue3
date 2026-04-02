<!-- ERP 仓库库位列表 -->
<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="80px"
    >
      <el-form-item label="仓库" prop="warehouseId">
        <el-select
          v-model="queryParams.warehouseId"
          placeholder="请选择仓库"
          clearable
          filterable
          class="!w-240px"
        >
          <el-option
            v-for="warehouse in warehouseList"
            :key="warehouse.id"
            :label="warehouse.name"
            :value="warehouse.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="库位编码" prop="locationCode">
        <el-input
          v-model="queryParams.locationCode"
          placeholder="请输入库位编码"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="库区编码" prop="areaCode">
        <el-input
          v-model="queryParams.areaCode"
          placeholder="请输入库区编码"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="温控类型" prop="temperature">
        <el-select
          v-model="queryParams.temperature"
          placeholder="请选择温控类型"
          clearable
          class="!w-240px"
        >
          <el-option label="常温" :value="1" />
          <el-option label="阴凉" :value="2" />
          <el-option label="冷藏" :value="3" />
          <el-option label="冷冻" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择状态"
          clearable
          class="!w-240px"
        >
          <el-option label="启用" :value="0" />
          <el-option label="停用" :value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['erp:warehouse-location:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['erp:warehouse-location:export']"
        >
          <Icon icon="ep:download" class="mr-5px" /> 导出
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="库位编码" align="center" prop="locationCode" width="160px" />
      <el-table-column label="库位名称" align="center" prop="locationName" width="160px" />
      <el-table-column label="所属仓库" align="center" prop="warehouseName" width="140px" />
      <el-table-column label="库区" align="center" prop="areaCode" width="80px" />
      <el-table-column label="货架" align="center" prop="shelfCode" width="80px" />
      <el-table-column label="层数" align="center" prop="level" width="60px" />
      <el-table-column label="温控类型" align="center" prop="temperature" width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.temperature === 1">常温</el-tag>
          <el-tag v-else-if="scope.row.temperature === 2" type="info">阴凉</el-tag>
          <el-tag v-else-if="scope.row.temperature === 3" type="warning">冷藏</el-tag>
          <el-tag v-else-if="scope.row.temperature === 4" type="danger">冷冻</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="最大容量" align="center" prop="capacity" width="100px" />
      <el-table-column label="已占用" align="center" prop="usedCapacity" width="100px">
        <template #default="scope">
          <span
            :class="
              scope.row.capacity && scope.row.usedCapacity >= scope.row.capacity
                ? 'text-red-500 font-bold'
                : ''
            "
          >
            {{ scope.row.usedCapacity ?? 0 }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status" width="80px">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" type="success">启用</el-tag>
          <el-tag v-else type="danger">停用</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column label="操作" align="center" width="140px" fixed="right">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['erp:warehouse-location:update']"
          >
            编辑
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['erp:warehouse-location:delete']"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <WarehouseLocationForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { WarehouseLocationApi, WarehouseLocationVO } from '@/api/erp/stock/location'
import WarehouseLocationForm from './WarehouseLocationForm.vue'
import { WarehouseApi } from '@/api/erp/stock/warehouse'

/** ERP 仓库库位列表 */
defineOptions({ name: 'ErpWarehouseLocation' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<WarehouseLocationVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  warehouseId: undefined,
  locationCode: undefined,
  areaCode: undefined,
  temperature: undefined,
  status: undefined
})
const queryFormRef = ref()
const exportLoading = ref(false)
const warehouseList = ref<any[]>([])

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await WarehouseLocationApi.getWarehouseLocationPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await WarehouseLocationApi.deleteWarehouseLocation(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    await message.exportConfirm()
    exportLoading.value = true
    const data = await WarehouseLocationApi.exportWarehouseLocation(queryParams)
    download.excel(data, '仓库库位.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 初始化 **/
onMounted(async () => {
  await getList()
  warehouseList.value = await WarehouseApi.getWarehouseSimpleList()
})
</script>
