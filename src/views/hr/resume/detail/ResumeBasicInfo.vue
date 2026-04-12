<template>
  <el-descriptions :column="2" border>
    <el-descriptions-item label="出生日期">{{ resume.birthDate || '-' }}</el-descriptions-item>
    <el-descriptions-item label="求职状态">
      <dict-tag :type="DICT_TYPE.HR_JOB_STATUS" :value="resume.jobStatus" />
    </el-descriptions-item>
    <el-descriptions-item label="可到岗日期">{{ resume.availableDate || '-' }}</el-descriptions-item>
    <el-descriptions-item label="来源备注">{{ resume.sourceRemark || '-' }}</el-descriptions-item>
    <el-descriptions-item label="自我评价" :span="2">
      <div class="whitespace-pre-wrap">{{ resume.selfEvaluation || '-' }}</div>
    </el-descriptions-item>
    <el-descriptions-item label="备注" :span="2">
      <div class="whitespace-pre-wrap">{{ resume.remark || '-' }}</div>
    </el-descriptions-item>
    <el-descriptions-item label="创建时间">{{ resume.createTime || '-' }}</el-descriptions-item>
    <el-descriptions-item label="简历附件">
      <el-link v-if="resume.resumeUrl" type="primary" :href="resume.resumeUrl" target="_blank">查看附件</el-link>
      <span v-else>-</span>
    </el-descriptions-item>
  </el-descriptions>
</template>

<script setup lang="ts">
import { DICT_TYPE } from '@/utils/dict'
import type { ResumeVO } from '@/api/hr/resume'

defineProps<{ resume: ResumeVO }>()
</script>
