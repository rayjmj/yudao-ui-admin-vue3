<template>
  <Dialog
    :title="dialogTitle"
    v-model="dialogVisible"
    width="900px"
    :close-on-click-modal="false"
  >
    <!-- AI 简历解析提示 -->
    <el-alert type="info" :closable="false" class="mb-16px">
      <template #title>
        <div class="flex items-center">
          <span>快速录入：上传简历文件，AI 自动识别并填充表单</span>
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
              {{ parsing ? '正在识别...' : '上传简历智能识别' }}
            </el-button>
          </el-upload>
        </div>
      </template>
    </el-alert>
    <!-- 分步表单 -->
    <el-steps :active="activeStep" finish-status="success" class="mb-20px" simple>
      <el-step title="基本信息" />
      <el-step title="求职意向" />
      <el-step title="经历信息" />
      <el-step title="附件与标签" />
    </el-steps>
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-width="100px"
      v-loading="formLoading"
    >
      <!-- 步骤1: 基本信息 -->
      <div v-show="activeStep === 0">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="formData.name" placeholder="请输入姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="性别" prop="gender">
              <el-radio-group v-model="formData.gender">
                <el-radio :value="1">男</el-radio>
                <el-radio :value="2">女</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="formData.phone" placeholder="请输入手机号" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="formData.email" placeholder="请输入邮箱" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="出生日期" prop="birthDate">
              <el-date-picker
                v-model="formData.birthDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="选择日期"
                class="!w-full"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="现居城市" prop="currentCity">
              <el-input v-model="formData.currentCity" placeholder="请输入城市" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="最高学历" prop="highestEducation">
              <el-select v-model="formData.highestEducation" placeholder="请选择" class="!w-full">
                <el-option
                  v-for="dict in getIntDictOptions(DICT_TYPE.HR_EDUCATION)"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="工作年限" prop="workYears">
              <el-input-number v-model="formData.workYears" :min="0" :max="50" class="!w-full" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="求职状态" prop="jobStatus">
              <el-select v-model="formData.jobStatus" placeholder="请选择" class="!w-full">
                <el-option
                  v-for="dict in getIntDictOptions(DICT_TYPE.HR_JOB_STATUS)"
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
            <el-form-item label="当前公司" prop="currentCompany">
              <el-input v-model="formData.currentCompany" placeholder="请输入当前公司" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="当前职位" prop="currentPosition">
              <el-input v-model="formData.currentPosition" placeholder="请输入当前职位" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="自我评价" prop="selfEvaluation">
          <el-input
            v-model="formData.selfEvaluation"
            type="textarea"
            :rows="3"
            placeholder="请输入自我评价"
          />
        </el-form-item>
      </div>
      <!-- 步骤2: 求职意向 -->
      <div v-show="activeStep === 1">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="期望职位" prop="expectedPosition">
              <el-input v-model="formData.expectedPosition" placeholder="请输入期望职位" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="期望城市" prop="expectedCity">
              <el-input v-model="formData.expectedCity" placeholder="请输入期望城市" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="期望薪资">
              <div class="flex items-center w-full">
                <el-input-number
                  v-model="formData.expectedSalaryMin"
                  :min="0"
                  placeholder="最低"
                  class="!w-full"
                  controls-position="right"
                />
                <span class="mx-8px">~</span>
                <el-input-number
                  v-model="formData.expectedSalaryMax"
                  :min="0"
                  placeholder="最高"
                  class="!w-full"
                  controls-position="right"
                />
                <span class="ml-8px whitespace-nowrap">元/月</span>
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="可到岗日期" prop="availableDate">
              <el-date-picker
                v-model="formData.availableDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="选择日期"
                class="!w-full"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="来源渠道" prop="source">
              <el-select v-model="formData.source" placeholder="请选择" class="!w-full">
                <el-option
                  v-for="dict in getIntDictOptions(DICT_TYPE.HR_RESUME_SOURCE)"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="来源备注" prop="sourceRemark">
              <el-input v-model="formData.sourceRemark" placeholder="如猎头名称、内推人" />
            </el-form-item>
          </el-col>
        </el-row>
      </div>
      <!-- 步骤3: 经历信息 -->
      <div v-show="activeStep === 2">
        <!-- 教育经历 -->
        <div class="mb-16px">
          <div class="flex items-center justify-between mb-10px">
            <h4 class="font-bold">教育经历</h4>
            <el-button type="primary" link @click="addEducation">
              <Icon icon="ep:plus" class="mr-5px" />添加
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
                <el-form-item label="学校" :prop="`educationList.${index}.school`">
                  <el-input v-model="edu.school" placeholder="学校名称" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="专业" :prop="`educationList.${index}.major`">
                  <el-input v-model="edu.major" placeholder="专业" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="学历" :prop="`educationList.${index}.degree`">
                  <el-select v-model="edu.degree" placeholder="学历" class="!w-full">
                    <el-option
                      v-for="dict in getIntDictOptions(DICT_TYPE.HR_EDUCATION)"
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
                <el-form-item label="开始时间">
                  <el-date-picker
                    v-model="edu.startDate"
                    type="month"
                    value-format="YYYY-MM-DD"
                    placeholder="开始"
                    class="!w-full"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="结束时间">
                  <el-date-picker
                    v-model="edu.endDate"
                    type="month"
                    value-format="YYYY-MM-DD"
                    placeholder="结束"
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
            <h4 class="font-bold">工作经历</h4>
            <el-button type="primary" link @click="addWorkExp">
              <Icon icon="ep:plus" class="mr-5px" />添加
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
                <el-form-item label="公司" :prop="`workExpList.${index}.company`">
                  <el-input v-model="work.company" placeholder="公司名称" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="职位" :prop="`workExpList.${index}.position`">
                  <el-input v-model="work.position" placeholder="职位" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="部门" :prop="`workExpList.${index}.department`">
                  <el-input v-model="work.department" placeholder="部门" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="16">
              <el-col :span="8">
                <el-form-item label="开始时间">
                  <el-date-picker
                    v-model="work.startDate"
                    type="month"
                    value-format="YYYY-MM-DD"
                    placeholder="开始"
                    class="!w-full"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="结束时间">
                  <el-date-picker
                    v-model="work.endDate"
                    type="month"
                    value-format="YYYY-MM-DD"
                    placeholder="结束"
                    class="!w-full"
                    :disabled="work.isCurrent === 1"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="在职">
                  <el-checkbox
                    v-model="work.isCurrent"
                    :true-value="1"
                    :false-value="0"
                    @change="(val: any) => { if (val) work.endDate = '' }"
                  >当前在职</el-checkbox>
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="工作描述">
              <el-input
                v-model="work.description"
                type="textarea"
                :rows="2"
                placeholder="请输入工作描述"
              />
            </el-form-item>
          </div>
        </div>
        <!-- 项目经历 -->
        <div class="mb-16px">
          <div class="flex items-center justify-between mb-10px">
            <h4 class="font-bold">项目经历</h4>
            <el-button type="primary" link @click="addProjectExp">
              <Icon icon="ep:plus" class="mr-5px" />添加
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
                <el-form-item label="项目名称" :prop="`projectExpList.${index}.projectName`">
                  <el-input v-model="proj.projectName" placeholder="项目名称" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="担任角色" :prop="`projectExpList.${index}.role`">
                  <el-input v-model="proj.role" placeholder="担任角色" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="16">
              <el-col :span="12">
                <el-form-item label="开始时间">
                  <el-date-picker
                    v-model="proj.startDate"
                    type="month"
                    value-format="YYYY-MM-DD"
                    placeholder="开始"
                    class="!w-full"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="结束时间">
                  <el-date-picker
                    v-model="proj.endDate"
                    type="month"
                    value-format="YYYY-MM-DD"
                    placeholder="结束"
                    class="!w-full"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="项目描述">
              <el-input
                v-model="proj.description"
                type="textarea"
                :rows="2"
                placeholder="请输入项目描述"
              />
            </el-form-item>
          </div>
        </div>
      </div>
      <!-- 步骤4: 附件与标签 -->
      <div v-show="activeStep === 3">
        <el-form-item label="简历附件">
          <UploadFile v-model="formData.resumeUrl" :limit="1" />
        </el-form-item>
        <el-form-item label="标签">
          <el-select v-model="formData.tagIds" multiple filterable placeholder="选择标签" class="!w-full">
            <el-option v-for="tag in tagList" :key="tag.id" :label="tag.name" :value="tag.id">
              <span
                class="inline-block w-12px h-12px rounded-full mr-6px align-middle"
                :style="{ backgroundColor: tag.color || '#409EFF' }"
              ></span>
              {{ tag.name }}
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="formData.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
          />
        </el-form-item>
      </div>
    </el-form>
    <template #footer>
      <el-button v-if="activeStep > 0" @click="activeStep--">上一步</el-button>
      <el-button v-if="activeStep < 3" type="primary" @click="nextStep">下一步</el-button>
      <el-button
        v-if="activeStep === 3"
        type="primary"
        :loading="formLoading"
        @click="submitForm"
      >
        {{ formType === 'create' ? '确认创建' : '确认修改' }}
      </el-button>
      <el-button @click="dialogVisible = false">取消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { ResumeApi, ResumeVO, ResumeEducationVO, ResumeWorkExpVO, ResumeProjectExpVO } from '@/api/hr/resume'
