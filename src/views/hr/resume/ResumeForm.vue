<template>
  <Dialog
    :title="dialogTitle"
    v-model="dialogVisible"
    width="1050px"
    :close-on-click-modal="false"
  >
    <!-- AI 简历解析提示 -->
    <el-alert type="info" :closable="false" class="mb-16px">
      <template #title>
        <div class="flex items-center">
          <span>{{ t('hr.resume.form.aiTip') }}</span>
          <el-upload
            :auto-upload="true"
            :show-file-list="false"
            :before-upload="handleBeforeUpload"
            :http-request="handleParseResume"
            accept=".pdf,.doc,.docx"
            class="ml-16px"
          >
            <el-button type="primary" :loading="parsing">
              <Icon icon="ep:upload-filled" class="mr-5px" />
              {{ parsing ? t('hr.resume.form.aiParsing') : t('hr.resume.form.aiUpload') }}
            </el-button>
          </el-upload>
        </div>
      </template>
    </el-alert>
    <!-- 分步表单 -->
    <el-steps :active="activeStep" finish-status="success" class="mb-20px" simple>
      <el-step :title="t('hr.resume.form.step1')" />
      <el-step :title="t('hr.resume.form.step2')" />
      <el-step :title="t('hr.resume.form.step3')" />
      <el-step :title="t('hr.resume.form.step4')" />
    </el-steps>
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-width="130px"
      v-loading="formLoading"
    >
      <!-- 步骤1: 基本信息 -->
      <div v-show="activeStep === 0">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item :label="t('hr.resume.name')" prop="name">
              <el-input v-model="formData.name" :placeholder="t('hr.resume.form.namePlaceholder')" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="t('hr.resume.gender')" prop="gender">
              <el-radio-group v-model="formData.gender">
                <el-radio :value="1">{{ t('hr.resume.form.male') }}</el-radio>
                <el-radio :value="2">{{ t('hr.resume.form.female') }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="t('hr.resume.phone')" prop="phone">
              <el-input v-model="formData.phone" :placeholder="t('hr.resume.form.phonePlaceholder')" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item :label="t('hr.resume.email')" prop="email">
              <el-input v-model="formData.email" :placeholder="t('hr.resume.form.emailPlaceholder')" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="t('hr.resume.birthDate')" prop="birthDate">
              <el-date-picker
                v-model="formData.birthDate"
                type="date"
                value-format="YYYY-MM-DD"
                :placeholder="t('hr.resume.form.selectDate')"
                class="!w-full"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="t('hr.resume.currentCity')" prop="currentCity">
              <el-input v-model="formData.currentCity" :placeholder="t('hr.resume.form.currentCityPlaceholder')" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item :label="t('hr.resume.highestEducation')" prop="highestEducation">
              <el-select v-model="formData.highestEducation" :placeholder="t('common.selectText')" class="!w-full">
                <el-option
                  v-for="dict in getLocalizedDictOptions(DICT_TYPE.HR_EDUCATION)"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="t('hr.resume.workYears')" prop="workYears">
              <el-input-number v-model="formData.workYears" :min="0" :max="50" class="!w-full" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="t('hr.resume.jobStatus')" prop="jobStatus">
              <el-select v-model="formData.jobStatus" :placeholder="t('common.selectText')" class="!w-full">
                <el-option
                  v-for="dict in getLocalizedDictOptions(DICT_TYPE.HR_JOB_STATUS)"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item :label="t('hr.resume.currentCompany')" prop="currentCompany">
              <el-input v-model="formData.currentCompany" :placeholder="t('hr.resume.form.currentCompanyPlaceholder')" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="t('hr.resume.currentPosition')" prop="currentPosition">
              <el-input v-model="formData.currentPosition" :placeholder="t('hr.resume.form.currentPositionPlaceholder')" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item :label="t('hr.resume.selfEvaluation')" prop="selfEvaluation">
          <el-input
            v-model="formData.selfEvaluation"
            type="textarea"
            :rows="3"
            :placeholder="t('hr.resume.form.selfEvaluationPlaceholder')"
          />
        </el-form-item>
      </div>
      <!-- 步骤2: 求职意向 -->
      <div v-show="activeStep === 1">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item :label="t('hr.resume.expectedPosition')" prop="expectedPosition">
              <el-input v-model="formData.expectedPosition" :placeholder="t('hr.resume.form.expectedPositionPlaceholder')" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="t('hr.resume.expectedCity')" prop="expectedCity">
              <el-input v-model="formData.expectedCity" :placeholder="t('hr.resume.form.expectedCityPlaceholder')" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item :label="t('hr.resume.expectedSalaryMin')">
              <div class="flex items-center w-full">
                <el-input-number
                  v-model="formData.expectedSalaryMin"
                  :min="0"
                  :placeholder="t('hr.resume.expectedSalaryMin')"
                  class="!w-full"
                  controls-position="right"
                />
                <span class="mx-8px">~</span>
                <el-input-number
                  v-model="formData.expectedSalaryMax"
                  :min="0"
                  :placeholder="t('hr.resume.expectedSalaryMax')"
                  class="!w-full"
                  controls-position="right"
                />
                <span class="ml-8px whitespace-nowrap">{{ t('hr.resume.form.salaryUnit') }}</span>
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="t('hr.resume.availableDate')" prop="availableDate">
              <el-date-picker
                v-model="formData.availableDate"
                type="date"
                value-format="YYYY-MM-DD"
                :placeholder="t('hr.resume.form.selectDate')"
                class="!w-full"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item :label="t('hr.resume.source')" prop="source">
              <el-select v-model="formData.source" :placeholder="t('common.selectText')" class="!w-full">
                <el-option
                  v-for="dict in getLocalizedDictOptions(DICT_TYPE.HR_RESUME_SOURCE)"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="t('hr.resume.sourceRemark')" prop="sourceRemark">
              <el-input v-model="formData.sourceRemark" :placeholder="t('hr.resume.form.sourceRemarkPlaceholder')" />
            </el-form-item>
          </el-col>
        </el-row>
      </div>
      <!-- 步骤3: 经历信息 -->
      <div v-show="activeStep === 2">
        <!-- 教育经历 -->
        <div class="mb-16px">
          <div class="flex items-center justify-between mb-10px">
            <h4 class="font-bold">{{ t('hr.resume.form.addEducation') }}</h4>
            <el-button type="primary" link @click="addEducation">
              <Icon icon="ep:plus" class="mr-5px" />{{ t('common.add') }}
            </el-button>
          </div>
          <div
            v-for="(edu, index) in formData.educationList"
            :key="index"
            class="border border-gray-200 rounded p-12px mb-10px relative"
          >
            <el-button
              class="absolute top-8px right-8px"
              type="danger"
              link
              @click="removeEducation(index)"
            >
              <Icon icon="ep:delete" />
            </el-button>
            <el-row :gutter="16">
              <el-col :span="8">
                <el-form-item :label="t('hr.resume.form.school')" :prop="`educationList.${index}.school`">
                  <el-input v-model="edu.school" :placeholder="t('hr.resume.form.school')" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item :label="t('hr.resume.form.majorPlaceholder')" :prop="`educationList.${index}.major`">
                  <el-input v-model="edu.major" :placeholder="t('hr.resume.form.majorPlaceholder')" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item :label="t('hr.resume.form.degree')" :prop="`educationList.${index}.degree`">
                  <el-select v-model="edu.degree" :placeholder="t('hr.resume.form.degree')" class="!w-full">
                    <el-option
                      v-for="dict in getLocalizedDictOptions(DICT_TYPE.HR_EDUCATION)"
                      :key="dict.value"
                      :label="dict.label"
                      :value="dict.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="16">
              <el-col :span="12">
                <el-form-item :label="t('hr.resume.form.startDate')">
                  <el-date-picker
                    v-model="edu.startDate"
                    type="month"
                    value-format="YYYY-MM-DD"
                    :placeholder="t('hr.resume.form.startDate')"
                    class="!w-full"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="t('hr.resume.form.endDate')">
                  <el-date-picker
                    v-model="edu.endDate"
                    type="month"
                    value-format="YYYY-MM-DD"
                    :placeholder="t('hr.resume.form.endDate')"
                    class="!w-full"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </div>
        </div>
        <!-- 工作经历 -->
        <div class="mb-16px">
          <div class="flex items-center justify-between mb-10px">
            <h4 class="font-bold">{{ t('hr.resume.form.addWorkExp') }}</h4>
            <el-button type="primary" link @click="addWorkExp">
              <Icon icon="ep:plus" class="mr-5px" />{{ t('common.add') }}
            </el-button>
          </div>
          <div
            v-for="(work, index) in formData.workExpList"
            :key="index"
            class="border border-gray-200 rounded p-12px mb-10px relative"
          >
            <el-button
              class="absolute top-8px right-8px"
              type="danger"
              link
              @click="removeWorkExp(index)"
            >
              <Icon icon="ep:delete" />
            </el-button>
            <el-row :gutter="16">
              <el-col :span="8">
                <el-form-item :label="t('hr.resume.form.company')" :prop="`workExpList.${index}.company`">
                  <el-input v-model="work.company" :placeholder="t('hr.resume.form.company')" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item :label="t('hr.resume.form.position')" :prop="`workExpList.${index}.position`">
                  <el-input v-model="work.position" :placeholder="t('hr.resume.form.position')" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item :label="t('hr.resume.form.department')" :prop="`workExpList.${index}.department`">
                  <el-input v-model="work.department" :placeholder="t('hr.resume.form.department')" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="16">
              <el-col :span="8">
                <el-form-item :label="t('hr.resume.form.startDate')">
                  <el-date-picker
                    v-model="work.startDate"
                    type="month"
                    value-format="YYYY-MM-DD"
                    :placeholder="t('hr.resume.form.startDate')"
                    class="!w-full"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item :label="t('hr.resume.form.endDate')">
                  <el-date-picker
                    v-model="work.endDate"
                    type="month"
                    value-format="YYYY-MM-DD"
                    :placeholder="t('hr.resume.form.endDate')"
                    class="!w-full"
                    :disabled="work.isCurrent === 1"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item :label="t('hr.resume.form.isCurrent')">
                  <el-checkbox
                    v-model="work.isCurrent"
                    :true-value="1"
                    :false-value="0"
                    @change="(val: any) => { if (val) work.endDate = '' }"
                  >{{ t('hr.resume.form.isCurrent') }}</el-checkbox>
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item :label="t('hr.resume.form.description')">
              <el-input
                v-model="work.description"
                type="textarea"
                :rows="2"
                :placeholder="t('hr.resume.form.workDescriptionPlaceholder')"
              />
            </el-form-item>
          </div>
        </div>
        <!-- 项目经历 -->
        <div class="mb-16px">
          <div class="flex items-center justify-between mb-10px">
            <h4 class="font-bold">{{ t('hr.resume.form.addProjectExp') }}</h4>
            <el-button type="primary" link @click="addProjectExp">
              <Icon icon="ep:plus" class="mr-5px" />{{ t('common.add') }}
            </el-button>
          </div>
          <div
            v-for="(proj, index) in formData.projectExpList"
            :key="index"
            class="border border-gray-200 rounded p-12px mb-10px relative"
          >
            <el-button
              class="absolute top-8px right-8px"
              type="danger"
              link
              @click="removeProjectExp(index)"
            >
              <Icon icon="ep:delete" />
            </el-button>
            <el-row :gutter="16">
              <el-col :span="8">
                <el-form-item :label="t('hr.resume.form.projectName')" :prop="`projectExpList.${index}.projectName`">
                  <el-input v-model="proj.projectName" :placeholder="t('hr.resume.form.projectName')" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item :label="t('hr.resume.form.role')" :prop="`projectExpList.${index}.role`">
                  <el-input v-model="proj.role" :placeholder="t('hr.resume.form.role')" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="16">
              <el-col :span="12">
                <el-form-item :label="t('hr.resume.form.startDate')">
                  <el-date-picker
                    v-model="proj.startDate"
                    type="month"
                    value-format="YYYY-MM-DD"
                    :placeholder="t('hr.resume.form.startDate')"
                    class="!w-full"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :label="t('hr.resume.form.endDate')">
                  <el-date-picker
                    v-model="proj.endDate"
                    type="month"
                    value-format="YYYY-MM-DD"
                    :placeholder="t('hr.resume.form.endDate')"
                    class="!w-full"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item :label="t('hr.resume.form.description')">
              <el-input
                v-model="proj.description"
                type="textarea"
                :rows="2"
                :placeholder="t('hr.resume.form.projectDescriptionPlaceholder')"
              />
            </el-form-item>
          </div>
        </div>
      </div>
      <!-- 步骤4: 附件与标签 -->
      <div v-show="activeStep === 3">
        <el-form-item :label="t('hr.resume.form.uploadResume')">
          <UploadFile v-model="formData.resumeUrl" :limit="1" />
        </el-form-item>
        <el-form-item :label="t('hr.resume.form.selectTags')">
          <el-select v-model="formData.tagIds" multiple filterable :placeholder="t('hr.resume.form.selectTags')" class="!w-full">
            <el-option v-for="tag in tagList" :key="tag.id" :label="tag.name" :value="tag.id">
              <span
                class="inline-block w-12px h-12px rounded-full mr-6px align-middle"
                :style="{ backgroundColor: tag.color || '#409EFF' }"
              ></span>
              {{ tag.name }}
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="t('hr.resume.remark')" prop="remark">
          <el-input
            v-model="formData.remark"
            type="textarea"
            :rows="3"
            :placeholder="t('hr.resume.form.remarkPlaceholder')"
          />
        </el-form-item>
      </div>
    </el-form>
    <template #footer>
      <el-button v-if="activeStep > 0" @click="activeStep--">{{ t('hr.resume.form.prev') }}</el-button>
      <el-button v-if="activeStep < 3" type="primary" @click="nextStep">{{ t('hr.resume.form.next') }}</el-button>
      <el-button
        v-if="activeStep === 3"
        type="primary"
        :loading="formLoading"
        @click="submitForm"
      >
        {{ t('hr.resume.form.submit') }}
      </el-button>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { DICT_TYPE } from '@/utils/dict'
import { useLocalizedDict } from '@/hooks/web/useLocalizedDict'
import { ResumeApi, ResumeVO, ResumeEducationVO, ResumeWorkExpVO, ResumeProjectExpVO } from '@/api/hr/resume'
import { ResumeTagApi, TagVO } from '@/api/hr/resumeTag'

defineOptions({ name: 'ResumeForm' })

const { t } = useI18n()
const { getLocalizedDictOptions } = useLocalizedDict()
const message = useMessage()
const dialogVisible = ref(false)
const formLoading = ref(false)
const formType = ref('create')
const activeStep = ref(0)
const parsing = ref(false)
const tagList = ref<TagVO[]>([])
const dialogTitle = computed(() => (formType.value === 'create' ? t('hr.resume.form.createTitle') : t('hr.resume.form.editTitle')))

const formRef = ref()
const defaultFormData = (): ResumeVO => ({
  id: undefined as any,
  name: '',
  gender: undefined as any,
  phone: '',
  email: '',
  avatarUrl: '',
  birthDate: '',
  currentCity: '',
  workYears: undefined as any,
  highestEducation: undefined as any,
  currentCompany: '',
  currentPosition: '',
  jobStatus: undefined as any,
  expectedPosition: '',
  expectedCity: '',
  expectedSalaryMin: undefined as any,
  expectedSalaryMax: undefined as any,
  availableDate: '',
  selfEvaluation: '',
  resumeUrl: '',
  source: undefined as any,
  sourceRemark: '',
  status: 0,
  eliminateReason: '',
  talentPoolId: undefined as any,
  demandId: undefined as any,
  ownerUserId: undefined as any,
  ownerUserName: '',
  remark: '',
  processInstanceId: '',
  createTime: undefined as any,
  educationList: [],
  workExpList: [],
  projectExpList: [],
  tagIds: []
})
const formData = ref<ResumeVO>(defaultFormData())
const rules = computed(() => ({
  name: [{ required: true, message: t('hr.resume.form.nameRequired'), trigger: 'blur' }],
  phone: [{ required: true, message: t('hr.resume.form.phoneRequired'), trigger: 'blur' }]
}))

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  formType.value = type
  activeStep.value = 0
  formData.value = defaultFormData()
  // 加载标签列表
  try {
    tagList.value = await ResumeTagApi.getList()
  } catch {}
  if (id) {
    formLoading.value = true
    try {
      formData.value = await ResumeApi.get(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

/** 下一步验证 */
const nextStep = async () => {
  if (activeStep.value === 0) {
    // 验证基本信息必填项
    try {
      await formRef.value.validateField(['name', 'phone'])
    } catch {
      return
    }
  }
  activeStep.value++
}

/** 提交表单 */
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await ResumeApi.create(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await ResumeApi.update(formData.value)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

const emit = defineEmits(['success'])

// === 动态经历列表操作 ===
const addEducation = () => {
  formData.value.educationList = formData.value.educationList || []
  formData.value.educationList.push({ school: '', major: '', degree: undefined as any, startDate: '', endDate: '', description: '' } as ResumeEducationVO)
}
const removeEducation = (index: number) => formData.value.educationList?.splice(index, 1)

const addWorkExp = () => {
  formData.value.workExpList = formData.value.workExpList || []
  formData.value.workExpList.push({ company: '', position: '', department: '', startDate: '', endDate: '', isCurrent: 0, description: '' } as ResumeWorkExpVO)
}
const removeWorkExp = (index: number) => formData.value.workExpList?.splice(index, 1)

const addProjectExp = () => {
  formData.value.projectExpList = formData.value.projectExpList || []
  formData.value.projectExpList.push({ projectName: '', role: '', startDate: '', endDate: '', description: '' } as ResumeProjectExpVO)
}
const removeProjectExp = (index: number) => formData.value.projectExpList?.splice(index, 1)

// === AI 简历解析 ===
const handleBeforeUpload = (file: File) => {
  const allowTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
  if (!allowTypes.includes(file.type)) {
    message.warning(t('hr.resume.form.aiFormatError'))
    return false
  }
  if (file.size > 10 * 1024 * 1024) {
    message.warning(t('hr.resume.form.aiFileSizeError'))
    return false
  }
  return true
}

const handleParseResume = async ({ file }: { file: File }) => {
  parsing.value = true
  try {
    const fd = new FormData()
    fd.append('file', file)
    const res = await ResumeApi.parseFile(fd)
    // upload() 返回完整响应，需要取 .data 获取业务数据
    const result = res?.data
    // 回填表单（AI 解析结果覆盖空值）
    if (result) {
      // 后端返回的经历列表字段名 → 前端 formData 字段名映射
      const keyMapping: Record<string, string> = {
        educations: 'educationList',
        workExps: 'workExpList',
        projectExps: 'projectExpList'
      }
      Object.keys(result).forEach((key) => {
        if (result[key] != null && key !== 'id' && key !== 'status') {
          const mappedKey = keyMapping[key] || key
          ;(formData.value as any)[mappedKey] = result[key]
        }
      })
    }
    message.success(t('hr.resume.form.aiSuccess'))
  } catch {
    message.error(t('hr.resume.form.aiError'))
  } finally {
    parsing.value = false
  }
}
</script>
