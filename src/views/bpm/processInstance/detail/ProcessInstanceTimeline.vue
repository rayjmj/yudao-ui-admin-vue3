<!-- 审批详情的右侧：审批流 -->
<template>
  <el-timeline class="timeline-wrap">
    <!-- 遍历每个审批节点 -->
    <el-timeline-item
      v-for="(activity, index) in activityNodes"
      :key="index"
      size="large"
      :icon="getApprovalNodeIcon(activity.status, activity.nodeType)"
      :color="getApprovalNodeColor(activity.status)"
    >
      <template #dot>
        <div class="timeline-dot" :style="{ backgroundColor: getNodeDotColor(activity) }">
          <img class="timeline-dot-img" :src="getApprovalNodeImg(activity.nodeType)" alt="" />
          <div
            v-if="props.showStatusIcon"
            class="timeline-dot-status"
            :style="{ backgroundColor: getApprovalNodeColor(activity.status) }"
          >
            <el-icon :size="10" color="#fff">
              <component :is="getApprovalNodeIcon(activity.status, activity.nodeType)" />
            </el-icon>
          </div>
        </div>
      </template>
      <div class="timeline-node-content" :id="`activity-task-${activity.id}-${index}`">
        <!-- 第一行：节点名称 -->
        <div class="timeline-node-header">
          <span class="timeline-node-name">
            {{ activity.name }}
            <span v-if="activity.status === TaskStatusEnum.SKIP" class="timeline-skip-tag">跳过</span>
          </span>
        </div>
        <!-- 第二行：时间 -->
        <div
          v-if="activity.status !== TaskStatusEnum.NOT_START"
          class="timeline-node-time"
        >
          {{ getApprovalNodeTime(activity) }}
        </div>
        <div v-if="activity.nodeType === NodeType.CHILD_PROCESS_NODE" class="mt-4px">
          <el-button
            type="primary"
            plain
            size="small"
            @click="handleChildProcess(activity)"
            :disabled="!activity.processInstanceId"
          >
            {{ t('bpm.processDetail.timeline.viewChildProcess') }}
          </el-button>
        </div>
        <!-- 需要自定义选择审批人 -->
        <div
          class="timeline-users-wrap"
          v-if="
            isEmpty(activity.tasks) &&
            ((CandidateStrategy.START_USER_SELECT === activity.candidateStrategy &&
              isEmpty(activity.candidateUsers)) ||
              (props.enableApproveUserSelect &&
                CandidateStrategy.APPROVE_USER_SELECT === activity.candidateStrategy))
          "
        >
          <el-tooltip :content="t('bpm.processDetail.timeline.addUserTooltip')" placement="left">
            <el-button
              class="!px-6px"
              @click="handleSelectUser(activity.id, customApproveUsers[activity.id])"
            >
              <img class="w-18px text-#ccc" src="@/assets/svgs/bpm/add-user.svg" alt="" />
            </el-button>
          </el-tooltip>
          <div
            v-for="(user, idx1) in customApproveUsers[activity.id]"
            :key="idx1"
            class="timeline-user-chip"
          >
            <el-avatar class="!m-4px" :size="24" v-if="user.avatar" :src="user.avatar" />
            <el-avatar class="!m-4px" :size="24" v-else>
              {{ user.nickname.substring(0, 1) }}
            </el-avatar>
            <span class="timeline-user-name">{{ user.nickname }}</span>
          </div>
        </div>
        <div v-else class="timeline-users-wrap">
          <!-- 情况一：遍历每个审批节点下的【进行中】task 任务 -->
          <div v-for="(task, idx) in activity.tasks" :key="idx" class="flex flex-col gap-4px">
            <div
              class="position-relative flex flex-wrap gap-4px"
              v-if="task.assigneeUser || task.ownerUser"
            >
              <!-- 信息：头像昵称 -->
              <div class="timeline-user-chip">
                <template v-if="task.assigneeUser?.avatar || task.assigneeUser?.nickname">
                  <el-avatar
                    class="!m-4px"
                    :size="24"
                    v-if="task.assigneeUser?.avatar"
                    :src="task.assigneeUser?.avatar"
                  />
                  <el-avatar class="!m-4px" :size="24" v-else>
                    {{ task.assigneeUser?.nickname.substring(0, 1) }}
                  </el-avatar>
                  <span class="timeline-user-name">{{ task.assigneeUser?.nickname }}</span>
                </template>
                <template v-else-if="task.ownerUser?.avatar || task.ownerUser?.nickname">
                  <el-avatar
                    class="!m-4px"
                    :size="24"
                    v-if="task.ownerUser?.avatar"
                    :src="task.ownerUser?.avatar"
                  />
                  <el-avatar class="!m-4px" :size="24" v-else>
                    {{ task.ownerUser?.nickname.substring(0, 1) }}
                  </el-avatar>
                  <span class="timeline-user-name">{{ task.ownerUser?.nickname }}</span>
                </template>
                <!-- 信息：任务 ICON -->
                <div
                  v-if="props.showStatusIcon && onlyStatusIconShow.includes(task.status)"
                  class="timeline-task-status"
                  :style="{ backgroundColor: statusIconMap2[task.status]?.color }"
                >
                  <Icon :size="10" :icon="statusIconMap2[task.status]?.icon" color="#FFFFFF" />
                </div>
              </div>
            </div>
            <teleport defer :to="`#activity-task-${activity.id}-${index}`">
              <div
                v-if="
                  task.reason &&
                  [NodeType.USER_TASK_NODE, NodeType.END_EVENT_NODE].includes(activity.nodeType)
                "
                class="timeline-comment"
              >
                {{ t('bpm.processDetail.timeline.approvalComment') }}：{{ task.reason }}
              </div>
              <div
                v-if="task.signPicUrl && activity.nodeType === NodeType.USER_TASK_NODE"
                class="timeline-comment"
              >
                {{ t('bpm.processDetail.timeline.sign') }}：
                <el-image
                  class="w-80px h-36px ml-4px"
                  :src="task.signPicUrl"
                  :preview-src-list="[task.signPicUrl]"
                />
              </div>
            </teleport>
          </div>
          <!-- 情况二：遍历每个审批节点下的【候选的】task 任务 -->
          <div
            v-for="(user, idx1) in activity.candidateUsers"
            :key="idx1"
            class="timeline-user-chip"
          >
            <el-avatar class="!m-4px" :size="24" v-if="user.avatar" :src="user.avatar" />
            <el-avatar class="!m-4px" :size="24" v-else>
              {{ user.nickname.substring(0, 1) }}
            </el-avatar>
            <span class="timeline-user-name">{{ user.nickname }}</span>

            <!-- 信息：任务 ICON -->
            <div
              v-if="props.showStatusIcon"
              class="timeline-task-status"
              :style="{ backgroundColor: statusIconMap2['-1']?.color }"
            >
              <Icon :size="10" :icon="statusIconMap2['-1']?.icon" color="#FFFFFF" />
            </div>
          </div>
        </div>
      </div>
    </el-timeline-item>
  </el-timeline>

  <!-- 用户选择弹窗 -->
  <UserSelectForm ref="userSelectFormRef" @confirm="handleUserSelectConfirm" />
