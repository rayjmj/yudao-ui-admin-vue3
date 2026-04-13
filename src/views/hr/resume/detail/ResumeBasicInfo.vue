<template>
  <el-descriptions :column="2" border>
    <el-descriptions-item :label="t('hr.resume.birthDate')">{{ resume.birthDate || '-' }}</el-descriptions-item>
    <el-descriptions-item :label="t('hr.resume.jobStatus')">
      <dict-tag :type="DICT_TYPE.HR_JOB_STATUS" :value="resume.jobStatus" />
    </el-descriptions-item>
    <el-descriptions-item :label="t('hr.resume.availableDate')">{{ resume.availableDate || '-' }}</el-descriptions-item>
    <el-descriptions-item :label="t('hr.resume.sourceRemark')">{{ resume.sourceRemark || '-' }}</el-descriptions-item>
    <el-descriptions-item :label="t('hr.resume.selfEvaluation')" :span="2">
      <div class="whitespace-pre-wrap">{{ resume.selfEvaluation || '-' }}</div>
    </el-descriptions-item>
    <el-descriptions-item :label="t('hr.resume.remark')" :span="2">
      <div class="whitespace-pre-wrap">{{ resume.remark || '-' }}</div>
    </el-descriptions-item>
    <el-descriptions-item :label="t('hr.resume.createTime')">{{ resume.createTime || '-' }}</el-descriptions-item>
    <el-descriptions-item :label="t('hr.resume.resumeUrl')">
      <el-link v-if="resume.resumeUrl" type="primary" :href="resume.resumeUrl" target="_blank">{{ t('hr.resume.viewAttachment') }}</el-link>
      <span v-else>-</span>
    </el-descriptions-item>
  </el-descriptions>
</template>

<script setup lang="ts">
import { DICT_TYPE } from '@/utils/dict'
import type { ResumeVO } from '@/api/hr/resume'

const { t } = useI18n()
defineProps<{ resume: ResumeVO }>()
</script>
