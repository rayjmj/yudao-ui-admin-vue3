<template>
  <ContentWrap v-loading="loading">
    <template v-if="report">
      <!-- 头部信息 -->
      <el-descriptions :column="3" border class="mb-20px">
        <el-descriptions-item :label="t('pageLabels.p748d7dc7e3')" :span="3">{{ report.title }}</el-descriptions-item>
        <el-descriptions-item :label="t('pageLabels.p3c75f3646a')">{{ report.userNickname || report.userId }}</el-descriptions-item>
        <el-descriptions-item :label="t('pageLabels.p91061a56c0')">{{ report.deptName || '-' }}</el-descriptions-item>
        <el-descriptions-item :label="t('pageLabels.p5a65077544')">{{ report.reportDate }}</el-descriptions-item>
        <el-descriptions-item :label="t('pageLabels.p06d0f38dd2')">
          <el-tag size="small">{{ report.templateName || '-' }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item :label="t('pageLabels.p62e951a692')">
          <el-tag :type="report.status === 0 ? 'warning' : 'success'" size="small">
            {{ report.status === 0 ? '草稿' : '已提交' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item :label="t('pageLabels.pe2ecfd6487')">{{ formatDate(report.createTime) }}</el-descriptions-item>
      </el-descriptions>

      <!-- 汇报内容 -->
      <el-card header="汇报内容" class="mb-20px">
        <template v-if="template && template.fields">
          <div v-for="field in template.fields" :key="field.key" class="mb-16px">
            <div class="text-sm text-gray-500 mb-4px">{{ field.label }}</div>
            <div class="text-base" v-if="report.content">
              <template v-if="field.type === 'images'">
                <span v-if="Array.isArray(report.content[field.key])">
                  {{ report.content[field.key].length }} 张图片
                </span>
                <span v-else>-</span>
              </template>
              <template v-else-if="field.type === 'number'">
                {{ report.content[field.key] || '-' }}
                {{ field.unit ? field.unit : '' }}
              </template>
              <template v-else>
                <div style="white-space: pre-wrap">{{ report.content[field.key] || '-' }}</div>
              </template>
            </div>
          </div>
        </template>
        <template v-else>
          <pre>{{ JSON.stringify(report.content, null, 2) }}</pre>
        </template>
      </el-card>

      <!-- 接收人 -->
      <el-card header="接收人" class="mb-20px" v-if="report.receivers && report.receivers.length">
        <div class="text-sm text-gray-500 mb-10px">
          已读 {{ report.readCount || 0 }} / {{ report.receivers.length }}
        </div>
        <el-space wrap>
          <el-tag
            v-for="r in report.receivers"
            :key="r.userId"
            :type="r.readStatus === 1 ? 'success' : 'info'"
            effect="plain"
          >
            {{ r.userNickname || r.userId }}
            {{ r.readStatus === 1 ? '✓' : '' }}
          </el-tag>
        </el-space>
      </el-card>

      <!-- 评论区 -->
      <el-card header="评论" class="mb-20px">
        <template v-if="comments.length === 0">
          <el-empty description="暂无评论" :image-size="60" />
        </template>
        <template v-else>
          <div v-for="comment in comments" :key="comment.id" class="mb-16px">
            <div class="flex items-center mb-4px">
              <el-avatar :size="28" class="mr-8px">
                {{ (comment.userNickname || '?').charAt(0) }}
              </el-avatar>
              <span class="font-medium text-sm">{{ comment.userNickname || '匿名' }}</span>
              <span class="text-xs text-gray-400 ml-8px">{{ comment.createTime }}</span>
            </div>
            <div class="ml-36px text-sm">{{ comment.content }}</div>
            <!-- 子评论 -->
            <div
              v-for="child in comment.children || []"
              :key="child.id"
              class="ml-36px mt-8px pl-12px"
              style="border-left: 2px solid #e5e7eb"
            >
              <div class="flex items-center mb-2px">
                <span class="font-medium text-sm">{{ child.userNickname || '匿名' }}</span>
                <span class="text-xs text-gray-400 ml-8px">{{ child.createTime }}</span>
              </div>
              <div class="text-sm">{{ child.content }}</div>
            </div>
          </div>
        </template>

        <!-- 发表评论 -->
        <el-divider />
        <div class="flex items-center">
          <el-input
            v-model="commentText"
            :placeholder="t('pageLabels.p79928dd922')"
            class="mr-10px"
            @keyup.enter="handleSendComment"
          />
          <el-button type="primary" :loading="submittingComment" @click="handleSendComment" :disabled="!commentText.trim()">
            {{ t('pageLabels.p1214d633a4') }}
          </el-button>
        </div>
      </el-card>

      <el-button @click="router.back()">{{ t('pageLabels.p11d0241540') }}</el-button>
    </template>
  </ContentWrap>
</template>

<script setup lang="ts">
import { ReportApi, ReportVO } from '@/api/bpm/report/report'
import { ReportTemplateApi, ReportTemplateVO } from '@/api/bpm/report/template'
import { ReportCommentApi, ReportCommentVO } from '@/api/bpm/report/comment'
import { formatDate } from '@/utils/formatTime'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'BpmReportDetail' })

const route = useRoute()
const router = useRouter()
const message = useMessage()

const loading = ref(true)
const report = ref<ReportVO | null>(null)
const template = ref<ReportTemplateVO | null>(null)
const comments = ref<ReportCommentVO[]>([])
const commentText = ref('')
const submittingComment = ref(false)

/** 加载详情 */
const loadDetail = async () => {
  const id = Number(route.query.id)
  if (!id) return
  loading.value = true
  try {
    report.value = await ReportApi.getReport(id)
    if (report.value?.templateId) {
      template.value = await ReportTemplateApi.getTemplate(report.value.templateId)
    }
    comments.value = await ReportCommentApi.getCommentList(id) || []
  } finally {
    loading.value = false
  }
}

/** 发表评论 */
const handleSendComment = async () => {
  const text = commentText.value.trim()
  if (!text || !report.value?.id) return
  submittingComment.value = true
  try {
    await ReportCommentApi.createComment({
      reportId: report.value.id,
      content: text
    })
    commentText.value = ''
    // 刷新评论
    comments.value = await ReportCommentApi.getCommentList(report.value.id!) || []
    message.success('评论成功')
  } catch (e) {
    message.error('评论失败')
  } finally {
    submittingComment.value = false
  }
}

onMounted(() => {
  loadDetail()
})
</script>