</template>

<script lang="ts" setup>
import { formatDate } from '@/utils/formatTime'
import * as ProcessInstanceApi from '@/api/bpm/processInstance'
import { TaskStatusEnum } from '@/api/bpm/task'
import { NodeType, CandidateStrategy } from '@/components/SimpleProcessDesignerV2/src/consts'
import { isEmpty } from '@/utils/is'
import { Check, Close, Loading, Clock, Minus, Delete, ArrowDown } from '@element-plus/icons-vue'
import starterSvg from '@/assets/svgs/bpm/starter.svg'
import auditorSvg from '@/assets/svgs/bpm/auditor.svg'
import copySvg from '@/assets/svgs/bpm/copy.svg'
import conditionSvg from '@/assets/svgs/bpm/condition.svg'
import parallelSvg from '@/assets/svgs/bpm/parallel.svg'
import finishSvg from '@/assets/svgs/bpm/finish.svg'
import transactorSvg from '@/assets/svgs/bpm/transactor.svg'
import childProcessSvg from '@/assets/svgs/bpm/child-process.svg'

defineOptions({ name: 'BpmProcessInstanceTimeline' })
const { t } = useI18n()

const props = withDefaults(
  defineProps<{
    activityNodes: ProcessInstanceApi.ApprovalNodeInfo[] // 审批节点信息
    showStatusIcon?: boolean // 是否显示头像右下角状态图标
    enableApproveUserSelect?: boolean // 是否开启审批人自选功能
  }>(),
  {
    showStatusIcon: true, // 默认值为 true
    enableApproveUserSelect: false // 默认值为 false
  }
)
const { push } = useRouter() // 路由

