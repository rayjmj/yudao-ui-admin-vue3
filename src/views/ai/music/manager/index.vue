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
      <el-form-item :label="t('ai.music.manager.userId')" prop="userId">
        <GenericRemoteIdSelect
          v-model="queryParams.userId"
          class="!w-240px"
          :placeholder="t('ai.music.manager.userIdPlaceholder')"
          :build-params="(kw) => ({ keyword: kw || undefined })"
          :load-page="UserApi.getUserPage"
          :load-one="UserApi.getUser"
          :label-formatter="(u) => `${u.nickname}（${u.username}）`"
        />
      </el-form-item>
      <el-form-item :label="t('ai.music.manager.title')" prop="title">
        <el-input
          v-model="queryParams.title"
          :placeholder="t('ai.music.manager.titlePlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('ai.music.manager.status')" prop="status">
        <el-select
          v-model="queryParams.status"
          :placeholder="t('ai.music.manager.statusPlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.AI_MUSIC_STATUS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('ai.music.manager.generateMode')" prop="generateMode">
        <el-select
          v-model="queryParams.generateMode"
          :placeholder="t('ai.music.manager.generateModePlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.AI_GENERATE_MODE)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('ai.music.manager.createTime')" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          :start-placeholder="t('ai.music.manager.createTimeStartPlaceholder')"
          :end-placeholder="t('ai.music.manager.createTimeEndPlaceholder')"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('ai.music.manager.publicStatus')" prop="publicStatus">
        <el-select
          v-model="queryParams.publicStatus"
          :placeholder="t('ai.music.manager.publicStatusPlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getBoolDictOptions(DICT_TYPE.INFRA_BOOLEAN_STRING)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery">
          <Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}
        </el-button>
        <el-button @click="resetQuery">
          <Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column :label="t('ai.music.manager.table.id')" align="center" prop="id" width="180" fixed="left" />
      <el-table-column :label="t('ai.music.manager.table.title')" align="center" prop="title" width="180px" fixed="left" />
      <el-table-column :label="t('ai.music.manager.table.user')" align="center" prop="userId" width="180">
        <template #default="scope">
          <span>{{ userNicknameMap[scope.row.userId] ?? '…' }}</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('ai.music.manager.table.status')" align="center" prop="status" width="100">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.AI_MUSIC_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column :label="t('ai.music.manager.table.model')" align="center" prop="model" width="180" />
      <el-table-column :label="t('ai.music.manager.table.content')" align="center" width="180">
        <template #default="{ row }">
          <el-link
            v-if="row.audioUrl?.length > 0"
            type="primary"
            :href="row.audioUrl"
            target="_blank"
          >
            {{ t('ai.music.manager.table.audio') }}
          </el-link>
          <el-link
            v-if="row.videoUrl?.length > 0"
            type="primary"
            :href="row.videoUrl"
            target="_blank"
            class="!pl-5px"
          >
            {{ t('ai.music.manager.table.video') }}
          </el-link>
          <el-link
            v-if="row.imageUrl?.length > 0"
            type="primary"
            :href="row.imageUrl"
            target="_blank"
            class="!pl-5px"
          >
            {{ t('ai.music.manager.table.cover') }}
          </el-link>
        </template>
      </el-table-column>
      <el-table-column :label="t('ai.music.manager.table.duration')" align="center" prop="duration" width="100" />
      <el-table-column :label="t('ai.music.manager.table.prompt')" align="center" prop="prompt" width="180" />
      <el-table-column :label="t('ai.music.manager.table.lyric')" align="center" prop="lyric" width="180" />
      <el-table-column :label="t('ai.music.manager.table.description')" align="center" prop="gptDescriptionPrompt" width="180" />
      <el-table-column :label="t('ai.music.manager.table.generateMode')" align="center" prop="generateMode" width="100">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.AI_GENERATE_MODE" :value="scope.row.generateMode" />
        </template>
      </el-table-column>
      <el-table-column :label="t('ai.music.manager.table.tags')" align="center" prop="tags" width="180">
        <template #default="scope">
          <el-tag v-for="tag in scope.row.tags" :key="tag" round class="ml-2px">
            {{ tag }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('ai.music.manager.table.publicStatus')" align="center" prop="publicStatus">
        <template #default="scope">
          <el-switch
            v-model="scope.row.publicStatus"
            :active-value="true"
            :inactive-value="false"
            @change="handleUpdatePublicStatusChange(scope.row)"
            :disabled="scope.row.status !== AiMusicStatusEnum.SUCCESS"
          />
        </template>
      </el-table-column>
      <el-table-column :label="t('ai.music.manager.table.taskId')" align="center" prop="taskId" width="180" />
      <el-table-column :label="t('ai.music.manager.table.errorMessage')" align="center" prop="errorMessage" />
      <el-table-column
        :label="t('ai.music.manager.table.createTime')"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column :label="t('ai.music.manager.table.actions')" align="center" width="100" fixed="right">
        <template #default="scope">
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['ai:music:delete']"
          >
            {{ t('ai.music.manager.table.delete') }}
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
import { getIntDictOptions, getBoolDictOptions, DICT_TYPE } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import { MusicApi, MusicVO } from '@/api/ai/music'
import * as UserApi from '@/api/system/user'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import { AiMusicStatusEnum } from '@/views/ai/utils/constants'

/** AI 音乐 列表 */
defineOptions({ name: 'AiMusicManager' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const list = ref<MusicVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  userId: undefined,
  title: undefined,
  status: undefined,
  generateMode: undefined,
  createTime: [],
  publicStatus: undefined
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
    const data = await MusicApi.getMusicPage(queryParams)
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
    await MusicApi.deleteMusic(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 修改是否发布 */
const handleUpdatePublicStatusChange = async (row: MusicVO) => {
  try {
    // 修改状态的二次确认
    const text = row.publicStatus ? t('ai.music.manager.public') : t('ai.music.manager.private')
    await message.confirm(t('ai.music.manager.confirmUpdatePublicStatus', { text }))
    // 发起修改状态
    await MusicApi.updateMusic({
      id: row.id,
      publicStatus: row.publicStatus
    })
    await getList()
  } catch {
    row.publicStatus = !row.publicStatus
  }
}

/** 初始化 **/
onMounted(async () => {
  getList()
})
</script>
