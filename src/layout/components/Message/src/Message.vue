<script lang="ts" setup>
import { formatDate } from '@/utils/formatTime'
import * as NotifyMessageApi from '@/api/system/notify/message'
import type { NotifyMessageVO } from '@/api/system/notify/message'
import { parseNotifyBpmParams, parseNotifyMeetingParams } from '@/api/system/notify/message'
import { useUserStoreWithOut } from '@/store/modules/user'
import { propTypes } from '@/utils/propTypes'
import { useI18n } from '@/hooks/web/useI18n'

defineOptions({ name: 'Message' })

defineProps({
  color: propTypes.string.def('')
})

const { t } = useI18n()
const router = useRouter()
const userStore = useUserStoreWithOut()
const activeName = ref('notice')
const unreadCount = ref(0) // 未读消息数量
const list = ref<NotifyMessageVO[]>([]) // 消息列表
const listLoading = ref(false)

// 获得消息列表
const getList = async () => {
  listLoading.value = true
  try {
    list.value = await NotifyMessageApi.getUnreadNotifyMessageList()
    unreadCount.value = 0
  } finally {
    listLoading.value = false
  }
}

// 获得未读消息数
const getUnreadCount = async () => {
  NotifyMessageApi.getUnreadNotifyMessageCount().then((data) => {
    unreadCount.value = data
  })
}

// 跳转我的站内信
const goMyList = () => {
  router.push({ name: 'MyNotifyMessage' })
}

// 是否为审批类消息（可跳转流程详情）
const getBpmParams = (item: NotifyMessageVO) => parseNotifyBpmParams(item)

// 点击某条消息：标记已读，若是审批类则跳转流程详情
const handleMessageClick = async (item: NotifyMessageVO) => {
  if (!item.readStatus) {
    await NotifyMessageApi.updateNotifyMessageRead([item.id])
    item.readStatus = true
  }
  const bpm = getBpmParams(item)
  if (bpm) {
    router.push({
      name: 'BpmProcessInstanceDetail',
      query: {
        id: bpm.processInstanceId,
        ...(bpm.taskId && { taskId: bpm.taskId }),
        ...(bpm.activityId && { activityId: bpm.activityId })
      }
    })
  }
}

// 仅跳转审批，不标记已读（用于「去审批」按钮）
const goToApprove = (item: NotifyMessageVO) => {
  const bpm = getBpmParams(item)
  if (bpm) {
    router.push({
      name: 'BpmProcessInstanceDetail',
      query: {
        id: bpm.processInstanceId,
        ...(bpm.taskId && { taskId: bpm.taskId }),
        ...(bpm.activityId && { activityId: bpm.activityId })
      }
    })
  }
}

// 会议邀请：加入会议
const getMeetingParams = (item: NotifyMessageVO) => parseNotifyMeetingParams(item)
const goToJoinMeeting = async (item: NotifyMessageVO) => {
  const params = getMeetingParams(item)
  if (!params?.meetingId) return
  try {
    const { OnlineMeetingApi } = await import('@/api/hr/onlineMeeting')
    const tokenResp = await OnlineMeetingApi.getToken(params.meetingId)
    const wsUrl = tokenResp.serverUrl?.replace(/^http/, 'ws') || ''
    const meeting = await OnlineMeetingApi.get(params.meetingId)
    const resolved = router.resolve({
      path: '/hr/meeting/online-room',
      query: {
        roomName: tokenResp.roomName,
        token: tokenResp.token,
        serverUrl: wsUrl,
        title: meeting?.title || '会议',
        meetingId: params.meetingId
      }
    })
    window.open(resolved.href, '_blank')
  } catch {
    // error handled
  }
}

