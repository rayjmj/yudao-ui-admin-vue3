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
      <el-form-item :label="t('ai.chat.manager.conversationId')" prop="conversationId">
        <el-input
          v-model="queryParams.conversationId"
          :placeholder="t('ai.chat.manager.conversationIdPlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('ai.chat.manager.userId')" prop="userId">
        <GenericRemoteIdSelect
          v-model="queryParams.userId"
          class="!w-240px"
          :placeholder="t('ai.chat.manager.userIdPlaceholder')"
          :build-params="(kw) => ({ keyword: kw || undefined })"
          :load-page="UserApi.getUserPage"
          :load-one="UserApi.getUser"
          :label-formatter="(u) => `${u.nickname}（${u.username}）`"
        />
      </el-form-item>
      <el-form-item :label="t('common.createTime')" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          :start-placeholder="t('common.startDate')"
          :end-placeholder="t('common.endDate')"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="反馈" prop="feedback">
        <el-select v-model="queryParams.feedback" clearable placeholder="全部" class="!w-120px" @change="handleQuery">
          <el-option label="👍 点赞" :value="1" />
          <el-option label="👎 点踩" :value="-1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column :label="t('ai.chat.manager.messageId')" align="center" prop="id" width="180" fixed="left" />
      <el-table-column
        :label="t('ai.chat.manager.conversationId')"
        align="center"
        prop="conversationId"
        width="180"
        fixed="left"
      />
      <el-table-column :label="t('ai.chat.manager.user')" align="center" prop="userId" width="180">
        <template #default="scope">
          <span>{{ userNicknameMap[scope.row.userId] ?? '…' }}</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('ai.chat.manager.role')" align="center" prop="roleName" width="180" />
      <el-table-column :label="t('ai.chat.manager.messageType')" align="center" prop="type" width="100" />
      <el-table-column :label="t('ai.chat.manager.model')" align="center" prop="model" width="180" />
      <el-table-column :label="t('ai.chat.manager.content')" align="center" prop="content" width="300" />
      <el-table-column
        :label="t('common.createTime')"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column :label="t('ai.chat.manager.replyId')" align="center" prop="replyId" width="180" />
      <el-table-column :label="t('ai.chat.manager.useContext')" align="center" prop="useContext" width="100">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.INFRA_BOOLEAN_STRING" :value="scope.row.useContext" />
        </template>
      </el-table-column>
      <el-table-column label="反馈" align="center" prop="feedback" width="80">
        <template #default="scope">
          <Icon v-if="scope.row.feedback === 1" icon="ep:thumb-up" class="text-green-500 text-16px" />
          <Icon v-else-if="scope.row.feedback === -1" icon="ep:thumb-down" class="text-red-500 text-16px" />
          <span v-else class="text-gray-300">-</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.operate')" align="center" fixed="right">
        <template #default="scope">
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['ai:chat-message:delete']"
          >
            {{ t('common.delete') }}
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
import { ChatMessageApi, ChatMessageVO } from '@/api/ai/chat/message'
import * as UserApi from '@/api/system/user'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import { DICT_TYPE } from '@/utils/dict'

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const list = ref<ChatMessageVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  conversationId: undefined,
  userId: undefined,
  content: undefined,
  createTime: [],
  feedback: undefined as number | undefined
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
    const data = await ChatMessageApi.getChatMessagePage(queryParams)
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
    await ChatMessageApi.deleteChatMessageByAdmin(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 初始化 **/
onMounted(async () => {
  getList()
})
</script>
