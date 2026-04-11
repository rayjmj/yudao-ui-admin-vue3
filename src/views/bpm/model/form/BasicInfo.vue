<template>
  <el-form
    ref="formRef"
    :model="modelData"
    :rules="rules"
    label-position="top"
    require-asterisk-position="right"
    class="bpm-basic-form"
  >
    <section class="bpm-basic-form__section">
      <h3 class="bpm-basic-form__section-title">{{ t('bpm.modelForm.sectionBasic') }}</h3>
      <p class="bpm-basic-form__section-hint">{{ t('bpm.modelForm.sectionBasicHint') }}</p>
      <el-form-item :label="t('bpm.u.flowKey')" prop="key">
        <div class="bpm-basic-form__inline-tip">
          <el-input
            v-model="modelData.key"
            :disabled="!!modelData.id"
            class="bpm-basic-form__control"
            :placeholder="t('bpm.u.qingShuRuLiuChengBiaoShiYiZiMuHuoXiaHuaXianKaiTou')"
          />
          <el-tooltip
            :content="modelData.id ? '流程标识不可修改！' : '新建后，流程标识不可修改！'"
            effect="light"
            placement="top"
          >
            <Icon icon="ep:question-filled" class="bpm-basic-form__tip-icon" />
          </el-tooltip>
        </div>
      </el-form-item>
      <el-form-item :label="t('bpm.u.flowName')" prop="name">
        <el-input
          v-model="modelData.name"
          :disabled="!!modelData.id"
          clearable
          class="bpm-basic-form__control"
          :placeholder="t('bpm.u.enterFlowName')"
        />
      </el-form-item>
      <el-form-item :label="t('bpm.u.liuChengFenLei')" prop="category">
        <el-select
          v-model="modelData.category"
          class="bpm-basic-form__control"
          clearable
          :placeholder="t('bpm.u.qingXuanZeLiuChengFenLei')"
        >
          <el-option
            v-for="category in categoryList"
            :key="category.code"
            :label="category.name"
            :value="category.code"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('bpm.u.liuChengTuBiao')">
        <UploadImg v-model="modelData.icon" :limit="1" height="64px" width="64px" />
      </el-form-item>
    </section>

    <section class="bpm-basic-form__section">
      <h3 class="bpm-basic-form__section-title">{{ t('bpm.modelForm.sectionDisplay') }}</h3>
      <p class="bpm-basic-form__section-hint">{{ t('bpm.modelForm.sectionDisplayHint') }}</p>
      <el-form-item :label="t('bpm.u.liuChengMiaoShu')" prop="description">
        <el-input
          v-model="modelData.description"
          class="bpm-basic-form__control"
          clearable
          type="textarea"
          :rows="3"
        />
      </el-form-item>
    </section>

    <el-collapse v-model="i18nOpen" class="bpm-basic-form__collapse">
      <el-collapse-item name="i18n">
        <template #title>
          <span class="bpm-basic-form__collapse-title">{{ t('bpm.modelForm.sectionI18n') }}</span>
          <span class="bpm-basic-form__collapse-sub">{{ t('bpm.modelForm.sectionI18nHint') }}</span>
        </template>
        <el-form-item :label="t('bpm.u.duoYuYanLiuChengMingChengJson')" class="!mb-16px">
          <el-input
            v-model="modelData.nameI18n"
            type="textarea"
            :rows="3"
            class="bpm-basic-form__mono"
            placeholder='{"zh":"补卡申请","en":"Punch Card","ja":"打刻申請"}'
          />
        </el-form-item>
        <el-form-item :label="t('bpm.u.duoYuYanLiuChengMiaoShuJson')">
          <el-input
            v-model="modelData.descriptionI18n"
            type="textarea"
            :rows="3"
            class="bpm-basic-form__mono"
            placeholder='{"zh":"描述","en":"Description","ja":"説明"}'
          />
        </el-form-item>
      </el-collapse-item>
    </el-collapse>

    <section class="bpm-basic-form__section">
      <h3 class="bpm-basic-form__section-title">{{ t('bpm.modelForm.sectionType') }}</h3>
      <p class="bpm-basic-form__section-hint">{{ t('bpm.modelForm.sectionTypeHint') }}</p>
      <el-form-item :label="t('bpm.u.liuChengLeiXing')" prop="type">
        <el-radio-group v-model="modelData.type" class="bpm-basic-form__radios">
          <el-radio
            v-for="dict in getIntDictOptions(DICT_TYPE.BPM_MODEL_TYPE)"
            :key="dict.value"
            :value="dict.value"
            border
          >
            {{ dict.label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="t('bpm.u.shiFouKeJian')" prop="visible">
        <el-radio-group v-model="modelData.visible" class="bpm-basic-form__radios">
          <el-radio
            v-for="dict in getBoolDictOptions(DICT_TYPE.INFRA_BOOLEAN_STRING)"
            :key="dict.value as string"
            :value="dict.value"
            border
          >
            {{ dict.label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
    </section>

    <section class="bpm-basic-form__section">
      <h3 class="bpm-basic-form__section-title">{{ t('bpm.modelForm.sectionPermission') }}</h3>
      <p class="bpm-basic-form__section-hint">{{ t('bpm.modelForm.sectionPermissionHint') }}</p>
      <el-form-item :label="t('bpm.u.shuiKeYiFaQi')" prop="startUserType">
        <el-select
          v-model="modelData.startUserType"
          class="bpm-basic-form__control"
          :placeholder="t('bpm.u.qingXuanZeShuiKeYiFaQi')"
          @change="handleStartUserTypeChange"
        >
          <el-option :label="t('bpm.u.quanYuan')" :value="0" />
          <el-option :label="t('bpm.u.zhiDingRenYuan')" :value="1" />
          <el-option :label="t('bpm.u.zhiDingBuMen')" :value="2" />
        </el-select>
        <div v-if="modelData.startUserType === 1" class="bpm-basic-form__chips">
          <div v-for="user in selectedStartUsers" :key="user.id" class="bpm-basic-form__chip">
            <el-avatar class="!m-0 mr-8px" :size="28" v-if="user.avatar" :src="user.avatar" />
            <el-avatar class="!m-0 mr-8px" :size="28" v-else>
              {{ user.nickname.substring(0, 1) }}
            </el-avatar>
            <span class="truncate">{{ user.nickname }}</span>
            <Icon
              icon="ep:close"
              class="bpm-basic-form__chip-remove"
              @click="handleRemoveStartUser(user)"
            />
          </div>
          <el-button type="primary" link @click="openStartUserSelect">
            <Icon icon="ep:plus" /> {{ t('bpm.u.xuanZeRenYuan') }}
          </el-button>
        </div>
        <div v-if="modelData.startUserType === 2" class="bpm-basic-form__chips">
          <div v-for="dept in selectedStartDepts" :key="dept.id" class="bpm-basic-form__chip">
            <Icon icon="ep:office-building" class="mr-8px text-18px text-[var(--el-text-color-secondary)]" />
            <span class="truncate">{{ dept.name }}</span>
            <Icon
              icon="ep:close"
              class="bpm-basic-form__chip-remove"
              @click="handleRemoveStartDept(dept)"
            />
          </div>
          <el-button type="primary" link @click="openStartDeptSelect">
            <Icon icon="ep:plus" /> {{ t('bpm.u.xuanZeBuMen') }}
          </el-button>
        </div>
      </el-form-item>
      <el-form-item :label="t('bpm.u.liuChengGuanLiYuan')" prop="managerUserIds">
        <div class="bpm-basic-form__chips">
          <div v-for="user in selectedManagerUsers" :key="user.id" class="bpm-basic-form__chip">
            <el-avatar class="!m-0 mr-8px" :size="28" v-if="user.avatar" :src="user.avatar" />
            <el-avatar class="!m-0 mr-8px" :size="28" v-else>
              {{ user.nickname.substring(0, 1) }}
            </el-avatar>
            <span class="truncate">{{ user.nickname }}</span>
            <Icon
              icon="ep:close"
              class="bpm-basic-form__chip-remove"
              @click="handleRemoveManagerUser(user)"
            />
          </div>
          <el-button type="primary" link @click="openManagerUserSelect">
            <Icon icon="ep:plus" />{{ t('bpm.u.xuanZeRenYuan') }}
          </el-button>
        </div>
      </el-form-item>
    </section>
  </el-form>

  <UserSelectForm ref="userSelectFormRef" @confirm="handleUserSelectConfirm" />
  <DeptSelectForm
    ref="deptSelectFormRef"
    :multiple="true"
    :check-strictly="true"
    @confirm="handleDeptSelectConfirm"
  />
</template>

<script lang="ts" setup>
import { DICT_TYPE, getBoolDictOptions, getIntDictOptions } from '@/utils/dict'
import * as UserApi from '@/api/system/user'
import { UserVO } from '@/api/system/user'
import { DeptVO } from '@/api/system/dept'
import { CategoryVO } from '@/api/bpm/category'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const i18nOpen = ref<string[]>([])

const props = defineProps({
  categoryList: {
    type: Array as PropType<CategoryVO[]>,
    required: true
  },
  deptList: {
    type: Array,
    required: true
  }
})

const formRef = ref()
const selectedStartUsers = ref<UserVO[]>([])
const selectedStartDepts = ref<DeptVO[]>([])
const selectedManagerUsers = ref<UserVO[]>([])
const userSelectFormRef = ref()
const deptSelectFormRef = ref()
const currentSelectType = ref<'start' | 'manager'>('start')

const rules = {
  name: [{ required: true, message: '流程名称不能为空', trigger: 'blur' }],
  key: [
    { required: true, message: '流程标识不能为空', trigger: 'blur' },
    {
      validator: (_rule: any, value: string, callback: any) => {
        if (!value) {
          callback()
          return
        }
        if (!/^[a-zA-Z_][\-_.0-9_a-zA-Z$]*$/.test(value)) {
          callback(new Error('只能包含字母、数字、下划线、连字符和点号，且必须以字母或下划线开头'))
          return
        }
        callback()
      },
      trigger: 'blur'
    }
  ],
  category: [{ required: true, message: '流程分类不能为空', trigger: 'blur' }],
  type: [{ required: true, message: '是否可见不能为空', trigger: 'blur' }],
  visible: [{ required: true, message: '是否可见不能为空', trigger: 'blur' }],
  managerUserIds: [{ required: true, message: '流程管理员不能为空', trigger: 'blur' }]
}

const modelData = defineModel<any>()

const hydrateUsersFromIds = async (ids: number[]) => {
  if (!ids?.length) return []
  const users = await Promise.all(
    ids.map(async (id) => {
      try {
        return await UserApi.getUser(id)
      } catch {
        return null
      }
    })
  )
  return users.filter(Boolean) as UserVO[]
}

watch(
  () => modelData.value,
  async (newVal) => {
    if (!newVal) return
    if (newVal.startUserIds?.length) {
      selectedStartUsers.value = await hydrateUsersFromIds(newVal.startUserIds)
    } else {
      selectedStartUsers.value = []
    }
    if (newVal.startDeptIds?.length) {
      selectedStartDepts.value = props.deptList.filter((dept: DeptVO) =>
        newVal.startDeptIds.includes(dept.id)
      ) as DeptVO[]
    } else {
      selectedStartDepts.value = []
    }
    if (newVal.managerUserIds?.length) {
      selectedManagerUsers.value = await hydrateUsersFromIds(newVal.managerUserIds)
    } else {
      selectedManagerUsers.value = []
    }
  },
  {
    immediate: true
  }
)

const openStartUserSelect = () => {
  currentSelectType.value = 'start'
  userSelectFormRef.value.open(0, selectedStartUsers.value)
}

const openStartDeptSelect = () => {
  deptSelectFormRef.value.open(selectedStartDepts.value)
}

const openManagerUserSelect = () => {
  currentSelectType.value = 'manager'
  userSelectFormRef.value.open(0, selectedManagerUsers.value)
}

const handleUserSelectConfirm = (_, users: UserVO[]) => {
  if (currentSelectType.value === 'start') {
    modelData.value = {
      ...modelData.value,
      startUserIds: users.map((u) => u.id)
    }
  } else {
    modelData.value = {
      ...modelData.value,
      managerUserIds: users.map((u) => u.id)
    }
  }
}

const handleDeptSelectConfirm = (depts: DeptVO[]) => {
  modelData.value = {
    ...modelData.value,
    startDeptIds: depts.map((d) => d.id)
  }
}

const handleStartUserTypeChange = (value: number) => {
  if (value === 0) {
    modelData.value = {
      ...modelData.value,
      startUserIds: [],
      startDeptIds: []
    }
  } else if (value === 1) {
    modelData.value = {
      ...modelData.value,
      startDeptIds: []
    }
  } else if (value === 2) {
    modelData.value = {
      ...modelData.value,
      startUserIds: []
    }
  }
}

const handleRemoveStartUser = (user: UserVO) => {
  modelData.value = {
    ...modelData.value,
    startUserIds: modelData.value.startUserIds.filter((id: number) => id !== user.id)
  }
}

const handleRemoveStartDept = (dept: DeptVO) => {
  modelData.value = {
    ...modelData.value,
    startDeptIds: modelData.value.startDeptIds.filter((id: number) => id !== dept.id)
  }
}

const handleRemoveManagerUser = (user: UserVO) => {
  modelData.value = {
    ...modelData.value,
    managerUserIds: modelData.value.managerUserIds.filter((id: number) => id !== user.id)
  }
}

const validate = async () => {
  await formRef.value?.validate()
}

defineExpose({
  validate
})
</script>

<style lang="scss" scoped>
.bpm-basic-form {
  :deep(.el-form-item) {
    margin-bottom: 20px;
  }

  :deep(.el-form-item__label) {
    margin-bottom: 6px;
    font-size: 13px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }
}

.bpm-basic-form__section {
  margin-bottom: 28px;
}

.bpm-basic-form__section-title {
  margin: 0 0 6px;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--el-text-color-primary);
}

.bpm-basic-form__section-hint {
  margin: 0 0 18px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--el-text-color-secondary);
}

.bpm-basic-form__control {
  width: 100%;
  max-width: 100%;
}

.bpm-basic-form__inline-tip {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  width: 100%;
}

.bpm-basic-form__tip-icon {
  flex-shrink: 0;
  margin-top: 10px;
  font-size: 16px;
  color: var(--el-text-color-secondary);
  cursor: help;
}

.bpm-basic-form__radios {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.bpm-basic-form__collapse {
  margin-bottom: 28px;
  overflow: hidden;
  border: 1px solid rgba(15, 23, 42, 0.1);
  border-radius: 12px;

  :deep(.el-collapse-item__header) {
    flex-wrap: wrap;
    height: auto;
    min-height: 52px;
    padding: 12px 16px;
    font-weight: 600;
    line-height: 1.4;
    background: color-mix(in srgb, var(--el-fill-color-light) 55%, var(--el-bg-color));
    border: none;
  }

  :deep(.el-collapse-item__wrap) {
    border: none;
  }

  :deep(.el-collapse-item__content) {
    padding: 16px 16px 8px;
  }
}

.bpm-basic-form__collapse-title {
  display: block;
  width: 100%;
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.bpm-basic-form__collapse-sub {
  display: block;
  width: 100%;
  margin-top: 4px;
  font-size: 12px;
  font-weight: 400;
  color: var(--el-text-color-secondary);
}

.bpm-basic-form__mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New',
    monospace;
  font-size: 13px;
}

.bpm-basic-form__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  margin-top: 4px;
}

.bpm-basic-form__chip {
  display: inline-flex;
  max-width: 100%;
  align-items: center;
  height: 36px;
  padding: 0 10px 0 6px;
  background: var(--el-fill-color-blank);
  border: 1px solid rgba(15, 23, 42, 0.1);
  border-radius: 999px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  transition: border-color 0.15s ease;

  &:hover {
    border-color: color-mix(in srgb, var(--el-color-primary) 25%, transparent);
  }
}

.bpm-basic-form__chip-remove {
  flex-shrink: 0;
  margin-left: 8px;
  font-size: 14px;
  color: var(--el-text-color-secondary);
  cursor: pointer;
  transition: color 0.15s ease;

  &:hover {
    color: var(--el-color-danger);
  }
}
</style>