// ========== 初始化 =========
onMounted(() => {
  // 首次加载小红点
  getUnreadCount()
  // 轮询刷新小红点
  setInterval(
    () => {
      if (userStore.getIsSetUser) {
        getUnreadCount()
      } else {
        unreadCount.value = 0
      }
    },
    1000 * 60 * 2
  )
})
</script>
<template>
  <ElPopover
    :width="400"
    placement="bottom"
    trigger="click"
    :show-arrow="false"
    popper-class="app-tool-header-popper el-message-popover"
    @show="getList"
  >
    <template #reference>
      <!-- attrs 会合并到 reference 唯一根节点；药丸样式与 padding 必须在本节点上，与 UserInfo 一致 -->
      <div class="message message-reference app-tool-header-icon-pill">
        <ElBadge :is-dot="unreadCount > 0" class="item">
          <Icon :size="18" icon="ep:bell" :color="color" />
        </ElBadge>
      </div>
    </template>
    <ElTabs v-model="activeName" class="message-popover-tabs">
      <ElTabPane :label="t('common.messageCenter.myInternalMessage')" name="notice">
        <el-scrollbar v-loading="listLoading" class="message-list">
            <template v-if="list.length === 0 && !listLoading">
              <div class="message-empty">
                <Icon icon="ep:bell" :size="48" class="empty-icon" />
                <span>{{ t('common.messageCenter.emptyTitle') }}</span>
                <span class="empty-tip">{{ t('common.messageCenter.emptySubTitle') }}</span>
              </div>
            </template>
            <template v-else v-for="item in list" :key="item.id">
              <div
                class="message-item"
                :class="{ 'is-unread': !item.readStatus }"
                @click="handleMessageClick(item)"
              >
                <img alt="" class="message-icon" src="@/assets/imgs/avatar.gif" />
                <div class="message-content">
                  <span class="message-title">
                    {{ item.templateNickname }}：{{ item.templateContent }}
                  </span>
                  <span class="message-date">
                    {{ formatDate(item.createTime) }}
                  </span>
                  <div class="message-actions">
                    <el-button
                      v-if="getBpmParams(item)"
                      link
                      type="primary"
                      size="small"
                      @click.stop="goToApprove(item)"
                    >
                      <Icon icon="ep:edit" class="mr-4px" />
                      {{ t('common.messageCenter.goToApprove') }}
                    </el-button>
                    <el-button
                      v-if="getMeetingParams(item)"
                      link
                      type="success"
                      size="small"
                      @click.stop="goToJoinMeeting(item)"
                    >
                      <Icon icon="ep:video-camera" class="mr-4px" />
                      加入会议
                    </el-button>
                  </div>
                </div>
              </div>
            </template>
        </el-scrollbar>
      </ElTabPane>
    </ElTabs>
    <div class="el-message-popover__footer">
      <XButton
        preIcon="ep:view"
        :title="t('common.messageCenter.viewAll')"
        type="primary"
        @click="goMyList"
      />
    </div>
  </ElPopover>
</template>
<style lang="scss" scoped>
.message {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  vertical-align: middle;

  .message-reference {
    display: flex;
    align-items: center;
    justify-content: center;
    line-height: 0;
  }

  /* 勿铺满整行高度：否则 el-badge 的 is-fixed 以整块为参照，top:0 + translateY(-50%) 会让红点顶到栏外 */
  .item {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
    position: relative;
  }

  /* 顶栏靠右时，覆盖 EP 默认 translateX(100%)，避免角标被推出视口；与图标右上角对齐 */
  :deep(.el-badge__content.is-fixed.is-dot) {
    right: 0;
    top: 0;
    transform: translate(50%, -50%);
    pointer-events: none;
  }
}

.message-list {
  display: flex;
  min-height: 200px;
  max-height: 400px;
  flex-direction: column;
  padding: 0 12px;
}

.message-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  color: var(--el-text-color-secondary);

  .empty-icon {
    margin-bottom: 12px;
    color: var(--el-border-color);
  }

  .empty-tip {
    font-size: 12px;
    margin-top: 4px;
  }
}

.message-item {
  display: flex;
  align-items: flex-start;
  padding: 12px 0;
  border-bottom: 1px solid var(--el-border-color-lighter);
  cursor: pointer;
  transition: background-color 0.15s;

  &:last-child {
    border: none;
  }

  &:hover {
    background-color: var(--el-fill-color-light);
  }

  &.is-unread .message-title {
    font-weight: 500;
  }

  .message-icon {
    width: 40px;
    height: 40px;
    margin: 0 12px 0 0;
    flex-shrink: 0;
  }

  .message-content {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;

    .message-title {
      margin-bottom: 4px;
      font-size: 13px;
      line-height: 1.5;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }

    .message-date {
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }

    .message-actions {
      margin-top: 6px;
    }
  }
}
</style>
