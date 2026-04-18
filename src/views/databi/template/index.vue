<template>
  <div class="template-market">
    <!-- 顶部操作栏 -->
    <ContentWrap>
      <div class="market-header">
        <div class="header-left">
          <el-radio-group v-model="activeTab" @change="handleTabChange">
            <el-radio-button value="market">模板中心</el-radio-button>
            <el-radio-button value="my">我的模板</el-radio-button>
          </el-radio-group>
        </div>
        <div class="header-right">
          <el-input
            v-model="searchText"
            placeholder="搜索模板..."
            clearable
            class="!w-200px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <Icon icon="ep:search" />
            </template>
          </el-input>
          <el-select
            v-model="queryParams.category"
            placeholder="全部分类"
            clearable
            class="!w-120px"
            @change="handleSearch"
          >
            <el-option label="全部" :value="undefined" />
            <el-option label="仪表盘" value="dashboard" />
            <el-option label="大屏" value="screen" />
          </el-select>
        </div>
      </div>
    </ContentWrap>

    <!-- 内置模板展示（模板中心Tab） -->
    <ContentWrap v-if="activeTab === 'market'">
      <div class="section-title">
        <span>内置模板</span>
        <el-tag type="info" size="small">{{ builtinTemplates.length }} 个</el-tag>
      </div>
      <el-row :gutter="16">
        <el-col
          v-for="tpl in filteredBuiltinTemplates"
          :key="tpl.id"
          :xs="24"
          :sm="12"
          :md="8"
          :lg="6"
        >
          <div class="template-card builtin-card" @click="handleDetail(tpl)">
            <div class="card-cover">
              <div class="cover-placeholder" :style="{ background: tpl.coverBg }">
                <Icon :icon="tpl.icon" :size="48" color="rgba(255,255,255,0.6)" />
                <span class="cover-label">{{ tpl.name }}</span>
              </div>
              <el-badge value="内置" class="builtin-badge" />
            </div>
            <div class="card-info">
              <div class="card-name">{{ tpl.name }}</div>
              <div class="card-desc">{{ tpl.description }}</div>
              <div class="card-footer">
                <div class="card-tags">
                  <el-tag
                    v-for="tag in tpl.tagList"
                    :key="tag"
                    size="small"
                    type="info"
                  >
                    {{ tag }}
                  </el-tag>
                </div>
                <el-button size="small" type="primary" @click.stop="handleApply(tpl)">应用</el-button>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </ContentWrap>

    <!-- 模板列表（我的模板Tab） -->
    <ContentWrap v-if="activeTab === 'my'">
      <div class="section-title">
        <span>我的模板</span>
        <el-tag type="info" size="small">{{ total }} 个</el-tag>
        <el-button type="primary" class="ml-auto" @click="handleOpenExport">
          <Icon icon="ep:upload" class="mr-4px" />导出模板
        </el-button>
      </div>
      <div v-loading="loading">
        <el-empty v-if="!loading && list.length === 0" description="暂无模板" />
        <el-row :gutter="16" v-else>
          <el-col
            v-for="item in list"
            :key="item.id"
            :xs="24"
            :sm="12"
            :md="8"
            :lg="6"
          >
            <el-card
              shadow="hover"
              :body-style="{ padding: '0' }"
              class="template-card mb-16px"
            >
              <div class="card-cover cursor-pointer" @click="handleDetail(item)">
                <el-image
                  :src="item.thumbnailUrl"
                  fit="cover"
                  class="w-full"
                  :style="{ minHeight: '160px', maxHeight: '240px' }"
                >
                  <template #error>
                    <div
                      class="w-full flex items-center justify-center"
                      :style="{ minHeight: '160px', background: getCoverColor(item) }"
                    >
                      <Icon :icon="item.category === 'dashboard' ? 'ep:data-analysis' : 'ep:monitor'" :size="48" color="rgba(255,255,255,0.5)" />
                    </div>
                  </template>
                </el-image>
                <el-badge
                  v-if="item.isBuiltin"
                  value="内置"
                  class="builtin-badge"
                />
              </div>
              <div class="p-12px">
                <div class="flex items-center justify-between mb-4px">
                  <span class="text-14px font-bold truncate" :title="item.name">
                    {{ item.name }}
                  </span>
                  <el-tag size="small" :type="item.category === 'dashboard' ? '' : 'success'">
                    {{ item.category === 'dashboard' ? '仪表盘' : '大屏' }}
                  </el-tag>
                </div>
                <div class="text-12px text-gray-400 truncate mb-8px" :title="item.description">
                  {{ item.description || '暂无描述' }}
                </div>
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-4px flex-wrap">
                    <el-tag
                      v-for="tag in parseTags(item.tags)"
                      :key="tag"
                      size="small"
                      type="info"
                      class="mr-4px"
                    >
                      {{ tag }}
                    </el-tag>
                  </div>
                  <span class="text-12px text-gray-400">
                    <Icon icon="ep:view" class="mr-2px" />{{ item.useCount || 0 }}
                  </span>
                </div>
                <div class="flex justify-end mt-8px gap-8px">
                  <el-button size="small" @click="handleDetail(item)">预览</el-button>
                  <el-button size="small" type="primary" @click="handleApply(item)">应用</el-button>
                  <el-button
                    size="small"
                    type="danger"
                    @click="handleDelete(item)"
                    v-hasPermi="['databi:template:delete']"
                  >
                    删除
                  </el-button>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
        <Pagination
          :total="total"
          v-model:page="queryParams.pageNo"
          v-model:limit="queryParams.pageSize"
          @pagination="getList"
        />
      </div>
    </ContentWrap>

    <!-- 模板详情弹窗 -->
    <TemplateDetail
      ref="templateDetailRef"
      @apply="handleApply"
    />

    <!-- 模板导入向导 -->
    <TemplateImportWizard ref="importWizardRef" @success="getList" />

    <!-- 模板导出弹窗 -->
    <TemplateExportDialog ref="exportDialogRef" @success="getList" />
  </div>
