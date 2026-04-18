<template>
  <div class="permission-container">
    <el-tabs v-model="activeTab" class="permission-tabs" @tab-change="handleTabChange">
      <!-- 资源权限 -->
      <el-tab-pane label="资源权限" name="resource">
        <ContentWrap>
          <el-form class="-mb-15px" :model="resourceQuery" :inline="true" label-width="80px">
            <el-form-item label="资源类型" prop="resourceType">
              <el-select
                v-model="resourceQuery.resourceType"
                placeholder="请选择资源类型"
                class="!w-180px"
              >
                <el-option
                  v-for="item in resTypes"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="资源ID" prop="resourceId">
              <el-input-number
                v-model="resourceQuery.resourceId"
                :controls="false"
                placeholder="请输入资源ID"
                class="!w-180px"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="loadPerms">
                <Icon icon="ep:search" class="mr-5px" /> 搜索
              </el-button>
              <el-button
                type="primary"
                plain
                @click="handleAddPerm"
                v-hasPermi="['databi:permission:update']"
              >
                <Icon icon="ep:plus" class="mr-5px" /> 新增
              </el-button>
            </el-form-item>
          </el-form>
        </ContentWrap>
        <ContentWrap>
          <el-table v-loading="permLoading" :data="permList">
            <el-table-column label="授权类型" align="center" width="120">
              <template #default="{ row }">
                <el-tag :type="grantTypeTag[row.grantType]" size="small">
                  {{ grantTypeLabels[row.grantType] || row.grantType }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="授权对象" align="center" min-width="160">
              <template #default="{ row }">
                {{ resolveGrantName(row.grantType, row.grantId) }}
              </template>
            </el-table-column>
            <el-table-column label="权限级别" align="center" width="120">
              <template #default="{ row }">
                <el-tag :type="permLevelTag[row.permissionLevel]" size="small">
                  {{ permLevelLabels[row.permissionLevel] || row.permissionLevel }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" align="center" width="100">
              <template #default="{ row }">
                <el-button
                  link
                  type="danger"
                  @click="handleDeletePerm(row.id)"
                  v-hasPermi="['databi:permission:delete']"
                >
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-empty v-if="!permLoading && permList.length === 0" description="暂无权限配置" />
        </ContentWrap>
      </el-tab-pane>

      <!-- 行级权限 -->
      <el-tab-pane label="行级权限" name="row">
        <ContentWrap>
          <el-form class="-mb-15px" :model="rowQuery" :inline="true" label-width="80px">
            <el-form-item label="数据集" prop="datasetId">
              <el-select
                v-model="rowQuery.datasetId"
                placeholder="请选择数据集"
                filterable
                class="!w-240px"
              >
                <el-option
                  v-for="ds in datasetList"
                  :key="ds.id"
                  :label="ds.name"
                  :value="ds.id"
                />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="loadRowPerms">
                <Icon icon="ep:search" class="mr-5px" /> 搜索
              </el-button>
              <el-button
                type="primary"
                plain
                @click="handleAddRowPerm"
                v-hasPermi="['databi:permission:update']"
              >
                <Icon icon="ep:plus" class="mr-5px" /> 新增
              </el-button>
            </el-form-item>
          </el-form>
        </ContentWrap>
        <ContentWrap>
          <el-table v-loading="rowLoading" :data="rowPermList">
            <el-table-column label="授权类型" align="center" width="120">
              <template #default="{ row }">
                <el-tag :type="grantTypeTag[row.grantType]" size="small">
                  {{ grantTypeLabels[row.grantType] || row.grantType }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="授权对象" align="center" width="160">
              <template #default="{ row }">
                {{ resolveGrantName(row.grantType, row.grantId) }}
              </template>
            </el-table-column>
            <el-table-column label="过滤规则" align="center" min-width="280">
              <template #default="{ row }">
                <div v-if="row.filterRules && row.filterRules.length" class="filter-rules">
                  <el-tag
                    v-for="(rule, idx) in row.filterRules"
                    :key="idx"
                    size="small"
                    type="info"
                    class="mr-4px mb-4px"
                  >
                    字段{{ rule.fieldId }} {{ rule.operator }} {{ formatValues(rule.values) }}
                  </el-tag>
                </div>
                <span v-else class="text-gray-400">无</span>
              </template>
            </el-table-column>
            <el-table-column label="启用" align="center" width="80">
              <template #default="{ row }">
                <el-tag :type="row.enabled ? 'success' : 'info'" size="small">
                  {{ row.enabled ? '是' : '否' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
          <el-empty v-if="!rowLoading && rowPermList.length === 0" description="暂无行权限配置" />
        </ContentWrap>
      </el-tab-pane>

      <!-- 列级权限 -->
      <el-tab-pane label="列级权限" name="column">
        <ContentWrap>
          <el-form class="-mb-15px" :model="colQuery" :inline="true" label-width="80px">
            <el-form-item label="数据集" prop="datasetId">
              <el-select
                v-model="colQuery.datasetId"
                placeholder="请选择数据集"
                filterable
                class="!w-240px"
              >
                <el-option
                  v-for="ds in datasetList"
                  :key="ds.id"
                  :label="ds.name"
                  :value="ds.id"
                />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="loadColPerms">
                <Icon icon="ep:search" class="mr-5px" /> 搜索
              </el-button>
              <el-button
                type="primary"
                plain
                @click="handleAddColPerm"
                v-hasPermi="['databi:permission:update']"
              >
                <Icon icon="ep:plus" class="mr-5px" /> 新增
              </el-button>
            </el-form-item>
          </el-form>
        </ContentWrap>
        <ContentWrap>
          <el-table v-loading="colLoading" :data="colPermList">
            <el-table-column label="授权类型" align="center" width="120">
              <template #default="{ row }">
                <el-tag :type="grantTypeTag[row.grantType]" size="small">
                  {{ grantTypeLabels[row.grantType] || row.grantType }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="授权对象" align="center" width="160">
              <template #default="{ row }">
                {{ resolveGrantName(row.grantType, row.grantId) }}
              </template>
            </el-table-column>
            <el-table-column label="允许字段" align="center" min-width="200">
              <template #default="{ row }">
                <div v-if="row.allowedFields && row.allowedFields.length" class="filter-rules">
                  <el-tag
                    v-for="fid in row.allowedFields"
                    :key="fid"
                    size="small"
                    class="mr-4px mb-4px"
                  >
                    字段 {{ fid }}
                  </el-tag>
                </div>
                <span v-else class="text-gray-400">全部</span>
              </template>
            </el-table-column>
            <el-table-column label="脱敏字段" align="center" min-width="200">
              <template #default="{ row }">
                <div v-if="row.desensitizeFields && row.desensitizeFields.length" class="filter-rules">
                  <el-tag
                    v-for="(df, idx) in row.desensitizeFields"
                    :key="idx"
                    size="small"
                    type="warning"
                    class="mr-4px mb-4px"
                  >
                    字段{{ df.fieldId }}: {{ desensitizeLabels[df.rule] || df.rule }}
                  </el-tag>
                </div>
                <span v-else class="text-gray-400">无</span>
              </template>
            </el-table-column>
            <el-table-column label="启用" align="center" width="80">
              <template #default="{ row }">
                <el-tag :type="row.enabled ? 'success' : 'info'" size="small">
                  {{ row.enabled ? '是' : '否' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
          <el-empty v-if="!colLoading && colPermList.length === 0" description="暂无列权限配置" />
        </ContentWrap>
      </el-tab-pane>
    </el-tabs>

    <!-- 新增资源权限弹窗 -->
    <Dialog v-model="permDialogVisible" title="新增资源权限" width="500px">
      <el-form ref="permFormRef" :model="permForm" :rules="permFormRules" label-width="100px">
        <el-form-item label="资源类型" prop="resourceType">
          <el-select v-model="permForm.resourceType" class="!w-full">
            <el-option v-for="t in resTypes" :key="t.value" :label="t.label" :value="t.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="资源ID" prop="resourceId">
          <el-input-number v-model="permForm.resourceId" :controls="false" class="!w-full" />
        </el-form-item>
        <el-form-item label="授权类型" prop="grantType">
          <el-select v-model="permForm.grantType" class="!w-full" @change="permForm.grantId = undefined">
            <el-option label="用户" value="user" />
            <el-option label="角色" value="role" />
            <el-option label="部门" value="dept" />
          </el-select>
        </el-form-item>
        <el-form-item label="授权对象" prop="grantId">
          <el-select v-model="permForm.grantId" filterable class="!w-full" placeholder="请选择">
            <template v-if="permForm.grantType === 'user'">
              <el-option v-for="u in userList" :key="u.id" :label="u.nickname" :value="u.id" />
            </template>
            <template v-else-if="permForm.grantType === 'role'">
              <el-option v-for="r in roleList" :key="r.id" :label="r.name" :value="r.id" />
            </template>
            <template v-else>
              <el-option v-for="d in deptList" :key="d.id" :label="d.name" :value="d.id" />
            </template>
          </el-select>
        </el-form-item>
        <el-form-item label="权限级别" prop="permissionLevel">
          <el-select v-model="permForm.permissionLevel" class="!w-full">
            <el-option label="查看" value="view" />
            <el-option label="编辑" value="edit" />
            <el-option label="管理" value="manage" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="permDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitPermForm">确定</el-button>
      </template>
    </Dialog>

    <!-- 新增行权限弹窗 -->
    <Dialog v-model="rowPermDialogVisible" title="新增行级权限" width="600px">
      <el-form ref="rowPermFormRef" :model="rowPermForm" :rules="rowPermFormRules" label-width="100px">
        <el-form-item label="数据集" prop="datasetId">
          <el-select v-model="rowPermForm.datasetId" filterable class="!w-full">
            <el-option v-for="ds in datasetList" :key="ds.id" :label="ds.name" :value="ds.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="授权类型" prop="grantType">
          <el-select v-model="rowPermForm.grantType" class="!w-full" @change="rowPermForm.grantId = undefined">
            <el-option label="用户" value="user" />
            <el-option label="角色" value="role" />
            <el-option label="部门" value="dept" />
          </el-select>
        </el-form-item>
        <el-form-item label="授权对象" prop="grantId">
          <el-select v-model="rowPermForm.grantId" filterable class="!w-full">
            <template v-if="rowPermForm.grantType === 'user'">
              <el-option v-for="u in userList" :key="u.id" :label="u.nickname" :value="u.id" />
            </template>
            <template v-else-if="rowPermForm.grantType === 'role'">
              <el-option v-for="r in roleList" :key="r.id" :label="r.name" :value="r.id" />
            </template>
            <template v-else>
              <el-option v-for="d in deptList" :key="d.id" :label="d.name" :value="d.id" />
            </template>
          </el-select>
        </el-form-item>
        <el-form-item label="过滤规则">
          <el-input
            v-model="rowPermForm.filterRulesStr"
            type="textarea"
            :rows="4"
            placeholder='JSON 格式，如: [{"fieldId":1,"operator":"eq","values":["北京"]}]'
            style="font-family: monospace"
          />
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="rowPermForm.enabled" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rowPermDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitRowPermForm">确定</el-button>
      </template>
    </Dialog>

    <!-- 新增列权限弹窗 -->
    <Dialog v-model="colPermDialogVisible" title="新增列级权限" width="600px">
      <el-form ref="colPermFormRef" :model="colPermForm" :rules="colPermFormRules" label-width="100px">
        <el-form-item label="数据集" prop="datasetId">
          <el-select v-model="colPermForm.datasetId" filterable class="!w-full">
            <el-option v-for="ds in datasetList" :key="ds.id" :label="ds.name" :value="ds.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="授权类型" prop="grantType">
          <el-select v-model="colPermForm.grantType" class="!w-full" @change="colPermForm.grantId = undefined">
            <el-option label="用户" value="user" />
            <el-option label="角色" value="role" />
            <el-option label="部门" value="dept" />
          </el-select>
        </el-form-item>
        <el-form-item label="授权对象" prop="grantId">
          <el-select v-model="colPermForm.grantId" filterable class="!w-full">
            <template v-if="colPermForm.grantType === 'user'">
              <el-option v-for="u in userList" :key="u.id" :label="u.nickname" :value="u.id" />
            </template>
            <template v-else-if="colPermForm.grantType === 'role'">
              <el-option v-for="r in roleList" :key="r.id" :label="r.name" :value="r.id" />
            </template>
            <template v-else>
              <el-option v-for="d in deptList" :key="d.id" :label="d.name" :value="d.id" />
            </template>
          </el-select>
        </el-form-item>
        <el-form-item label="允许字段">
          <el-input
            v-model="colPermForm.allowedFieldsStr"
            type="textarea"
            :rows="3"
            placeholder='字段ID列表，如: [1, 2, 3]（留空表示允许全部）'
            style="font-family: monospace"
          />
        </el-form-item>
        <el-form-item label="脱敏字段">
          <el-input
            v-model="colPermForm.desensitizeFieldsStr"
            type="textarea"
            :rows="3"
            placeholder='JSON 格式，如: [{"fieldId":1,"rule":"phone"}]'
            style="font-family: monospace"
          />
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="colPermForm.enabled" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="colPermDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitColPermForm">确定</el-button>
      </template>
    </Dialog>
  </div>
</template>
<script lang="ts" setup>
import { PermissionApi } from '@/api/databi/permission'
import { DatasetApi } from '@/api/databi/dataset'
import { getSimpleUserList } from '@/api/system/user'
import { getSimpleRoleList } from '@/api/system/role'
import { getSimpleDeptList } from '@/api/system/dept'

defineOptions({ name: 'DatabiPermission' })

const message = useMessage()
const activeTab = ref('resource')

/** 基础数据 */
const userList = ref<any[]>([])
const roleList = ref<any[]>([])
const deptList = ref<any[]>([])
const datasetList = ref<any[]>([])

const userMap = ref<Record<number, string>>({})
const roleMap = ref<Record<number, string>>({})
const deptMap = ref<Record<number, string>>({})

/** 常量映射 */
const resTypes = [
  { label: '数据源', value: 1 },
  { label: '数据集', value: 2 },
  { label: '图表', value: 3 },
  { label: '仪表盘', value: 4 },
  { label: '大屏', value: 5 }
]
const grantTypeLabels: Record<string, string> = { user: '用户', role: '角色', dept: '部门' }
const grantTypeTag: Record<string, string> = { user: '', role: 'success', dept: 'warning' }
const permLevelLabels: Record<string, string> = { view: '查看', edit: '编辑', manage: '管理' }
const permLevelTag: Record<string, string> = { view: 'info', edit: '', manage: 'danger' }
const desensitizeLabels: Record<string, string> = {
  phone: '手机号', idcard: '身份证', email: '邮箱', bankcard: '银行卡', custom: '自定义'
}

/** 解析授权对象名称 */
const resolveGrantName = (grantType: string, grantId: number): string => {
  if (grantType === 'user') return userMap.value[grantId] || `用户 ${grantId}`
  if (grantType === 'role') return roleMap.value[grantId] || `角色 ${grantId}`
  if (grantType === 'dept') return deptMap.value[grantId] || `部门 ${grantId}`
  return String(grantId)
}

const formatValues = (values: any): string => {
  if (!values) return ''
  if (Array.isArray(values)) return values.join(', ')
  return String(values)
}

// ===== 资源权限 =====
const resourceQuery = reactive({ resourceType: 4, resourceId: undefined as number | undefined })
const permList = ref<any[]>([])
const permLoading = ref(false)

const loadPerms = async () => {
  if (!resourceQuery.resourceId) return
  permLoading.value = true
  try {
    permList.value = await PermissionApi.getPermissionList(
      resourceQuery.resourceType,
      resourceQuery.resourceId
    )
  } finally {
    permLoading.value = false
  }
}

const handleDeletePerm = async (id: number) => {
  try {
    await message.delConfirm()
    await PermissionApi.deletePermission(id)
    message.success('删除成功')
    await loadPerms()
  } catch {}
}

// 新增资源权限
const permDialogVisible = ref(false)
const permFormRef = ref()
const permForm = reactive({
  resourceType: 4,
  resourceId: undefined as number | undefined,
  grantType: 'user',
  grantId: undefined as number | undefined,
  permissionLevel: 'view'
})
const permFormRules = {
  resourceType: [{ required: true, message: '请选择资源类型', trigger: 'change' }],
  resourceId: [{ required: true, message: '请输入资源ID', trigger: 'blur' }],
  grantType: [{ required: true, message: '请选择授权类型', trigger: 'change' }],
  grantId: [{ required: true, message: '请选择授权对象', trigger: 'change' }],
  permissionLevel: [{ required: true, message: '请选择权限级别', trigger: 'change' }]
}

const handleAddPerm = () => {
  permForm.resourceType = resourceQuery.resourceType
  permForm.resourceId = resourceQuery.resourceId
  permForm.grantType = 'user'
  permForm.grantId = undefined
  permForm.permissionLevel = 'view'
  permDialogVisible.value = true
}

const submitPermForm = async () => {
  if (!permFormRef.value) return
  const valid = await permFormRef.value.validate()
  if (!valid) return
  try {
    await PermissionApi.savePermissionBatch([{
      resourceType: String(permForm.resourceType),
      resourceId: permForm.resourceId!,
      grantType: permForm.grantType,
      grantId: permForm.grantId!,
      permissionLevel: permForm.permissionLevel
    }])
    message.success('添加成功')
    permDialogVisible.value = false
    await loadPerms()
  } catch {}
}

// ===== 行级权限 =====
const rowQuery = reactive({ datasetId: undefined as number | undefined })
const rowPermList = ref<any[]>([])
const rowLoading = ref(false)

const loadRowPerms = async () => {
  if (!rowQuery.datasetId) return
  rowLoading.value = true
  try {
    rowPermList.value = await PermissionApi.getRowPermissionList(rowQuery.datasetId)
  } finally {
    rowLoading.value = false
  }
}

const rowPermDialogVisible = ref(false)
const rowPermFormRef = ref()
const rowPermForm = reactive({
  datasetId: undefined as number | undefined,
  grantType: 'user',
  grantId: undefined as number | undefined,
  filterRulesStr: '',
  enabled: true
})
const rowPermFormRules = {
  datasetId: [{ required: true, message: '请选择数据集', trigger: 'change' }],
  grantType: [{ required: true, message: '请选择授权类型', trigger: 'change' }],
  grantId: [{ required: true, message: '请选择授权对象', trigger: 'change' }]
}

const handleAddRowPerm = () => {
  rowPermForm.datasetId = rowQuery.datasetId
  rowPermForm.grantType = 'user'
  rowPermForm.grantId = undefined
  rowPermForm.filterRulesStr = ''
  rowPermForm.enabled = true
  rowPermDialogVisible.value = true
}

const submitRowPermForm = async () => {
  if (!rowPermFormRef.value) return
  const valid = await rowPermFormRef.value.validate()
  if (!valid) return
  try {
    let filterRules: any[] = []
    if (rowPermForm.filterRulesStr) {
      filterRules = JSON.parse(rowPermForm.filterRulesStr)
    }
    await PermissionApi.saveRowPermissionBatch([{
      datasetId: rowPermForm.datasetId!,
      grantType: rowPermForm.grantType,
      grantId: rowPermForm.grantId!,
      filterRules,
      enabled: rowPermForm.enabled
    }])
    message.success('添加成功')
    rowPermDialogVisible.value = false
    await loadRowPerms()
  } catch (e: any) {
    message.error('JSON 格式错误: ' + (e.message || ''))
  }
}

// ===== 列级权限 =====
const colQuery = reactive({ datasetId: undefined as number | undefined })
const colPermList = ref<any[]>([])
const colLoading = ref(false)

const loadColPerms = async () => {
  if (!colQuery.datasetId) return
  colLoading.value = true
  try {
    colPermList.value = await PermissionApi.getColumnPermissionList(colQuery.datasetId)
  } finally {
    colLoading.value = false
  }
}

const colPermDialogVisible = ref(false)
const colPermFormRef = ref()
const colPermForm = reactive({
  datasetId: undefined as number | undefined,
  grantType: 'user',
  grantId: undefined as number | undefined,
  allowedFieldsStr: '',
  desensitizeFieldsStr: '',
  enabled: true
})
const colPermFormRules = {
  datasetId: [{ required: true, message: '请选择数据集', trigger: 'change' }],
  grantType: [{ required: true, message: '请选择授权类型', trigger: 'change' }],
  grantId: [{ required: true, message: '请选择授权对象', trigger: 'change' }]
}

const handleAddColPerm = () => {
  colPermForm.datasetId = colQuery.datasetId
  colPermForm.grantType = 'user'
  colPermForm.grantId = undefined
  colPermForm.allowedFieldsStr = ''
  colPermForm.desensitizeFieldsStr = ''
  colPermForm.enabled = true
  colPermDialogVisible.value = true
}

const submitColPermForm = async () => {
  if (!colPermFormRef.value) return
  const valid = await colPermFormRef.value.validate()
  if (!valid) return
  try {
    let allowedFields: number[] = []
    let desensitizeFields: any[] = []
    if (colPermForm.allowedFieldsStr) {
      allowedFields = JSON.parse(colPermForm.allowedFieldsStr)
    }
    if (colPermForm.desensitizeFieldsStr) {
      desensitizeFields = JSON.parse(colPermForm.desensitizeFieldsStr)
    }
    await PermissionApi.saveColumnPermissionBatch([{
      datasetId: colPermForm.datasetId!,
      grantType: colPermForm.grantType,
      grantId: colPermForm.grantId!,
      allowedFields,
      desensitizeFields,
      enabled: colPermForm.enabled
    }])
    message.success('添加成功')
    colPermDialogVisible.value = false
    await loadColPerms()
  } catch (e: any) {
    message.error('JSON 格式错误: ' + (e.message || ''))
  }
}

/** Tab 切换 */
const handleTabChange = () => {}

/** 加载基础数据 */
const loadBaseData = async () => {
  try {
    const [users, roles, depts, datasets] = await Promise.all([
      getSimpleUserList(),
      getSimpleRoleList(),
      getSimpleDeptList(),
      DatasetApi.getDatasetList()
    ])
    userList.value = users || []
    roleList.value = roles || []
    deptList.value = depts || []
    datasetList.value = datasets || []
    // Build maps
    const uMap: Record<number, string> = {}
    users.forEach((u: any) => { uMap[u.id] = u.nickname || u.username })
    userMap.value = uMap
    const rMap: Record<number, string> = {}
    roles.forEach((r: any) => { rMap[r.id] = r.name })
    roleMap.value = rMap
    const dMap: Record<number, string> = {}
    depts.forEach((d: any) => { dMap[d.id] = d.name })
    deptMap.value = dMap
  } catch {}
}

onMounted(() => {
  loadBaseData()
})
</script>
<style scoped lang="scss">
.permission-container {
  padding: 0;
}

.permission-tabs {
  :deep(.el-tabs__header) {
    padding: 0 16px;
    background: var(--el-bg-color-overlay);
    margin-bottom: 0;
  }
}

.filter-rules {
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
}
</style>
