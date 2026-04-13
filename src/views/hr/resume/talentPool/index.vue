<template>
  <el-row :gutter="20">
    <!-- 左侧: 人才库分组树 -->
    <el-col :span="5" :xs="24">
      <ContentWrap class="h-1/1">
        <div class="pool-tree-panel">
          <div class="pool-tree-panel__header">
            <span class="pool-tree-panel__title">{{ t('hr.talentPool.groupTitle') }}</span>
            <el-button
              type="primary"
              link
              @click="openPoolForm('create')"
              v-hasPermi="['hr:talent-pool:create']"
            >
              <Icon icon="ep:plus" />
            </el-button>
          </div>
          <el-input
            v-model="filterText"
            class="pool-tree-panel__search"
            clearable
            :placeholder="t('hr.talentPool.searchGroup')"
          >
            <template #prefix>
              <Icon icon="ep:search" class="pool-tree-panel__search-icon" />
            </template>
          </el-input>
          <div class="pool-tree-panel__tree">
            <!-- "全部" 虚拟节点 -->
            <div
              class="pool-tree-all-node"
              :class="{ 'is-active': !selectedPoolId }"
              @click="handleSelectAll"
            >
              <Icon icon="ep:folder-opened" class="mr-6px" />
              <span>{{ t('hr.talentPool.allPools') }}</span>
              <span class="pool-tree-all-node__count">{{ totalPoolCount }}</span>
            </div>
            <el-tree
              ref="treeRef"
              :data="poolTree"
              :props="{ label: 'name', children: 'children' }"
              node-key="id"
              :expand-on-click-node="false"
              :filter-node-method="filterNode"
              default-expand-all
              highlight-current
              @node-click="handleNodeClick"
            >
              <template #default="{ node, data }">
                <div class="pool-tree-node">
                  <div class="pool-tree-node__label">
                    <Icon icon="ep:folder" class="mr-6px" style="color: var(--el-color-primary)" />
                    <span>{{ node.label }}</span>
                  </div>
                  <div class="pool-tree-node__actions" @click.stop>
                    <el-dropdown trigger="click" @command="(cmd: string) => handleNodeCommand(cmd, data)">
                      <el-button link size="small" class="pool-tree-node__more">
                        <Icon icon="ep:more-filled" />
                      </el-button>
                      <template #dropdown>
                        <el-dropdown-menu>
                          <el-dropdown-item command="edit">
                            <Icon icon="ep:edit" class="mr-5px" />{{ t('hr.talentPool.editGroup') }}
                          </el-dropdown-item>
                          <el-dropdown-item command="addChild">
                            <Icon icon="ep:plus" class="mr-5px" />{{ t('hr.talentPool.addChild') }}
                          </el-dropdown-item>
                          <el-dropdown-item command="delete" divided>
                            <span class="text-red-500">
                              <Icon icon="ep:delete" class="mr-5px" />{{ t('hr.talentPool.deleteGroup') }}
                            </span>
                          </el-dropdown-item>
                        </el-dropdown-menu>
                      </template>
                    </el-dropdown>
                  </div>
                </div>
              </template>
            </el-tree>
          </div>
        </div>
      </ContentWrap>
    </el-col>
    <!-- 右侧: 简历列表 -->
    <el-col :span="19" :xs="24">
      <ContentWrap>
        <!-- 搜索区 -->
        <div class="flex items-center justify-between mb-16px">
          <div class="flex items-center">
            <div class="pool-title-badge">
              <Icon icon="ep:folder-opened" class="mr-6px" />
              {{ selectedPoolName || t('hr.talentPool.allPools') }}
            </div>
            <el-tag type="info" size="small" class="ml-8px">{{ total }} {{ t('hr.resume.persons') }}</el-tag>
          </div>
          <div class="flex items-center gap-8px">
            <el-input
              v-model="searchName"
              :placeholder="t('hr.resume.searchName')"
              clearable
              class="!w-200px"
              @keyup.enter="handleSearch"
            >
              <template #prefix>
                <Icon icon="ep:search" />
              </template>
            </el-input>
          </div>
        </div>
        <!-- 数据表格 -->
        <el-table v-loading="loading" :data="resumeList" :stripe="true">
          <el-table-column :label="t('hr.resume.name')" align="center" prop="name" min-width="100">
            <template #default="{ row }">
              <el-link type="primary" :underline="false" @click="goDetail(row.id)">
                {{ row.name }}
              </el-link>
            </template>
          </el-table-column>
          <el-table-column :label="t('hr.resume.phone')" align="center" prop="phone" min-width="130" />
          <el-table-column :label="t('hr.resume.highestEducation')" align="center" prop="highestEducation" min-width="100">
            <template #default="{ row }">
              <dict-tag :type="DICT_TYPE.HR_EDUCATION" :value="row.highestEducation" />
            </template>
          </el-table-column>
          <el-table-column :label="t('hr.resume.workYears')" align="center" min-width="110">
            <template #default="{ row }">
              {{ row.workYears != null ? row.workYears + '年' : '-' }}
            </template>
          </el-table-column>
          <el-table-column
            :label="t('hr.resume.currentCompanyPosition')"
            align="center"
            min-width="200"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              {{ [row.currentCompany, row.currentPosition].filter(Boolean).join(' / ') || '-' }}
            </template>
          </el-table-column>
          <el-table-column :label="t('hr.resume.source')" align="center" prop="source" min-width="100">
            <template #default="{ row }">
              <dict-tag :type="DICT_TYPE.HR_RESUME_SOURCE" :value="row.source" />
            </template>
          </el-table-column>
          <el-table-column
            :label="t('hr.resume.entryTime')"
            align="center"
            prop="createTime"
            :formatter="dateFormatter"
            width="170"
          />
          <el-table-column :label="t('common.operate')" align="center" width="140" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="goDetail(row.id)">{{ t('common.detail') }}</el-button>
              <el-button
                link
                type="success"
                @click="handleActivate(row.id)"
                v-hasPermi="['hr:resume:update']"
              >{{ t('hr.resume.activate') }}</el-button>
            </template>
          </el-table-column>
        </el-table>
        <Pagination
          :total="total"
          v-model:page="queryParams.pageNo"
          v-model:limit="queryParams.pageSize"
          @pagination="fetchResumeList"
        />
      </ContentWrap>
    </el-col>
  </el-row>
  <!-- 人才库分组表单弹窗 -->
  <Dialog :title="poolFormTitle" v-model="poolDialogVisible" width="500px">
    <el-form
      ref="poolFormRef"
      :model="poolFormData"
      :rules="poolRules"
      label-width="100px"
    >
      <el-form-item :label="t('hr.talentPool.groupName')" prop="name">
        <el-input v-model="poolFormData.name" :placeholder="t('hr.talentPool.groupNamePlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('hr.talentPool.parentGroup')" prop="parentId">
        <el-tree-select
          v-model="poolFormData.parentId"
          :data="poolTree"
          :props="{ label: 'name', value: 'id', children: 'children' }"
          check-strictly
          node-key="id"
          :placeholder="t('hr.talentPool.parentGroupPlaceholder')"
          clearable
          class="!w-full"
        />
      </el-form-item>
      <el-form-item :label="t('hr.talentPool.sort')" prop="sort">
        <el-input-number v-model="poolFormData.sort" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('hr.talentPool.remark')" prop="remark">
        <el-input v-model="poolFormData.remark" type="textarea" :rows="2" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="poolDialogVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" :loading="poolLoading" @click="submitPoolForm">{{ t('common.ok') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ElTree } from 'element-plus'
import { dateFormatter } from '@/utils/formatTime'
import { DICT_TYPE } from '@/utils/dict'
import { ResumeApi, ResumeVO } from '@/api/hr/resume'
import { TalentPoolApi, TalentPoolVO } from '@/api/hr/talentPool'

defineOptions({ name: 'HrTalentPool' })

const message = useMessage()
const { t } = useI18n()
const { push } = useRouter()
const loading = ref(false)
const total = ref(0)
const totalPoolCount = ref(0)
const resumeList = ref<ResumeVO[]>([])
const poolTree = ref<TalentPoolVO[]>([])
const selectedPoolId = ref<number>()
const selectedPoolName = ref('')
const searchName = ref('')
const filterText = ref('')
const queryParams = reactive({ pageNo: 1, pageSize: 10 })
const treeRef = ref<InstanceType<typeof ElTree>>()

/** 获取人才库分组树 */
const fetchPoolTree = async () => {
  try {
    poolTree.value = await TalentPoolApi.getTree()
  } catch {}
}

/** 获取简历列表 */
const fetchResumeList = async () => {
  loading.value = true
  try {
    const data = await ResumeApi.getPage({
      ...queryParams,
      status: 6, // 人才库状态
      talentPoolId: selectedPoolId.value,
      name: searchName.value || undefined
    })
    resumeList.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 获取全部人才库数量 */
const fetchTotalCount = async () => {
  try {
    const data = await ResumeApi.getPage({ pageNo: 1, pageSize: 1, status: 6 })
    totalPoolCount.value = data.total
  } catch {}
}

/** 树筛选 */
const filterNode = (value: string, data: TalentPoolVO) => {
  if (!value) return true
  return data.name.includes(value)
}

watch(filterText, (val) => {
  treeRef.value?.filter(val)
})

/** 点击"全部" */
const handleSelectAll = () => {
  selectedPoolId.value = undefined
  selectedPoolName.value = ''
  treeRef.value?.setCurrentKey(undefined as any)
  queryParams.pageNo = 1
  fetchResumeList()
}

/** 点击树节点 */
const handleNodeClick = (data: TalentPoolVO) => {
  selectedPoolId.value = data.id
  selectedPoolName.value = data.name
  queryParams.pageNo = 1
  fetchResumeList()
}

const handleSearch = () => {
  queryParams.pageNo = 1
  fetchResumeList()
}

const goDetail = (id: number) => push({ name: 'HrResumeDetail', params: { id } })

/** 激活简历 — 从人才库恢复 */
const handleActivate = async (id: number) => {
  try {
    await message.confirm(t('hr.resume.activateConfirm'))
    await ResumeApi.activate(id)
    message.success(t('hr.resume.activateSuccess'))
    await fetchResumeList()
    await fetchTotalCount()
  } catch {}
}

/** 树节点右键菜单 */
const handleNodeCommand = (command: string, data: TalentPoolVO) => {
  switch (command) {
    case 'edit':
      openPoolForm('update', data)
      break
    case 'addChild':
      openPoolForm('create', undefined, data.id)
      break
    case 'delete':
      handleDeletePool(data.id!)
      break
  }
}

// === 人才库分组 CRUD ===
const poolDialogVisible = ref(false)
const poolLoading = ref(false)
const poolFormRef = ref()
const poolFormType = ref('create')
const poolFormTitle = computed(() => poolFormType.value === 'create' ? t('hr.talentPool.createGroup') : t('hr.talentPool.editGroupTitle'))
const poolFormData = ref<TalentPoolVO>({ name: '', parentId: 0, sort: 0 } as TalentPoolVO)
const poolRules = computed(() => ({
  name: [{ required: true, message: t('hr.talentPool.groupNameRequired'), trigger: 'blur' }]
}))

const openPoolForm = (type: string, data?: TalentPoolVO, parentId?: number) => {
  poolDialogVisible.value = true
  poolFormType.value = type
  if (data) {
    poolFormData.value = { ...data }
  } else {
    poolFormData.value = { name: '', parentId: parentId || selectedPoolId.value || 0, sort: 0 } as TalentPoolVO
  }
}

const submitPoolForm = async () => {
  await poolFormRef.value.validate()
  poolLoading.value = true
  try {
    if (poolFormType.value === 'create') {
      await TalentPoolApi.create(poolFormData.value)
      message.success(t('common.createSuccess'))
    } else {
      await TalentPoolApi.update(poolFormData.value)
      message.success(t('common.updateSuccess'))
    }
    poolDialogVisible.value = false
    await fetchPoolTree()
  } finally {
    poolLoading.value = false
  }
}

const handleDeletePool = async (id: number) => {
  try {
    await message.delConfirm()
    await TalentPoolApi.delete(id)
    message.success(t('common.delSuccess'))
    if (selectedPoolId.value === id) {
      selectedPoolId.value = undefined
      selectedPoolName.value = ''
    }
    await fetchPoolTree()
    await fetchResumeList()
  } catch {}
}

onMounted(() => {
  fetchPoolTree()
  fetchResumeList()
  fetchTotalCount()
})
</script>

<style lang="scss" scoped>
.pool-tree-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 480px;
}

.pool-tree-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.pool-tree-panel__title {
  position: relative;
  display: inline-flex;
  align-items: center;
  padding-left: 10px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--el-text-color-primary);

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    width: 3px;
    height: 14px;
    border-radius: 2px;
    background: var(--el-color-primary);
    transform: translateY(-50%);
  }
}