</template>

<script lang="ts" setup>
import { TemplateApi, TemplateVO } from '@/api/databi/template'
import TemplateDetail from './TemplateDetail.vue'
import TemplateImportWizard from './TemplateImportWizard.vue'
import TemplateExportDialog from './TemplateExportDialog.vue'

defineOptions({ name: 'DatabiTemplate' })

const message = useMessage()

const loading = ref(true)
const list = ref<TemplateVO[]>([])
const total = ref(0)
const searchText = ref('')
const activeTab = ref('market')

const queryParams = reactive({
  pageNo: 1,
  pageSize: 12,
  name: undefined as string | undefined,
  category: undefined as string | undefined,
  tags: undefined as string | undefined
})

const templateDetailRef = ref()
const importWizardRef = ref()
const exportDialogRef = ref()

// 内置模板数据
const builtinTemplates = [
  {
    id: -1, name: '销售业绩总览', category: 'dashboard', isBuiltin: true,
    description: '展示销售额、订单量、客单价等核心指标，支持按日/周/月切换',
    tagList: ['销售', '业绩', 'KPI'], icon: 'ep:goods',
    coverBg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  {
    id: -2, name: '运营数据看板', category: 'dashboard', isBuiltin: true,
    description: '用户活跃度、留存率、转化漏斗、渠道分析全景展示',
    tagList: ['运营', '用户', '转化'], icon: 'ep:trend-charts',
    coverBg: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
  },
  {
    id: -3, name: '财务报表', category: 'dashboard', isBuiltin: true,
    description: '收入支出、利润趋势、费用占比、资金流向分析',
    tagList: ['财务', '报表'], icon: 'ep:money',
    coverBg: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
  },
  {
    id: -4, name: '项目进度看板', category: 'dashboard', isBuiltin: true,
    description: '项目里程碑、任务完成率、资源分配、风险预警',
    tagList: ['项目', '进度'], icon: 'ep:flag',
    coverBg: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
  },
  {
    id: -5, name: '实时监控大屏', category: 'screen', isBuiltin: true,
    description: '实时数据流、服务器状态、告警信息、地图分布',
    tagList: ['监控', '实时', '大屏'], icon: 'ep:monitor',
    coverBg: 'linear-gradient(135deg, #0c1445 0%, #1a237e 50%, #0d47a1 100%)'
  },
  {
    id: -6, name: '智慧城市大屏', category: 'screen', isBuiltin: true,
    description: '城市交通、环境监测、公共安全、经济指标综合展示',
    tagList: ['智慧城市', '大屏'], icon: 'ep:office-building',
    coverBg: 'linear-gradient(135deg, #000428 0%, #004e92 100%)'
  },
  {
    id: -7, name: '生产制造看板', category: 'screen', isBuiltin: true,
    description: '产线状态、良品率、设备OEE、产能趋势',
    tagList: ['制造', '生产', '大屏'], icon: 'ep:cpu',
    coverBg: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)'
  },
  {
    id: -8, name: '电商数据中心', category: 'screen', isBuiltin: true,
    description: 'GMV实时、品类排名、地域销售分布、促销效果分析',
    tagList: ['电商', '数据', '大屏'], icon: 'ep:shopping-cart',
    coverBg: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)'
  }
]

