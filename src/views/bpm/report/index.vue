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
      <el-form-item :label="t('pageLabels.p4f9ae590cc')" prop="templateId">
        <el-select v-model="queryParams.templateId" :placeholder="t('pageLabels.p778fc8f994')" clearable class="!w-180px">
          <el-option
            v-for="item in templateOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('pageLabels.p3c75f3646a')" prop="userId">
        <el-input
          v-model="queryParams.userId"
          :placeholder="t('pageLabels.pe2d485fd48')"
          clearable
          class="!w-160px"
        />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p5a65077544')" prop="reportDateStart">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-:placeholder="t('pageLabels.p1f29196891')"
          end-:placeholder="t('pageLabels.pf4b9b2b5de')"
          value-format="YYYY-MM-DD"
          class="!w-280px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('pageLabels.pf04090805c') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('pageLabels.p3d81345303') }}</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column :label="t('pageLabels.p9f42dac67e')" align="center" prop="id" width="80" />
      <el-table-column :label="t('pageLabels.p748d7dc7e3')" align="left" prop="title" min-width="200" />
      <el-table-column :label="t('pageLabels.p06d0f38dd2')" align="center" width="120">
        <template #default="{ row }">
          <el-tag size="small">{{ row.templateName || '-' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('pageLabels.p3c75f3646a')" align="center" width="120">
        <template #default="{ row }">
          {{ row.userNickname || row.userId }}
        </template>
      </el-table-column>
      <el-table-column :label="t('pageLabels.p5a65077544')" align="center" prop="reportDate" width="120" />
      <el-table-column :label="t('pageLabels.pe8dd46246c')" align="center" width="100">
        <template #default="{ row }">
          {{ row.readCount || 0 }}/{{ (row.receivers && row.receivers.length) || '-' }}
        </template>
      </el-table-column>
      <el-table-column :label="t('pageLabels.pcf51056243')" align="center" prop="commentCount" width="80" />
      <el-table-column :label="t('pageLabels.p62e951a692')" align="center" width="80">
        <template #default="{ row }">
          <el-tag :type="row.status === 0 ? 'warning' : 'success'" size="small">
            {{ row.status === 0 ? '草稿' : '已提交' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('pageLabels.p84e3802f60')"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180"
      />
      <el-table-column :label="t('pageLabels.pf3ea6d345e')" align="center" width="100" fixed="right">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="handleDetail(scope.row.id)"
          >
            {{ t('pageLabels.pf7acefd2d4') }}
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
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { ReportApi, ReportVO } from '@/api/bpm/report/report'
import { ReportTemplateApi, ReportTemplateVO } from '@/api/bpm/report/template'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'BpmReport' })

const router = useRouter()

const loading = ref(true)
const list = ref<ReportVO[]>([])
const total = ref(0)
const dateRange = ref<string[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 20,
  templateId: undefined as number | undefined,
  userId: undefined as number | undefined,
  reportDateStart: undefined as string | undefined,
  reportDateEnd: undefined as string | undefined,
})
const queryFormRef = ref()

// 模板选项
const templateOptions = ref<ReportTemplateVO[]>([])
const loadTemplateOptions = async () => {
  try {
    templateOptions.value = await ReportTemplateApi.getTemplateSimpleList()
  } catch (e) {}
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    // 处理日期范围
    if (dateRange.value && dateRange.value.length === 2) {
      queryParams.reportDateStart = dateRange.value[0]
      queryParams.reportDateEnd = dateRange.value[1]
    } else {
      queryParams.reportDateStart = undefined
      queryParams.reportDateEnd = undefined
    }
    const data = await ReportApi.getReportPage(queryParams)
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
  dateRange.value = []
  queryFormRef.value?.resetFields()
  handleQuery()
}

/** 查看详情 */
const handleDetail = (id: number) => {
  router.push({ name: 'BpmReportDetail', query: { id } })
}

/** 初始化 */
onMounted(() => {
  loadTemplateOptions()
  getList()
})
</script>
