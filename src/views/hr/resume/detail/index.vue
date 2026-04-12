<template>
  <ContentWrap v-loading="loading">
    <!-- 返回按钮 + 顶部信息摘要 -->
    <div class="mb-16px">
      <el-page-header @back="goBack">
        <template #content>
          <span class="text-xl font-bold">{{ resume.name }}</span>
        </template>
      </el-page-header>
    </div>
    <!-- 摘要卡片 -->
    <el-card shadow="never" class="mb-16px">
      <div class="flex items-start justify-between">
        <div class="flex-1">
          <div class="flex items-center mb-8px">
            <span class="text-lg font-bold mr-12px">{{ resume.name }}</span>
            <dict-tag :type="DICT_TYPE.HR_RESUME_STATUS" :value="resume.status" class="mr-8px" />
            <el-tag v-if="resume.gender === 1" type="primary" size="small">男</el-tag>
            <el-tag v-else-if="resume.gender === 2" type="danger" size="small">女</el-tag>
          </div>
          <el-descriptions :column="3" size="small" border>
            <el-descriptions-item label="手机号">{{ resume.phone || '-' }}</el-descriptions-item>
            <el-descriptions-item label="邮箱">{{ resume.email || '-' }}</el-descriptions-item>
            <el-descriptions-item label="现居城市">{{ resume.currentCity || '-' }}</el-descriptions-item>
            <el-descriptions-item label="当前公司">{{ resume.currentCompany || '-' }}</el-descriptions-item>
            <el-descriptions-item label="当前职位">{{ resume.currentPosition || '-' }}</el-descriptions-item>
            <el-descriptions-item label="工作年限">{{ resume.workYears != null ? resume.workYears + '年' : '-' }}</el-descriptions-item>
            <el-descriptions-item label="最高学历">
              <dict-tag :type="DICT_TYPE.HR_EDUCATION" :value="resume.highestEducation" />
            </el-descriptions-item>
            <el-descriptions-item label="来源渠道">
              <dict-tag :type="DICT_TYPE.HR_RESUME_SOURCE" :value="resume.source" />
            </el-descriptions-item>
            <el-descriptions-item label="负责人">{{ resume.ownerUserName || '-' }}</el-descriptions-item>
            <el-descriptions-item label="期望职位">{{ resume.expectedPosition || '-' }}</el-descriptions-item>
            <el-descriptions-item label="期望城市">{{ resume.expectedCity || '-' }}</el-descriptions-item>
            <el-descriptions-item label="期望薪资">
              {{ formatSalary(resume.expectedSalaryMin, resume.expectedSalaryMax) }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </div>
      <!-- 操作按钮 -->
      <div class="mt-12px flex gap-8px">
        <el-button type="primary" @click="handleEdit" v-hasPermi="['hr:resume:update']">编辑</el-button>
        <el-button @click="handleUpdateStatus" v-hasPermi="['hr:resume:update-status']">推进状态</el-button>
        <el-button @click="handleScheduleInterview" v-hasPermi="['hr:interview:create']">安排面试</el-button>
        <el-button
v-if="resume.status === 3" type="success" @click="handleOnboarding"
          v-hasPermi="['hr:onboarding:create']">确认入职</el-button>
        <el-button @click="handleMovePool" v-hasPermi="['hr:resume:update']">加入人才库</el-button>
        <el-button v-if="resume.resumeUrl" @click="handleDownload">下载简历</el-button>
      </div>
    </el-card>
    <!-- 多Tab内容区 -->
    <el-card shadow="never">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="基本信息" name="basic">
          <ResumeBasicInfo :resume="resume" />
        </el-tab-pane>
        <el-tab-pane label="教育经历" name="education">
          <EducationList :list="resume.educationList || []" />
        </el-tab-pane>
        <el-tab-pane label="工作经历" name="workExp">
          <WorkExpList :list="resume.workExpList || []" />
        </el-tab-pane>
        <el-tab-pane label="项目经历" name="projectExp">
          <ProjectExpList :list="resume.projectExpList || []" />
        </el-tab-pane>
        <el-tab-pane label="面试记录" name="interview">
          <InterviewList :resume-id="resume.id" />
        </el-tab-pane>
        <el-tab-pane label="跟进记录" name="followUp">
          <FollowUpList :resume-id="resume.id" />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </ContentWrap>
  <!-- 弹窗组件 -->
  <ResumeForm ref="formRef" @success="fetchDetail" />
  <StatusChangeDialog ref="statusDialogRef" @success="fetchDetail" />
  <InterviewFormDialog ref="interviewFormRef" @success="fetchDetail" />
  <OnboardingDialog ref="onboardingRef" :resume="resume" @success="fetchDetail" />
  <BatchPoolDialog ref="batchPoolRef" @success="fetchDetail" />
</template>

<script setup lang="ts">
import { DICT_TYPE } from '@/utils/dict'
import { ResumeApi, ResumeVO } from '@/api/hr/resume'
import ResumeBasicInfo from './ResumeBasicInfo.vue'
import EducationList from './EducationList.vue'
import WorkExpList from './WorkExpList.vue'
import ProjectExpList from './ProjectExpList.vue'
import InterviewList from './InterviewList.vue'
import FollowUpList from './FollowUpList.vue'
import ResumeForm from '../ResumeForm.vue'
import StatusChangeDialog from '../components/StatusChangeDialog.vue'
import InterviewFormDialog from './InterviewFormDialog.vue'
import OnboardingDialog from './OnboardingDialog.vue'
import BatchPoolDialog from '../components/BatchPoolDialog.vue'

defineOptions({ name: 'HrResumeDetail' })

const { currentRoute, back } = useRouter()
const loading = ref(true)
const activeTab = ref('basic')
const resume = ref<ResumeVO>({} as ResumeVO)

const fetchDetail = async () => {
  const id = Number(currentRoute.value.params.id)
  if (!id) return
  loading.value = true
  try {
    resume.value = await ResumeApi.get(id)
  } finally {
    loading.value = false
  }
}

const goBack = () => back()

const formatSalary = (min?: number, max?: number) => {
  if (!min && !max) return '-'
  const fmtK = (v: number) => (v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v + '元')
  if (min && max) return `${fmtK(min)} ~ ${fmtK(max)}/月`
  return min ? `${fmtK(min)}起/月` : `${fmtK(max!)}以内/月`
}

// === 操作 ===
const formRef = ref()
const handleEdit = () => formRef.value.open('update', resume.value.id)

const statusDialogRef = ref()
const handleUpdateStatus = () => statusDialogRef.value.open(resume.value)

const interviewFormRef = ref()
const handleScheduleInterview = () => interviewFormRef.value.open(resume.value.id)

const onboardingRef = ref()
const handleOnboarding = () => onboardingRef.value.open()

const batchPoolRef = ref()
const handleMovePool = () => batchPoolRef.value.open([resume.value.id])

const handleDownload = () => {
  if (resume.value.resumeUrl) {
    window.open(resume.value.resumeUrl, '_blank')
  }
}

onMounted(() => fetchDetail())
</script>
