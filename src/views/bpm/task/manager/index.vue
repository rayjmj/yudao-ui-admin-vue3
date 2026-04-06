<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="68px"
    >
      <el-form-item :label="t('pageLabels.p2e30469899')" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          :placeholder="t('pageLabels.p5169b9ecce')"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p84e3802f60')" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
          end-:placeholder="t('pageLabels.pf4b9b2b5de')"
          start-:placeholder="t('pageLabels.p1f29196891')"
          type="daterange"
          value-format="YYYY-MM-DD HH:mm:ss"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery">
          <Icon class="mr-5px" icon="ep:search" />
          {{ t('pageLabels.pf04090805c') }}
        </el-button>
        <el-button @click="resetQuery">
          <Icon class="mr-5px" icon="ep:refresh" />
          {{ t('pageLabels.p3d81345303') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column align="center" :label="t('pageLabels.p09d316b965')" prop="processInstance.name" width="180" />
      <el-table-column
        align="center"
        :label="t('pageLabels.p89d282d2fa')"
        prop="processInstance.startUser.nickname"
        width="100"
      />
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        :label="t('pageLabels.p44042ce0bc')"
        prop="createTime"
        width="180"
      />
      <el-table-column align="center" :label="t('pageLabels.pe94d425276')" prop="name" width="180" />
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        :label="t('pageLabels.p5c82fdcd1c')"
        prop="createTime"
        width="180"
      />
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        :label="t('pageLabels.p1dd1dfcdb1')"
        prop="endTime"
        width="180"
      />
      <el-table-column align="center" :label="t('pageLabels.p9b446de324')" prop="assigneeUser.nickname" width="100" />
      <el-table-column align="center" :label="t('pageLabels.p9362372551')" prop="status" width="120">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.BPM_TASK_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column align="center" :label="t('pageLabels.pd7a83bfde0')" prop="reason" min-width="180" />
      <el-table-column align="center" :label="t('pageLabels.pa9704e1997')" prop="durationInMillis" width="160">
        <template #default="scope">
          {{ formatPast2(scope.row.durationInMillis) }}
        </template>
      </el-table-column>
      <el-table-column
        align="center"
        :label="t('pageLabels.pa11dfb553c')"
        prop="processInstanceId"
        :show-overflow-tooltip="true"
      />
      <el-table-column align="center" :label="t('pageLabels.p017af56cd5')" prop="id" :show-overflow-tooltip="true" />
      <el-table-column align="center" :label="t('pageLabels.pf3ea6d345e')" fixed="right" width="80">
        <template #default="scope">
          <el-button link type="primary" @click="handleAudit(scope.row)">{{ t('pageLabels.pbe78b20585') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      v-model:limit="queryParams.pageSize"
      v-model:page="queryParams.pageNo"
      :total="total"
      @pagination="getList"
    />
  </ContentWrap>
</template>
<script lang="ts" setup>
import { DICT_TYPE } from '@/utils/dict'
import { dateFormatter, formatPast2 } from '@/utils/formatTime'
import * as TaskApi from '@/api/bpm/task'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


// 它和【待办任务】【已办任务】的差异是，该菜单可以看全部的流程任务
defineOptions({ name: 'BpmManagerTask' })

const { push } = useRouter() // 路由

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: '',
  createTime: []
})
const queryFormRef = ref() // 搜索的表单

const message = useMessage()
/** 查询任务列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await TaskApi.getTaskManagerPage(queryParams)
    list.value = data.list
    total.value = data.total
  } catch (e) {
    list.value = []
    total.value = 0
    message.error((e as Error)?.message || '加载任务列表失败')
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

/** 处理审批按钮 */
const handleAudit = (row: any) => {
  push({
    name: 'BpmProcessInstanceDetail',
    query: {
      id: row.processInstance.id
    }
  })
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
