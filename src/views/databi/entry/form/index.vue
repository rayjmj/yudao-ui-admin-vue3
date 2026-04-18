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
      <el-form-item label="表单名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入表单名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="primary"
          plain
          @click="handleCreate"
          v-hasPermi="['databi:entry:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column label="表单名称" align="center" prop="name" min-width="160" show-overflow-tooltip />
      <el-table-column label="数据源" align="center" prop="datasourceName" width="140" show-overflow-tooltip />
      <el-table-column label="目标表" align="center" prop="targetTable" width="140" show-overflow-tooltip />
      <el-table-column label="状态" align="center" prop="status" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.status === 1 ? 'success' : 'info'" size="small">
            {{ scope.row.status === 1 ? '已发布' : '草稿' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        width="180"
        :formatter="dateFormatter"
      />
      <el-table-column label="操作" align="center" width="280" fixed="right">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="handleDesign(scope.row)"
            v-hasPermi="['databi:entry:update']"
          >
            设计
          </el-button>
          <el-button link type="primary" @click="handleTasks(scope.row)">
            任务
          </el-button>
          <el-button link type="primary" @click="handleRecords(scope.row)">
            记录
          </el-button>
          <el-button
            link
            :type="scope.row.status === 1 ? 'warning' : 'success'"
            @click="handlePublish(scope.row)"
            v-hasPermi="['databi:entry:update']"
          >
            {{ scope.row.status === 1 ? '取消发布' : '发布' }}
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['databi:entry:delete']"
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

  <!-- 设计器弹窗 -->
  <EntryFormDesigner ref="designerRef" @success="getList" />
</template>
<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import { EntryApi } from '@/api/databi/entry'
import EntryFormDesigner from './EntryFormDesigner.vue'

defineOptions({ name: 'DatabiEntryForm' })

const router = useRouter()
const message = useMessage() // 消息弹窗

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<any[]>([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: undefined
})
const queryFormRef = ref() // 搜索的表单
const designerRef = ref()

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await EntryApi.getEntryFormPage(queryParams)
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

/** 新建表单 */
const handleCreate = () => {
  designerRef.value?.open('create')
}

/** 设计表单 */
const handleDesign = (row: any) => {
  designerRef.value?.open('update', row.id)
}

/** 跳转任务 */
const handleTasks = (row: any) => {
  router.push({ path: '/databi/entry/task', query: { formId: row.id } })
}

/** 跳转记录 */
const handleRecords = (row: any) => {
  router.push({ path: '/databi/entry/record', query: { formId: row.id } })
}

/** 发布/取消发布 */
const handlePublish = async (row: any) => {
  try {
    const newStatus = row.status === 1 ? 0 : 1
    await EntryApi.updateEntryForm({ ...row, status: newStatus })
    message.success(newStatus === 1 ? '发布成功' : '已取消发布')
    await getList()
  } catch {}
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await EntryApi.deleteEntryForm(id)
    message.success('删除成功')
    await getList()
  } catch {}
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