.pool-tree-panel__search {
  width: 100%;
  margin-bottom: 12px;

  :deep(.el-input__wrapper) {
    border-radius: 8px;
    box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.12) inset;
    transition:
      box-shadow 0.15s ease,
      background-color 0.15s ease;
  }

  :deep(.el-input__wrapper:hover) {
    box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.18) inset;
  }

  :deep(.el-input__wrapper.is-focus) {
    box-shadow: 0 0 0 1px var(--el-color-primary) inset;
  }
}

.pool-tree-panel__search-icon {
  color: var(--el-text-color-placeholder);
}

.pool-tree-panel__tree {
  flex: 1;
  min-height: 0;
  padding: 8px 6px 10px;
  overflow: auto;
  border-radius: 8px;
  background: color-mix(in srgb, rgb(15, 23, 42) 3.5%, var(--el-bg-color));
  box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.06) inset;

  :deep(.el-tree) {
    --el-tree-node-content-height: 34px;
    background: transparent;
    font-size: 13px;
    color: var(--el-text-color-regular);
  }

  :deep(.el-tree-node__content) {
    margin-bottom: 2px;
    border-radius: 6px;
    transition:
      background-color 0.15s ease,
      color 0.15s ease;
  }

  :deep(.el-tree-node__content:hover) {
    color: var(--el-text-color-primary);
    background-color: color-mix(in srgb, var(--el-color-primary) 9%, transparent) !important;
  }

  :deep(.el-tree-node.is-current > .el-tree-node__content) {
    font-weight: 600;
    color: var(--el-color-primary);
    background: color-mix(in srgb, var(--el-color-primary) 14%, transparent) !important;
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--el-color-primary) 28%, transparent);
  }

  :deep(.el-tree-node__expand-icon) {
    margin-right: 2px;
    padding: 4px;
    font-size: 14px;
    color: var(--el-text-color-secondary);
    border-radius: 4px;
    transition:
      transform 0.2s ease,
      color 0.15s ease,
      background-color 0.15s ease;
  }

  :deep(.el-tree-node__expand-icon:hover) {
    color: var(--el-color-primary);
    background: color-mix(in srgb, var(--el-color-primary) 8%, transparent);
  }

  :deep(.el-tree-node__expand-icon.is-leaf) {
    visibility: hidden;
    width: 14px;
    min-width: 14px;
    padding: 0;
    margin-right: 2px;
  }

  :deep(.el-tree-node__expand-icon.expanded) {
    transform: rotate(90deg);
  }
}

