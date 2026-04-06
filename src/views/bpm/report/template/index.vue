<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item :label="t('pageLabels.pbbc511d06d')" prop="name">
        <el-input
          v-model="queryParams.name"
          :placeholder="t('pageLabels.p86bd4450ee')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('pageLabels.pe4e46c7235')" prop="type">
        <el-select v-model="queryParams.type" :placeholder="t('pageLabels.p778fc8f994')" clearable class="!w-160px">
          <el-option v-for="item in typeOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('pageLabels.p62e951a692')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('pageLabels.p778fc8f994')" clearable class="!w-160px">
          <el-option :label="t('pageLabels.pd4e9ca3dd4')" :value="0" />
          <el-option :label="t('pageLabels.pbe70be5a2e')" :value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('pageLabels.pf04090805c') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('pageLabels.p3d81345303') }}</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['bpm:report-template:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" />{{ t('pageLabels.p2cd9e6ce81') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column :label="t('pageLabels.p9f42dac67e')" align="center" prop="id" width="80" />
      <el-table-column :label="t('pageLabels.pbbc511d06d')" align="center" prop="name" />
      <el-table-column :label="t('pageLabels.pe4e46c7235')" align="center" prop="type" width="120">
        <template #default="{ row }">
          <el-tag>{{ getTypeName(row.type) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('pageLabels.pb2404bdd45')" align="center" width="80">
        <template #default="{ row }">
          {{ row.fields ? row.fields.length : 0 }}
        </template>
      </el-table-column>
      <el-table-column :label="t('pageLabels.p62e951a692')" align="center" prop="status" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 0 ? 'success' : 'danger'">
            {{ row.status === 0 ? '启用' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('pageLabels.pf78a70750e')" align="center" width="100">
        <template #default="{ row }">
          <el-tag v-if="row.remindEnabled" type="warning">{{ row.remindTime || '已开启' }}</el-tag>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('pageLabels.pdc35af8d69')" align="center" prop="sort" width="80" />
      <el-table-column
        :label="t('pageLabels.p84e3802f60')"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180"
      />
      <el-table-column :label="t('pageLabels.pf3ea6d345e')" align="center" width="160" fixed="right">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['bpm:report-template:update']"
          >
            {{ t('pageLabels.pa7f814c0a4') }}
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['bpm:report-template:delete']"
          >
            {{ t('pageLabels.p3755f56f2f') }}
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

  <!-- 表单弹窗 -->
  <ReportTemplateForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { ReportTemplateApi, ReportTemplateVO } from '@/api/bpm/report/template'
import ReportTemplateForm from './ReportTemplateForm.vue'

defineOptions({ name: 'BpmReportTemplate' })

const message = useMessage()
const { t } = useI18n()

/** 类型选项 */
const typeOptions = [
  { label: '日报', value: 1 },
  { label: '周报', value: 2 },
  { label: '月报', value: 3 },
  { label: '自主汇报', value: 4 },
  { label: '营业报告', value: 5 },
  { label: '销售业绩', value: 6 }
]

const getTypeName = (type: number) => {
  return typeOptions.find((item) => item.value === type)?.label || '未知'
}

const loading = ref(true)
const list = ref<ReportTemplateVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: undefined,
  type: undefined,
  status: undefined
})
const queryFormRef = ref()

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await ReportTemplateApi.getTemplatePage(queryParams)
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
    await ReportTemplateApi.deleteTemplate(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

/** 初始化 */
onMounted(() => {
  getList()
})
</script>