import { ResumeTagApi, TagVO } from '@/api/hr/resumeTag'

defineOptions({ name: 'ResumeForm' })

const message = useMessage()
const dialogVisible = ref(false)
const formLoading = ref(false)
const formType = ref('create')
const activeStep = ref(0)
const parsing = ref(false)
const tagList = ref<TagVO[]>([])
const dialogTitle = computed(() => (formType.value === 'create' ? '新增简历' : '编辑简历'))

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
const rules = reactive({
  name: [{ required: true, message: '姓名不能为空', trigger: 'blur' }],
  phone: [{ required: true, message: '手机号不能为空', trigger: 'blur' }]
})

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
      message.success('创建成功')
    } else {
      await ResumeApi.update(formData.value)
      message.success('修改成功')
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
    message.warning('仅支持 PDF、Word 格式')
    return false
  }
  if (file.size > 10 * 1024 * 1024) {
    message.warning('文件大小不能超过 10MB')
    return false
  }
  return true
}

const handleParseResume = async ({ file }: { file: File }) => {
  parsing.value = true
  try {
    const fd = new FormData()
    fd.append('file', file)
    const result = await ResumeApi.parseFile(fd)
    // 回填表单（AI 解析结果覆盖空值）
    if (result) {
      Object.keys(result).forEach((key) => {
        if (result[key] != null && key !== 'id' && key !== 'status') {
          ;(formData.value as any)[key] = result[key]
        }
      })
    }
    message.success('简历解析成功，请检查信息后保存')
  } catch {
    message.error('解析失败，请手动填写')
  } finally {
    parsing.value = false
  }
}
</script>