// 审批节点
const statusIconMap2 = {
  // 跳过
  '-2': { color: '#cccccc', icon: 'ep:arrow-down' },
  // 未开始
  '-1': { color: '#909398', icon: 'ep-clock' },
  // 待审批
  '0': { color: '#00b32a', icon: 'ep:loading' },
  // 审批中
  '1': { color: '#448ef7', icon: 'ep:loading' },
  // 审批通过
  '2': { color: '#00b32a', icon: 'ep:circle-check-filled' },
  // 审批不通过
  '3': { color: '#f46b6c', icon: 'fa-solid:times-circle' },
  // 取消
  '4': { color: '#cccccc', icon: 'ep:delete-filled' },
  // 退回
  '5': { color: '#f46b6c', icon: 'ep:remove-filled' },
  // 委派中
  '6': { color: '#448ef7', icon: 'ep:loading' },
  // 审批通过中
  '7': { color: '#00b32a', icon: 'ep:circle-check-filled' }
}

const statusIconMap = {
  // 跳过
  '-2': { color: '#909398', icon: ArrowDown },
  // 审批未开始
  '-1': { color: '#909398', icon: Clock },
  '0': { color: '#00b32a', icon: Clock },
  // 审批中
  '1': { color: '#448ef7', icon: Loading },
  // 审批通过
  '2': { color: '#00b32a', icon: Check },
  // 审批不通过
  '3': { color: '#f46b6c', icon: Close },
  // 已取消
  '4': { color: '#cccccc', icon: Delete },
  // 退回
  '5': { color: '#f46b6c', icon: Minus },
  // 委派中
  '6': { color: '#448ef7', icon: Loading },
  // 审批通过中
  '7': { color: '#00b32a', icon: Check }
}

const nodeTypeSvgMap = {
  // 结束节点
  [NodeType.END_EVENT_NODE]: { color: '#909398', svg: finishSvg },
  // 发起人节点
  [NodeType.START_USER_NODE]: { color: '#909398', svg: starterSvg },
  // 审批人节点
  [NodeType.USER_TASK_NODE]: { color: '#ff943e', svg: auditorSvg },
  // 办理人节点
  [NodeType.TRANSACTOR_NODE]: { color: '#ff943e', svg: transactorSvg },
  // 抄送人节点
  [NodeType.COPY_TASK_NODE]: { color: '#3296fb', svg: copySvg },
  // 条件分支节点
  [NodeType.CONDITION_NODE]: { color: '#14bb83', svg: conditionSvg },
  // 并行分支节点
  [NodeType.PARALLEL_BRANCH_NODE]: { color: '#14bb83', svg: parallelSvg },
  // 子流程节点
  [NodeType.CHILD_PROCESS_NODE]: { color: '#14bb83', svg: childProcessSvg }
}

// 只有只有状态是 -1、0、1 才展示头像右小角状态小icon
const onlyStatusIconShow = [-1, 0, 1]

// timeline时间线上icon图标
const getApprovalNodeImg = (nodeType: NodeType) => {
  return nodeTypeSvgMap[nodeType]?.svg
}

const getApprovalNodeIcon = (taskStatus: number, nodeType: NodeType) => {
  if (taskStatus == TaskStatusEnum.NOT_START) {
    return statusIconMap[taskStatus]?.icon
  }

  if (
    nodeType === NodeType.START_USER_NODE ||
    nodeType === NodeType.USER_TASK_NODE ||
    nodeType === NodeType.TRANSACTOR_NODE ||
    nodeType === NodeType.CHILD_PROCESS_NODE ||
    nodeType === NodeType.END_EVENT_NODE
  ) {
    return statusIconMap[taskStatus]?.icon
  }
}

