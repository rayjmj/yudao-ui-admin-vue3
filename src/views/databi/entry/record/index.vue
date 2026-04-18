<template>
  <!-- 搜索 -->
  <ContentWrap>
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="任务" prop="taskId">
        <el-input-number
          v-model="queryParams.taskId"
          :controls="false"
          placeholder="任务ID"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column label="任务" align="center" prop="taskId" width="100" />
      <el-table-column label="提交人" align="center" prop="submitUserId" width="100" />
      <el-table-column label="提交数据" align="center" min-width="200">
        <template #default="scope">
          <el-button link type="primary" @click="scope.row._expanded = !scope.row._expanded">
            {{ scope.row._expanded ? '收起' : '查看' }}
          </el-button>
          <pre v-if="scope.row._expanded" class="text-12px p-10px bg-gray-50 mt-5px text-left">{{ JSON.stringify(scope.row.submitData, null, 2) }}</pre>
        </template>
      </el-table-column>
      <el-table-column
        label="提交时间"
        align="center"
        prop="submitTime"
        width="180"
        :formatter="dateFormatter"
      />
      <el-table-column label="写入状态" align="center" width="100">
        <template #default="scope">
          <el-tag
            :type="scope.row.writeStatus === 1 ? 'success' : scope.row.writeStatus === 2 ? 'danger' : 'warning'"
            size="small"
          >
            {{ ['待写入', '已写入', '写入失败'][scope.row.writeStatus] }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="写入信息" align="center" prop="writeMessage" min-width="200" show-overflow-tooltip />
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>
</template>
<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import { EntryApi } from '@/api/databi/entry'

defineOptions({ name: 'DatabiEntryRecord' })

const route = useRoute()

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<any[]>([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  formId: undefined as number | undefined,
  taskId: undefined as number | undefined
})
const queryFormRef = ref() // 搜索的表单

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await EntryApi.getEntryRecordPage(queryParams)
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

/** 初始化 **/
onMounted(() => {
  if (route.query.formId) {
    queryParams.formId = Number(route.query.formId)
  }
  if (route.query.taskId) {
    queryParams.taskId = Number(route.query.taskId)
  }
  getList()
})
</script>
