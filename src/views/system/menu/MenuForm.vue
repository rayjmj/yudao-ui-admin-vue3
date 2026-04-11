<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" top="5vh">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item :label="t('system.u.shangJiCaiDan')">
        <el-tree-select
          v-model="formData.parentId"
          :data="menuTree"
          :default-expanded-keys="[0]"
          :props="defaultProps"
          check-strictly
          node-key="id"
        />
      </el-form-item>
      <el-form-item :label="t('system.u.caiDanMingCheng')" prop="name">
        <el-input v-model="formData.name" clearable :placeholder="t('system.u.qingShuRuCaiDanMingCheng')" />
      </el-form-item>
      <el-form-item :label="t('system.u.caiDanLeiXing')" prop="type">
        <el-radio-group v-model="formData.type">
          <el-radio-button
            v-for="dict in getIntDictOptions(DICT_TYPE.SYSTEM_MENU_TYPE)"
            :key="dict.label"
            :value="dict.value"
          >
            {{ dict.label }}
          </el-radio-button>
        </el-radio-group>
      </el-form-item>
      <el-form-item v-if="formData.type !== 3" :label="t('system.u.caiDanTuBiao')">
        <IconSelect v-model="formData.icon" clearable />
      </el-form-item>
      <el-form-item v-if="formData.type !== 3" :label="t('system.u.luYouDiZhi')" prop="path">
        <template #label>
          <Tooltip
            message="访问的路由地址，如：`user`。如需外网地址时，则以 `http(s)://` 开头"
            :title="t('system.u.luYouDiZhi')"
          />
        </template>
        <el-input v-model="formData.path" clearable :placeholder="t('system.u.qingShuRuLuYouDiZhi')" />
      </el-form-item>
      <el-form-item v-if="formData.type === 2" :label="t('system.u.dataeaseDaPingKeXuan')">
        <template #label>
          <Tooltip
            message="从 DataEase 选择大屏可自动填充 path 与组件；DataEase 不可用时请手动填写 path，如 /dataease/embed?dvId=xxx&busiFlag=dashboard"
            :title="t('system.u.dataeaseDaPing')"
          />
        </template>
        <el-select
          v-if="dataeaseAvailable && dashboardList.length > 0"
          v-model="selectedDashboardKey"
          clearable
          :placeholder="t('system.u.xuanZeDaPingZiDongTianChongPathHeZuJian')"
          style="width: 100%"
          @change="onDashboardSelect"
        >
          <el-option
            v-for="item in dashboardList"
            :key="`${item.id}::${item.busiFlag}`"
            :label="`${item.name} (${item.busiFlag})`"
            :value="`${item.id}::${item.busiFlag}`"
          >
            <span>{{ item.name }}</span>
            <span style="color: var(--el-text-color-secondary); font-size: 12px; margin-left: 8px">
              {{ item.busiFlag }}
            </span>
          </el-option>
        </el-select>
        <el-alert v-else-if="dashboardLoadDone" type="info" :closable="false" show-icon>
          {{ dataeaseAvailable ? '暂无大屏，请手动填写 path，如 /dataease/embed?dvId=xxx&busiFlag=dashboard' : 'DataEase 暂不可用，请手动填写 path，如 /dataease/embed?dvId=xxx&busiFlag=dashboard' }}
        </el-alert>
        <span v-else style="color: var(--el-text-color-secondary); font-size: 12px">加载中...</span>
      </el-form-item>
      <el-form-item v-if="formData.type === 2" :label="t('system.u.zuJianDiZhi')" prop="component">
        <el-input v-model="formData.component" clearable :placeholder="t('system.u.liRuShuoSystemUserIndex')" />
      </el-form-item>
      <el-form-item v-if="formData.type === 2" :label="t('system.u.zuJianMingZi')" prop="componentName">
        <el-input v-model="formData.componentName" clearable :placeholder="t('system.u.liRuShuoSystemuser')" />
      </el-form-item>
      <el-form-item v-if="formData.type !== 1" :label="t('system.u.quanXianBiaoShi')" prop="permission">
        <template #label>
          <Tooltip
            message="Controller 方法上的权限字符，如：@PreAuthorize(`@ss.hasPermission('system:user:list')`)"
            :title="t('system.u.quanXianBiaoShi')"
          />
        </template>
        <el-input v-model="formData.permission" clearable :placeholder="t('system.u.qingShuRuQuanXianBiaoShi')" />
      </el-form-item>
      <el-form-item :label="t('system.u.xianShiPaiXu')" prop="sort">
        <el-input-number v-model="formData.sort" :min="0" clearable controls-position="right" />
      </el-form-item>
      <el-form-item :label="t('system.u.caiDanZhuangTai')" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio
            v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
            :key="dict.label"
            :value="dict.value"
          >
            {{ dict.label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item v-if="formData.type !== 3" :label="t('system.u.xianShiZhuangTai')" prop="visible">
        <template #label>
          <Tooltip message="选择隐藏时，路由将不会出现在侧边栏，但仍然可以访问" :title="t('system.u.xianShiZhuangTai')" />
        </template>
        <el-radio-group v-model="formData.visible">
          <el-radio key="true" :value="true" border>显示</el-radio>
          <el-radio key="false" :value="false" border>隐藏</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item v-if="formData.type !== 3" :label="t('system.u.zongShiXianShi')" prop="alwaysShow">
        <template #label>
          <Tooltip
            message="选择不是时，当该菜单只有一个子菜单时，不展示自己，直接展示子菜单"
            :title="t('system.u.zongShiXianShi')"
          />
        </template>
        <el-radio-group v-model="formData.alwaysShow">
          <el-radio key="true" :value="true" border>总是</el-radio>
          <el-radio key="false" :value="false" border>不是</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item v-if="formData.type === 2" :label="t('system.u.huanCunZhuangTai')" prop="keepAlive">
        <template #label>
          <Tooltip
            message="选择缓存时，则会被 `keep-alive` 缓存，必须填写「组件名称」字段"
            :title="t('system.u.huanCunZhuangTai')"
          />
        </template>
        <el-radio-group v-model="formData.keepAlive">
          <el-radio key="true" :value="true" border>缓存</el-radio>
          <el-radio key="false" :value="false" border>不缓存</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">{{ t('system.common.ok') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('system.common.cancel') }}</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import * as MenuApi from '@/api/system/menu'
import {
  getDataEaseDashboardList,
  type DataEaseDashboardItemVO
} from '@/api/dataease'
import { CACHE_KEY, useCache } from '@/hooks/web/useCache'
import { CommonStatusEnum, SystemMenuTypeEnum } from '@/utils/constants'
import { defaultProps, handleTree } from '@/utils/tree'

defineOptions({ name: 'SystemMenuForm' })

const { wsCache } = useCache()
const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  name: '',
  permission: '',
  type: SystemMenuTypeEnum.DIR,
  sort: Number(undefined),
  parentId: 0,
  path: '',
  icon: '',
  component: '',
  componentName: '',
  status: CommonStatusEnum.ENABLE,
  visible: true,
  keepAlive: true,
  alwaysShow: true
})
const formRules = reactive({
  name: [{ required: true, message: '菜单名称不能为空', trigger: 'blur' }],
  type: [{ required: true, message: '菜单类型不能为空', trigger: 'blur' }],
  sort: [{ required: true, message: '菜单顺序不能为空', trigger: 'blur' }],
  path: [{ required: true, message: '路由地址不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '状态不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

/** DataEase 大屏选择器 */
const dataeaseAvailable = ref(false)
const dashboardList = ref<DataEaseDashboardItemVO[]>([])
const dashboardLoadDone = ref(false)
const selectedDashboardKey = ref<string | null>(null)

const fetchDashboardList = async () => {
  dataeaseAvailable.value = false
  dashboardList.value = []
  dashboardLoadDone.value = false
  selectedDashboardKey.value = null
  try {
    const res = await getDataEaseDashboardList()
    dataeaseAvailable.value = res.dataeaseAvailable
    dashboardList.value = res.list || []
    if (dataeaseAvailable.value && dashboardList.value.length > 0) {
      const path = formData.value.path || ''
      const dvIdMatch = path.match(/[?&](?:dvId|dvid)=([^&]+)/i)
      if (dvIdMatch) {
        const dvId = dvIdMatch[1]
        const busiMatch = path.match(/[?&]busiFlag=([^&]+)/)
        const busi = busiMatch ? busiMatch[1] : 'dashboard'
        const found = dashboardList.value.find((d) => d.id === dvId && d.busiFlag === busi)
        if (found) selectedDashboardKey.value = `${found.id}::${found.busiFlag}`
      }
    }
  } catch {
    dataeaseAvailable.value = false
    dashboardList.value = []
  } finally {
    dashboardLoadDone.value = true
  }
}

const onDashboardSelect = (key: string | null) => {
  if (!key) return
  const [id, busiFlag] = key.split('::')
  if (!id) return
  formData.value.path = `/dataease/embed?dvId=${id}&busiFlag=${busiFlag || 'dashboard'}`
  formData.value.component = 'dataease/EmbedViewer'
}

/** 打开弹窗 */
const open = async (type: string, id?: number, parentId?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (parentId) {
    formData.value.parentId = parentId
  }
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await MenuApi.getMenu(id)
    } finally {
      formLoading.value = false
    }
  }
  // 获得菜单列表
  await getTree()
}

// 当菜单类型为「菜单」时，获取 DataEase 大屏列表（不可用时不影响手动填写 path）
watch(
  () => [dialogVisible.value, formData.value.type] as const,
  ([visible, type]) => {
    if (visible && type === SystemMenuTypeEnum.MENU) {
      void fetchDashboardList()
    }
  }
)
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return
  // 提交请求
  formLoading.value = true
  try {
    if (
      formData.value.type === SystemMenuTypeEnum.DIR ||
      formData.value.type === SystemMenuTypeEnum.MENU
    ) {
      if (!isExternal(formData.value.path)) {
        const isDataEaseEmbed = (formData.value.path || '').startsWith('/dataease/embed')
        if (formData.value.parentId === 0 && formData.value.path.charAt(0) !== '/') {
          message.error('路径必须以 / 开头')
          return
        } else if (
          formData.value.parentId !== 0 &&
          formData.value.path.charAt(0) === '/' &&
          !isDataEaseEmbed
        ) {
          message.error('路径不能以 / 开头')
          return
        }
      }
    }
    const data = formData.value as unknown as MenuApi.MenuVO
    // DataEase 嵌入 path 统一使用 dvId（非 dvid）
    if (typeof data.path === 'string' && data.path.includes('/dataease/embed')) {
      data.path = data.path.replace(/([?&])dvid=/gi, '$1dvId=')
    }
    if (formType.value === 'create') {
      await MenuApi.createMenu(data)
      message.success(t('common.createSuccess'))
    } else {
      await MenuApi.updateMenu(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
    // 清空，从而触发刷新
    wsCache.delete(CACHE_KEY.ROLE_ROUTERS)
  }
}

/** 获取下拉框[上级菜单]的数据  */
const menuTree = ref<Tree[]>([]) // 树形结构
const getTree = async () => {
  menuTree.value = []
  const res = await MenuApi.getSimpleMenusList()
  let menu: Tree = { id: 0, name: '主类目', children: [] }
  menu.children = handleTree(res)
  menuTree.value.push(menu)
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    name: '',
    permission: '',
    type: SystemMenuTypeEnum.DIR,
    sort: Number(undefined),
    parentId: 0,
    path: '',
    icon: '',
    component: '',
    componentName: '',
    status: CommonStatusEnum.ENABLE,
    visible: true,
    keepAlive: true,
    alwaysShow: true
  }
  formRef.value?.resetFields()
}

/** 判断 path 是不是外部的 HTTP 等链接 */
const isExternal = (path: string) => {
  return /^(https?:|mailto:|tel:)/.test(path)
}
</script>