.pool-tree-all-node {
  display: flex;
  align-items: center;
  height: 34px;
  padding: 0 8px;
  margin-bottom: 4px;
  font-size: 13px;
  color: var(--el-text-color-regular);
  border-radius: 6px;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;

  &:hover {
    color: var(--el-text-color-primary);
    background-color: color-mix(in srgb, var(--el-color-primary) 9%, transparent);
  }

  &.is-active {
    font-weight: 600;
    color: var(--el-color-primary);
    background: color-mix(in srgb, var(--el-color-primary) 14%, transparent);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--el-color-primary) 28%, transparent);
  }
}

.pool-tree-all-node__count {
  margin-left: auto;
  font-size: 12px;
  color: var(--el-text-color-placeholder);
}

.pool-tree-node {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  overflow: hidden;
}

.pool-tree-node__label {
  display: flex;
  align-items: center;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.pool-tree-node__actions {
  flex-shrink: 0;
  opacity: 0;
  transition: opacity 0.15s ease;

  .el-tree-node__content:hover & {
    opacity: 1;
  }
}

.pool-tree-node__more {
  padding: 2px 4px !important;
  color: var(--el-text-color-secondary) !important;

  &:hover {
    color: var(--el-color-primary) !important;
    background: color-mix(in srgb, var(--el-color-primary) 10%, transparent) !important;
    border-radius: 4px;
  }
}

.pool-title-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  font-size: 15px;
  font-weight: 600;
  color: var(--el-color-primary);
  background: color-mix(in srgb, var(--el-color-primary) 8%, transparent);
  border-radius: 6px;
}
</style>
