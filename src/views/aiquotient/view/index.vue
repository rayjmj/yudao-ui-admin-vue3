<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="90px">
      <el-form-item label="数据源" prop="datasourceId">
        <el-select v-model="queryParams.datasourceId" placeholder="请选择数据源" clearable class="!w-240px"
                   @change="handleQuery">
          <el-option v-for="ds in datasourceList" :key="ds.id" :label="ds.name" :value="ds.id" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button type="primary" plain @click="openForm('create')"
                   v-hasPermi="['ai:aq-view:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column label="视图名称" align="center" prop="viewName" />
      <el-table-column label="描述" align="center" prop="viewComment" show-overflow-tooltip />
      <el-table-column label="SQL" align="center" prop="viewSql" show-overflow-tooltip width="300" />
      <el-table-column label="状态" align="center" prop="status">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" type="success">启用</el-tag>
          <el-tag v-else type="info">禁用</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="180">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row)"
                     v-hasPermi="['ai:aq-view:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)"
                     v-hasPermi="['ai:aq-view:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </ContentWrap>

  <!-- 表单弹窗 -->
  <el-dialog :title="formTitle" v-model="dialogVisible" width="650px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
      <el-form-item label="数据源" prop="datasourceId">
        <el-select v-model="formData.datasourceId" placeholder="请选择数据源" class="!w-full">
          <el-option v-for="ds in datasourceList" :key="ds.id" :label="ds.name" :value="ds.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="视图名称" prop="viewName">
        <el-input v-model="formData.viewName" placeholder="在 M-Schema 中显示的表名" />
      </el-form-item>
      <el-form-item label="描述" prop="viewComment">
        <el-input v-model="formData.viewComment" placeholder="视图用途说明" />
      </el-form-item>
      <el-form-item label="SQL 定义" prop="viewSql">
        <el-input v-model="formData.viewSql" type="textarea" :rows="6" placeholder="SELECT ... FROM ..." />
      </el-form-item>
      <el-form-item label="列定义" prop="columns">
        <el-input v-model="formData.columns" type="textarea" :rows="4"
                  placeholder='[{"name":"col1","type":"varchar","comment":"说明"}]' />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio :value="0">启用</el-radio>
          <el-radio :value="1">禁用</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="submitting">确 定</el-button>
    </template>
  </el-dialog>
</template>
<script lang="ts" setup>
import { AqViewApi, AqViewVO } from '@/api/aiquotient/view'
import { AqDatasourceApi } from '@/api/aiquotient/datasource'

defineOptions({ name: 'AqView' })

const message = useMessage()

const loading = ref(false)
const list = ref<AqViewVO[]>([])
const datasourceList = ref<any[]>([])
const queryParams = reactive({ datasourceId: undefined as number | undefined })
const queryFormRef = ref()

/** 查询列表 */
const getList = async () => {
  if (!queryParams.datasourceId) {
    list.value = []
    return
  }
  loading.value = true
  try {
    list.value = await AqViewApi.getViewList(queryParams.datasourceId)
  } finally {
    loading.value = false
  }
}

const handleQuery = () => getList()

/** 表单 */
const dialogVisible = ref(false)
const formTitle = ref('')
const formRef = ref()
const submitting = ref(false)
const formData = ref<AqViewVO>({
  datasourceId: undefined as any, viewName: '', viewComment: '', viewSql: '', columns: '', status: 0
})
const formRules = {
  datasourceId: [{ required: true, message: '请选择数据源', trigger: 'change' }],
  viewName: [{ required: true, message: '请输入视图名称', trigger: 'blur' }],
  viewSql: [{ required: true, message: '请输入 SQL 定义', trigger: 'blur' }]
}

const openForm = (type: string, row?: AqViewVO) => {
  formTitle.value = type === 'create' ? '新增虚拟视图' : '编辑虚拟视图'
  if (type === 'update' && row) {
    formData.value = { ...row }
  } else {
    formData.value = {
      datasourceId: queryParams.datasourceId || undefined as any,
      viewName: '', viewComment: '', viewSql: '', columns: '', status: 0
    }
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  await formRef.value?.validate()
  submitting.value = true
  try {
    if (formData.value.id) {
      await AqViewApi.updateView(formData.value)
      message.success('更新成功')
    } else {
      await AqViewApi.createView(formData.value)
      message.success('创建成功')
    }
    dialogVisible.value = false
    await getList()
  } finally {
    submitting.value = false
  }
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await AqViewApi.deleteView(id)
    message.success('删除成功')
    await getList()
  } catch {}
}

/** 初始化 */
onMounted(async () => {
  datasourceList.value = await AqDatasourceApi.getDatasourceList()
})
</script>