const getApprovalNodeColor = (taskStatus: number) => {
  return statusIconMap[taskStatus]?.color
}

/** 获取节点圆点的背景色（根据节点类型） */
const getNodeDotColor = (activity: ProcessInstanceApi.ApprovalNodeInfo) => {
  return nodeTypeSvgMap[activity.nodeType]?.color || '#3f73f7'
}

const getApprovalNodeTime = (node: ProcessInstanceApi.ApprovalNodeInfo) => {
  if (node.nodeType === NodeType.START_USER_NODE && node.startTime) {
    return `${formatDate(node.startTime)}`
  }
  if (node.endTime) {
    return `${formatDate(node.endTime)}`
  }
  if (node.startTime) {
    return `${formatDate(node.startTime)}`
  }
}

// 选择自定义审批人
const userSelectFormRef = ref()
const handleSelectUser = (activityId, selectedList) => {
  userSelectFormRef.value.open(activityId, selectedList)
}
const emit = defineEmits<{
  selectUserConfirm: [id: any, userList: any[]]
}>()
const customApproveUsers: any = ref({}) // key：activityId，value：用户列表
// 选择完成
const handleUserSelectConfirm = (activityId: string, userList: any[]) => {
  customApproveUsers.value[activityId] = userList || []
  emit('selectUserConfirm', activityId, userList)
}

/** 跳转子流程 */
const handleChildProcess = (activity: any) => {
  if (!activity.processInstanceId) {
    return
  }
  push({
    name: 'BpmProcessInstanceDetail',
    query: {
      id: activity.processInstanceId
    }
  })
}

/** 设置自定义审批人 */
const setCustomApproveUsers = (activityId: string, users: any[]) => {
  customApproveUsers.value[activityId] = users || []
}

/** 批量设置多个节点的自定义审批人 */
const batchSetCustomApproveUsers = (data: Record<string, any[]>) => {
  Object.keys(data).forEach((activityId) => {
    customApproveUsers.value[activityId] = data[activityId] || []
  })
}

// 暴露方法给父组件
defineExpose({ setCustomApproveUsers, batchSetCustomApproveUsers })
</script>

<style lang="scss" scoped>
.timeline-wrap {
  padding: 16px 0 0 20px;

  :deep(.el-timeline-item) {
    padding-bottom: 16px;

    &:last-child {
      padding-bottom: 0;
    }
  }

  :deep(.el-timeline-item__tail) {
    left: 3px;
    border-left: 2px solid #e8e8e8;
  }

  :deep(.el-timeline-item__wrapper) {
    padding-left: 28px;
    top: -4px;
  }

  :deep(.el-timeline-item__node) {
    display: none; // 使用自定义 dot
  }
}

// 自定义时间线圆点
.timeline-dot {
  position: absolute;
  left: -11px;
  top: -4px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 5px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.timeline-dot-img {
  width: 100%;
  height: 100%;
}

.timeline-dot-status {
  position: absolute;
  bottom: -2px;
  right: -2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #fff;
}

// 节点内容
.timeline-node-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.timeline-node-header {
  display: flex;
  align-items: center;
}

.timeline-node-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  line-height: 1.4;
}

.timeline-skip-tag {
  font-size: 12px;
  font-weight: normal;
  color: #909399;
  margin-left: 4px;
}

.timeline-node-time {
  font-size: 12px;
  color: #b0b3b8;
  line-height: 1.4;
}

// 用户头像列表
.timeline-users-wrap {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}

.timeline-user-chip {
  display: flex;
  align-items: center;
  background: #f5f7fa;
  border-radius: 20px;
  padding-right: 8px;
  height: 32px;
  font-size: 13px;
  color: #606266;
  position: relative;
}

.timeline-user-name {
  max-width: 80px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

// 任务状态小图标
.timeline-task-status {
  position: absolute;
  bottom: -1px;
  left: 18px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #fff;
}

// 审批意见
.timeline-comment {
  font-size: 12px;
  color: #909399;
  margin-top: 6px;
  padding: 8px 10px;
  background: #f8f9fb;
  border-radius: 6px;
  line-height: 1.5;
  width: 100%;
}
</style>
