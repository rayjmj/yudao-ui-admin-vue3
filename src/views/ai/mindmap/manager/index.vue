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
      <el-form-item :label="t('pageLabels.pec750ef6f4')" prop="userId">
        <GenericRemoteIdSelect
          v-model="queryParams.userId"
          class="!w-240px"
          :placeholder="t('pageLabels.pb719fb8aa0')"
          :build-params="(kw) => ({ keyword: kw || undefined })"
          :load-page="UserApi.getUserPage"
          :load-one="UserApi.getUser"
          :label-formatter="(u) => `${u.nickname}（${u.username}）`"
        />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p2f0bb12387')" prop="prompt">
        <el-input
          v-model="queryParams.prompt"
          :placeholder="t('pageLabels.p247a58dd0a')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p84e3802f60')" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-:placeholder="t('pageLabels.p1f29196891')"
          end-:placeholder="t('pageLabels.pf4b9b2b5de')"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('pageLabels.pf04090805c') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('pageLabels.p3d81345303') }}</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column :label="t('pageLabels.p9f42dac67e')" align="center" prop="id" width="180" fixed="left" />
      <el-table-column :label="t('pageLabels.p9ba763ea34')" align="center" prop="userId" width="180">
        <template #default="scope">
          <span>{{ userNicknameMap[scope.row.userId] ?? '…' }}</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('pageLabels.p2f0bb12387')" align="center" prop="prompt" width="180" />
      <el-table-column :label="t('pageLabels.pe30aff270a')" align="center" prop="generatedContent" min-width="300" />
      <el-table-column :label="t('pageLabels.p98fd0cbd9c')" align="center" prop="model" width="180" />
      <el-table-column
        :label="t('pageLabels.p84e3802f60')"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column :label="t('pageLabels.pa38a81c9d5')" align="center" prop="errorMessage" />
      <el-table-column :label="t('pageLabels.pf3ea6d345e')" align="center" width="120" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openPreview(scope.row)"> {{ t('pageLabels.pde61aa8e1c') }} </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['ai:mind-map:delete']"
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

  <!-- 思维导图的预览 -->
  <el-drawer v-model="previewVisible" :with-header="false" size="800px">
    <Right
      v-if="previewVisible2"
      :generatedContent="previewContent"
      :isEnd="true"
      :isGenerating="false"
      :isStart="false"
    />
  </el-drawer>
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { AiMindMapApi, MindMapVO } from '@/api/ai/mindmap'
import * as UserApi from '@/api/system/user'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import Right from '@/views/ai/mindmap/index/components/Right.vue'

/** AI 思维导图 列表 */
defineOptions({ name: 'AiMindMapManager' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const list = ref<MindMapVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  userId: undefined,
  prompt: undefined,
  createTime: []
})
const queryFormRef = ref() // 搜索的表单
const userNicknameMap = reactive<Record<number, string>>({})

const ensureUserNicknames = async (rows: { userId?: number }[]) => {
  const ids = new Set<number>()
  for (const row of rows) {
    if (row.userId != null && userNicknameMap[row.userId] == null) ids.add(row.userId)
  }
  await Promise.all(
    [...ids].map(async (id) => {
      try {
        const u = await UserApi.getUser(id)
        userNicknameMap[id] = u.nickname
      } catch {
        userNicknameMap[id] = `#${id}`
      }
    })
  )
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await AiMindMapApi.getMindMapPage(queryParams)
    list.value = data.list
    total.value = data.total
    await ensureUserNicknames(data.list || [])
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

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await AiMindMapApi.deleteMindMap(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 预览操作按钮 */
const previewVisible = ref(false) // drawer 的显示隐藏
const previewVisible2 = ref(false) // right 的显示隐藏
const previewContent = ref('')
const openPreview = async (row: MindMapVO) => {
  previewVisible2.value = false
  previewVisible.value = true
  // 在 drawer 渲染完后，再渲染 right 预览，不然会报错，需要保证 width 宽度先出来
  await nextTick()
  previewVisible2.value = true
  previewContent.value = row.generatedContent
}

/** 初始化 **/
onMounted(async () => {
  getList()
})
</script>
