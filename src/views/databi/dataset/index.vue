<template>
  <div class="dataset-container">
    <!-- 左侧目录树 -->
    <div class="folder-panel">
      <div class="folder-header">
        <span>目录</span>
      </div>
      <el-scrollbar height="calc(100vh - 260px)">
        <div class="folder-all" :class="{ active: !queryParams.folderId }" @click="handleClearFolder">
          <Icon icon="ep:files" class="mr-5px" /> 全部数据集
        </div>
        <el-tree
          ref="folderTreeRef"
          :data="folderTree"
          :props="{ label: 'name', children: 'children' }"
          default-expand-all
          highlight-current
          node-key="id"
          @node-click="handleFolderClick"
        >
          <template #default="{ data }">
            <span class="folder-node">
              <Icon icon="ep:folder" class="mr-5px" />
              {{ data.name }}
            </span>
          </template>
        </el-tree>
      </el-scrollbar>
    </div>

    <!-- 右侧列表 -->
    <div class="list-panel">
      <ContentWrap>
        <!-- 搜索工作栏 -->
        <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
          <el-form-item label="名称" prop="name">
            <el-input v-model="queryParams.name" placeholder="请输入数据集名称" clearable class="!w-240px" @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item label="类型" prop="type">
            <el-select v-model="queryParams.type" placeholder="请选择类型" clearable class="!w-160px">
              <el-option label="SQL" value="SQL" />
              <el-option label="Excel" value="Excel" />
              <el-option label="API" value="API" />
              <el-option label="JOIN" value="JOIN" />
            </el-select>
          </el-form-item>
          <el-form-item label="状态" prop="status">
            <el-select v-model="queryParams.status" placeholder="请选择状态" clearable class="!w-160px">
              <el-option label="正常" :value="0" />
              <el-option label="禁用" :value="1" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
            <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
            <el-dropdown v-if="checkPermi(['databi:dataset:create'])" @command="handleCreateCommand" class="ml-12px">
              <el-button type="primary" plain>
                <Icon icon="ep:plus" class="mr-5px" /> 新增 <Icon icon="ep:arrow-down" class="ml-5px" />
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="SQL">SQL 查询</el-dropdown-item>
                  <el-dropdown-item command="Excel">Excel 上传</el-dropdown-item>
                  <el-dropdown-item command="API">API 接口</el-dropdown-item>
                  <el-dropdown-item command="JOIN">多表关联</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </el-form-item>
        </el-form>
      </ContentWrap>

      <ContentWrap>
        <el-table v-loading="loading" :data="list">
          <el-table-column label="编号" align="center" prop="id" width="80" />
          <el-table-column label="名称" align="center" prop="name" min-width="160" show-overflow-tooltip />
          <el-table-column label="类型" align="center" prop="type" width="100">
            <template #default="{ row }">
              <el-tag :type="typeTagMap[row.type] || 'info'">{{ row.type }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="数据源" align="center" width="140">
            <template #default="{ row }">
              {{ row.datasourceName || '-' }}
            </template>
          </el-table-column>
          <el-table-column label="缓存" align="center" width="80">
            <template #default="{ row }">
              <el-tag v-if="row.cacheEnabled" size="small" type="success">开启</el-tag>
              <span v-else class="text-muted">关闭</span>
            </template>
          </el-table-column>
          <el-table-column label="状态" align="center" prop="status" width="80">
            <template #default="{ row }">
              <el-tag :type="row.status === 0 ? 'success' : 'danger'">
                {{ row.status === 0 ? '正常' : '禁用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="创建时间" align="center" prop="createTime" width="180" :formatter="dateFormatter" />
          <el-table-column label="操作" align="center" width="280">
            <template #default="{ row }">
              <el-button link type="primary" @click="handlePreview(row)" v-hasPermi="['databi:dataset:query']">
                预览
              </el-button>
              <el-button link type="primary" @click="handleFields(row)" v-hasPermi="['databi:dataset:update']">
                字段
              </el-button>
              <el-button link type="primary" @click="openForm('update', row.id)" v-hasPermi="['databi:dataset:update']">
                编辑
              </el-button>
              <el-button link type="danger" @click="handleDelete(row.id)" v-hasPermi="['databi:dataset:delete']">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
      </ContentWrap>
    </div>
  </div>

  <!-- 表单弹窗 -->
  <DatasetForm ref="formRef" @success="getList" />
  <!-- 字段管理弹窗 -->
  <DatasetFieldEditor ref="fieldEditorRef" @success="getList" />
  <!-- 数据预览弹窗 -->
  <DatasetPreview ref="previewRef" />
</template>
<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import { DatasetApi } from '@/api/databi/dataset'
import { FolderApi } from '@/api/databi/folder'
import { checkPermi } from '@/utils/permission'
import DatasetForm from './DatasetForm.vue'
import DatasetFieldEditor from './DatasetFieldEditor.vue'
import DatasetPreview from './DatasetPreview.vue'

defineOptions({ name: 'DatabiDataset' })

const message = useMessage()
const loading = ref(true)
const total = ref(0)
const list = ref([])
const folderTree = ref<any[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: '',
  type: undefined as string | undefined,
  status: undefined as number | undefined,
  folderId: undefined as number | undefined
})
const queryFormRef = ref()
const folderTreeRef = ref()

const typeTagMap: Record<string, string> = {
  SQL: '',
  Excel: 'success',
  API: 'warning',
  JOIN: 'danger'
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await DatasetApi.getDatasetPage(queryParams)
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
  queryFormRef.value.resetFields()
  queryParams.folderId = undefined
  folderTreeRef.value?.setCurrentKey(null)
  handleQuery()
}

const handleFolderClick = (data: any) => {
  queryParams.folderId = data.id
  handleQuery()
}

const handleClearFolder = () => {
  queryParams.folderId = undefined
  folderTreeRef.value?.setCurrentKey(null)
  handleQuery()
}

const formRef = ref()
const fieldEditorRef = ref()
const previewRef = ref()

const openForm = (type: string, id?: number, datasetType?: string) => {
  formRef.value.open(type, id, datasetType)
}

const handleCreateCommand = (command: string) => {
  openForm('create', undefined, command)
}

const handlePreview = (row: any) => {
  previewRef.value.open(row.id)
}

const handleFields = (row: any) => {
  fieldEditorRef.value.open(row.id)
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await DatasetApi.deleteDataset(id)
    message.success('删除成功')
    await getList()
  } catch {}
}

/** 加载文件夹树 */
const loadFolderTree = async () => {
  try {
    folderTree.value = await FolderApi.getFolderTree(2) // 2=数据集
  } catch {}
}

onMounted(() => {
  getList()
  loadFolderTree()
})
</script>
<style scoped lang="scss">
.dataset-container {
  display: flex;
  gap: 16px;
  height: 100%;
}

.folder-panel {
  flex: 0 0 220px;
  background: #fff;
  border-radius: 4px;
  padding: 16px;
  border: 1px solid #ebeef5;
}

.folder-header {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #ebeef5;
}

.folder-node {
  display: flex;
  align-items: center;
  font-size: 13px;
}

.folder-all {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  margin-bottom: 8px;
  font-size: 13px;
  color: #606266;
  cursor: pointer;
  border-radius: 4px;
  border-bottom: 1px solid #ebeef5;

  &:hover {
    background-color: #f5f7fa;
  }

  &.active {
    background-color: #ecf5ff;
    color: #409eff;
  }
}

.list-panel {
  flex: 1;
  min-width: 0;
}

.text-muted {
  color: #c0c4cc;
  font-size: 12px;
}

.mr-5px {
  margin-right: 5px;
}

.ml-5px {
  margin-left: 5px;
}
</style>