const filteredBuiltinTemplates = computed(() => {
  let items = builtinTemplates
  if (queryParams.category) {
    items = items.filter((t) => t.category === queryParams.category)
  }
  if (searchText.value) {
    const q = searchText.value.toLowerCase()
    items = items.filter((t) => t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q))
  }
  return items
})

const parseTags = (tags?: string): string[] => {
  if (!tags) return []
  try {
    const parsed = JSON.parse(tags)
    return Array.isArray(parsed) ? parsed : [tags]
  } catch {
    return tags.split(',').filter(Boolean)
  }
}

const getCoverColor = (item: TemplateVO) => {
  const colors = ['#667eea', '#f093fb', '#4facfe', '#43e97b', '#0c1445', '#000428']
  const idx = (item.id || 0) % colors.length
  return colors[Math.abs(idx)]
}

const getList = async () => {
  loading.value = true
  try {
    queryParams.name = searchText.value || undefined
    const data = await TemplateApi.getTemplatePage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  queryParams.pageNo = 1
  getList()
}

const handleTabChange = () => {
  queryParams.pageNo = 1
  if (activeTab.value === 'my') {
    // Filter to only user's templates
    getList()
  } else {
    getList()
  }
}

const handleOpenExport = () => {
  exportDialogRef.value?.open()
}

const handleDetail = (item: any) => {
  if (item.id && item.id > 0) {
    templateDetailRef.value?.open(item)
  } else {
    // Builtin template preview
    templateDetailRef.value?.open({
      ...item,
      tags: item.tagList?.join(','),
      thumbnailUrl: null,
      useCount: 0,
      createTime: null
    })
  }
}

const handleApply = (item: any) => {
  importWizardRef.value?.open(item.id > 0 ? item : {
    ...item,
    tags: item.tagList?.join(','),
    snapshotData: getBuiltinSnapshot(item)
  })
}

const getBuiltinSnapshot = (tpl: any) => {
  // Return a skeleton snapshot for built-in templates
  if (tpl.category === 'dashboard') {
    return {
      dashboard: { name: tpl.name, layoutConfig: { cols: 24, rowHeight: 30, gap: 8 } },
      widgets: [
        { widgetType: 'chart', title: '指标卡', gridX: 0, gridY: 0, gridW: 6, gridH: 3 },
        { widgetType: 'chart', title: '趋势图', gridX: 6, gridY: 0, gridW: 12, gridH: 6 },
        { widgetType: 'chart', title: '占比图', gridX: 18, gridY: 0, gridW: 6, gridH: 6 },
        { widgetType: 'chart', title: '排名表', gridX: 0, gridY: 6, gridW: 12, gridH: 6 },
        { widgetType: 'filter', title: '时间筛选', gridX: 0, gridY: 3, gridW: 6, gridH: 2 }
      ],
      charts: [],
      datasets: [],
      fields: []
    }
  }
  return {
    screen: {
      name: tpl.name,
      canvasWidth: 1920, canvasHeight: 1080,
      backgroundConfig: { type: 'color', color: '#0d1b2a' }
    },
    components: [
      { componentType: 'text', title: '标题', posX: 660, posY: 20, width: 600, height: 60 },
      { componentType: 'chart', title: '主图表', posX: 50, posY: 100, width: 900, height: 500 },
      { componentType: 'chart', title: '辅助图表', posX: 980, posY: 100, width: 890, height: 500 },
      { componentType: 'decoration', title: '装饰', posX: 30, posY: 80, width: 1860, height: 980, config: { decorationType: 'border-1' } }
    ],
    charts: [],
    datasets: [],
    fields: []
  }
}

const handleDelete = async (item: TemplateVO) => {
  try {
    await message.delConfirm()
    await TemplateApi.deleteTemplate(item.id!)
    message.success('删除成功')
    await getList()
  } catch {}
}

onMounted(() => {
  getList()
})
</script>

<style lang="scss" scoped>
.market-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-right {
  display: flex;
  gap: 8px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
}

.template-card {
  transition: transform 0.2s, box-shadow 0.2s;
  overflow: hidden;
  border-radius: 8px;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  }

  .card-cover {
    position: relative;

    .builtin-badge {
      position: absolute;
      top: 8px;
      left: 8px;
    }
  }
}

.builtin-card {
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  margin-bottom: 16px;
  transition: transform 0.2s, box-shadow 0.2s;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  }
}

.cover-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 160px;
  max-height: 200px;
}

.cover-label {
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  font-weight: 600;
}

.card-info {
  padding: 12px;
}

.card-name {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 4px;
}

.card-desc {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-tags {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}
</style>
