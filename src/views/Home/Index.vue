<template>
  <div class="home-index">
    <el-skeleton :loading="loading" animated>
      <div class="hero-panel">
        <div class="flex min-w-0 items-center">
          <el-avatar :src="avatar" :size="64" />
          <div class="ml-20px min-w-0 flex-1">
            <div class="hero-greeting">
              {{ t('workplace.welcome') }}，{{ username }}
            </div>
            <div class="hero-sub">{{ t('workplace.happyDay') }}</div>
            <div class="mt-10px text-14px text-[var(--el-text-color-secondary)] weather-row">
              <template v-if="weather">
                <Icon icon="ep:sunny" class="mr-4px" />
                {{ weatherText }} {{ weather.temperature }}℃
                <span v-if="weather.humidity != null" class="ml-8px">
                  {{ t('workplace.weatherHumidity') }} {{ weather.humidity }}%
                </span>
              </template>
              <template v-else>
                {{ t('workplace.weatherNoLocation') }}
              </template>
            </div>
          </div>
        </div>
      </div>

      <el-row :gutter="16" class="kpi-row">
        <el-col :xl="6" :lg="6" :md="12" :sm="12" :xs="24">
          <div class="kpi-card kpi-todo" @click="router.push('/bpm/task/todo')">
            <div class="kpi-icon-wrap kpi-c1">
              <Icon icon="ep:document-checked" :size="22" />
            </div>
            <div class="kpi-body">
              <div class="kpi-label">{{ t('workplace.toDo') }}</div>
              <CountTo class="kpi-num" :start-val="0" :end-val="todoTotal" :duration="1000" />
            </div>
            <Icon icon="ep:arrow-right" class="kpi-arrow" />
          </div>
        </el-col>
        <el-col :xl="6" :lg="6" :md="12" :sm="12" :xs="24">
          <div class="kpi-card kpi-meet" @click="router.push('/hr/meeting/booking')">
            <div class="kpi-icon-wrap kpi-c2">
              <Icon icon="ep:calendar" :size="22" />
            </div>
            <div class="kpi-body">
              <div class="kpi-label">{{ t('workplace.todayMeeting') }}</div>
              <CountTo class="kpi-num" :start-val="0" :end-val="todayMeetingCount" :duration="1000" />
            </div>
            <Icon icon="ep:arrow-right" class="kpi-arrow" />
          </div>
        </el-col>
        <el-col :xl="6" :lg="6" :md="12" :sm="12" :xs="24">
          <div class="kpi-card kpi-notice" @click="handleNoticeMore">
            <div class="kpi-icon-wrap kpi-c3">
              <Icon icon="ep:bell" :size="22" />
            </div>
            <div class="kpi-body">
              <div class="kpi-label">{{ t('workplace.notice') }}</div>
              <CountTo class="kpi-num" :start-val="0" :end-val="noticeTotal" :duration="1000" />
            </div>
            <Icon icon="ep:arrow-right" class="kpi-arrow" />
          </div>
        </el-col>
        <el-col :xl="6" :lg="6" :md="12" :sm="12" :xs="24">
          <div class="kpi-card kpi-news" @click="handleNewsMore">
            <div class="kpi-icon-wrap kpi-c4">
              <Icon icon="ep:chat-dot-round" :size="22" />
            </div>
            <div class="kpi-body">
              <div class="kpi-label">{{ t('workplace.news') }}</div>
              <CountTo class="kpi-num" :start-val="0" :end-val="newsTotal" :duration="1000" />
            </div>
            <Icon icon="ep:arrow-right" class="kpi-arrow" />
          </div>
        </el-col>
      </el-row>
    </el-skeleton>

    <el-row :gutter="16" class="mt-16px">
      <el-col :span="24" class="mb-16px">
        <el-card shadow="never" class="shortcut-card">
          <template #header>
            <span class="text-15px font-500">{{ t('workplace.shortcutOperation') }}</span>
          </template>
          <el-skeleton :loading="loading" animated>
            <div class="shortcut-scroll">
              <div
                v-for="item in shortcut"
                :key="item.url"
                class="shortcut-tile"
                @click="handleShortcutClick(item.url)"
              >
                <div class="shortcut-tile-icon" :style="{ background: item.bg, color: item.color }">
                  <Icon :icon="item.icon" :size="24" />
                </div>
                <span class="shortcut-tile-name">{{ item.name }}</span>
              </div>
            </div>
          </el-skeleton>
        </el-card>
      </el-col>
      <template v-if="!loading">
        <el-col :span="24" class="section-head-col">
          <div class="section-head">
            <span class="section-accent"></span>
            <span class="section-title">{{ t('workplace.dataInsight') }}</span>
          </div>
        </el-col>
        <el-col :xl="16" :lg="16" :md="24" :sm="24" :xs="24" class="mb-16px">
          <el-card class="chart-card" shadow="never" :body-style="{ padding: '8px 8px 0' }">
            <template #header>
              <span class="card-head-title">{{ t('workplace.chartActivityTrend') }}</span>
            </template>
            <Echart :height="300" :options="trendChartOption" />
          </el-card>
        </el-col>
        <el-col :xl="8" :lg="8" :md="24" :sm="24" :xs="24" class="mb-16px">
          <el-card class="chart-card" shadow="never" :body-style="{ padding: '8px 8px 0' }">
            <template #header>
              <span class="card-head-title">{{ t('workplace.chartTaskMix') }}</span>
            </template>
            <Echart :height="300" :options="pieChartOption" />
          </el-card>
        </el-col>
        <el-col :span="24" class="mb-16px">
          <el-card class="chart-card" shadow="never" :body-style="{ padding: '8px 8px 0' }">
            <template #header>
              <span class="card-head-title">{{ t('workplace.chartWeeklyLoad') }}</span>
            </template>
            <Echart :height="260" :options="barChartOption" />
          </el-card>
        </el-col>
      </template>
    </el-row>

    <el-row class="mt-16px" :gutter="16">
      <el-col :xl="12" :lg="12" :md="24" :sm="24" :xs="24" class="mb-16px">
        <el-card shadow="never" class="feed-card" :body-style="{ padding: '0 20px 12px 20px' }">
          <template #header>
            <div class="flex justify-between items-center">
              <span class="text-15px font-500">{{ t('workplace.notice') }}</span>
              <el-link type="primary" :underline="false" @click="handleNoticeMore">
                {{ t('action.more') }}
              </el-link>
            </div>
          </template>
          <el-skeleton :loading="loading" animated>
            <div v-if="noticeList.length === 0" class="text-14px text-gray-400 py-24px text-center">
              {{ t('exception.noDataTitle') }}
            </div>
            <div v-else class="feed-list">
              <div
                v-for="item in noticeList"
                :key="item.id"
                class="feed-item"
                @click="handleNoticeClick(item.id)"
              >
                <span class="feed-dot"></span>
                <div class="feed-text">
                  <div class="feed-title">{{ item.title }}</div>
                  <div class="feed-meta">{{ formatTime(item.createTime, 'yyyy-MM-dd') }}</div>
                </div>
              </div>
            </div>
          </el-skeleton>
        </el-card>
      </el-col>
      <el-col :xl="12" :lg="12" :md="24" :sm="24" :xs="24" class="mb-16px">
        <el-card shadow="never" class="feed-card" :body-style="{ padding: '0 20px 12px 20px' }">
          <template #header>
            <div class="flex justify-between items-center">
              <span class="text-15px font-500">{{ t('workplace.news') }}</span>
              <el-link type="primary" :underline="false" @click="handleNewsMore">
                {{ t('action.more') }}
              </el-link>
            </div>
          </template>
          <el-skeleton :loading="loading" animated>
            <div v-if="newsList.length === 0" class="text-14px text-gray-400 py-24px text-center">
              {{ t('exception.noDataTitle') }}
            </div>
            <div v-else class="feed-list">
              <div
                v-for="item in newsList"
                :key="item.id"
                class="feed-item"
                @click="handleNewsClick(item.id)"
              >
                <span class="feed-dot feed-dot--news"></span>
                <div class="feed-text">
                  <div class="feed-title">{{ item.title }}</div>
                  <div class="feed-meta">
                    {{ item.createTime ? formatTime(item.createTime, 'yyyy-MM-dd') : '--' }}
                  </div>
                </div>
              </div>
            </div>
          </el-skeleton>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script lang="ts" setup>
import type { EChartsOption } from 'echarts'
import { formatTime } from '@/utils'
import { useUserStore } from '@/store/modules/user'
import { useRouter } from 'vue-router'
import { usePermissionStore } from '@/store/modules/permission'
import { useTranslateMenuTitle } from '@/hooks/web/useI18n'
import { pathResolve } from '@/utils/routerHelper'
import { getAnnouncementPage } from '@/api/hr/announcement'
import type { AnnouncementVO } from '@/api/hr/announcement'
import { getNewsPage } from '@/api/hr/news'
import type { NewsVO } from '@/api/hr/news'
import {
  getTaskTodoPage,
  getWorkbenchTodoFinishedTrend,
  getWorkbenchTodoMix,
  type BpmWorkbenchChartPointVO,
  type BpmWorkbenchTodoMixItemVO
} from '@/api/bpm/task'
import { MeetingBookingApi } from '@/api/hr/meetingBooking'
import { getCurrentWeather, DEFAULT_LAT, DEFAULT_LON } from '@/api/weather'
import type { CurrentWeatherVO } from '@/api/weather'
import { Echart } from '@/components/Echart'
import { useAppStore } from '@/store/modules/app'
import { matchProcessNameCategoryKey } from '@/utils/bpm/processDefinitionVisual'
import { resolveUserAvatarUrl } from '@/utils/avatar'

defineOptions({ name: 'Index' })

const { t, te, tm, locale } = useI18n()
const router = useRouter()
const userStore = useUserStore()
const permissionStore = usePermissionStore()
const appStore = useAppStore()
const translateMenuTitle = useTranslateMenuTitle()

const loading = ref(true)
const avatarSeed = computed(() =>
  String(userStore.getUser?.id || userStore.getUser?.nickname || '0')
)
const avatar = computed(() =>
  resolveUserAvatarUrl(userStore.getUser?.avatar, avatarSeed.value)
)
const username = computed(() => userStore.getUser?.nickname || '')
const isDark = computed(() => appStore.getIsDark)

const weather = ref<CurrentWeatherVO | null>(null)
const weatherText = computed(() => getWeatherText(weather.value?.weatherCode))

function getWeatherText(code?: number): string {
  if (code == null) return ''
  const key = `workplace.weather${code}` as const
  const text = t(key)
  return text !== key ? text : t('workplace.weatherDefault')
}

const todoTotal = ref(0)
const todayMeetingCount = ref(0)
const noticeList = ref<AnnouncementVO[]>([])
const newsList = ref<NewsVO[]>([])
const noticeTotal = ref(0)
const newsTotal = ref(0)

const todoFinishedTrend = ref<BpmWorkbenchChartPointVO[]>([])
const todoMix = ref<BpmWorkbenchTodoMixItemVO[]>([])
const weekMeetingCounts = ref<number[]>([0, 0, 0, 0, 0, 0, 0])

const SHORTCUT_COLORS = ['#0ea5e9', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#6366f1', '#ec4899', '#14b8a6']
const SHORTCUT_BGS = [
  'rgba(14, 165, 233, 0.12)',
  'rgba(139, 92, 246, 0.12)',
  'rgba(16, 185, 129, 0.12)',
  'rgba(245, 158, 11, 0.12)',
  'rgba(239, 68, 68, 0.1)',
  'rgba(99, 102, 241, 0.12)',
  'rgba(236, 72, 153, 0.12)',
  'rgba(20, 184, 166, 0.12)'
]
const HIDDEN_PATHS = ['/', '/user', '/redirect', '/dict', '/login', '/sso', '/codegen', '/job', '/social-login', '/agreement', '/dataease-entry', '/dataease-callback', '/cloud/share', '/403', '/404', '/500']

const shortcut = computed(() => {
  const routers = permissionStore.getRouters || []
  const list: { name: string; icon: string; url: string; color: string; bg: string }[] = []
  for (let i = 0; i < routers.length && list.length < 12; i++) {
    const r = routers[i]
    if (r.meta?.hidden) continue
    const path = (r.path || '').replace(/\/$/, '') || '/'
    if (HIDDEN_PATHS.some((p) => path === p || path.startsWith(p + '/'))) continue
    const title = r.meta?.title as string | undefined
    if (!title) continue
    let url = (r.redirect as string) || path
    if (r.children?.length && !r.redirect) {
      const firstLeaf = (node: any, base: string): string => {
        if (!node.children?.length) return pathResolve(base, node.path || '')
        return firstLeaf(node.children[0], pathResolve(base, node.path || ''))
      }
      url = firstLeaf(r.children[0], path)
    }
    if (url.startsWith('http')) continue
    if (!url.startsWith('/')) url = '/' + url
    const idx = list.length % SHORTCUT_COLORS.length
    list.push({
      name: translateMenuTitle(title),
      icon: (r.meta?.icon as string) || 'ep:link',
      url,
      color: SHORTCUT_COLORS[idx],
      bg: SHORTCUT_BGS[idx]
    })
  }
  return list
})

const chartAxis = computed(() => (isDark.value ? '#94a3b8' : '#64748b'))
const chartSplit = computed(() => (isDark.value ? '#334155' : '#e2e8f0'))

function formatTrendAxisLabel(dateStr: string): string {
  const parts = dateStr.split('-')
  if (parts.length >= 3) return `${Number(parts[1])}/${Number(parts[2])}`
  return dateStr
}

const trendChartOption = computed<EChartsOption>(() => {
  const points = todoFinishedTrend.value
  const labels = points.length
    ? points.map((p) => formatTrendAxisLabel(p.date))
    : Array.from({ length: 7 }, (_, i) => {
        const d = new Date()
        d.setDate(d.getDate() - (6 - i))
        return `${d.getMonth() + 1}/${d.getDate()}`
      })
  const data = points.length ? points.map((p) => p.count) : [0, 0, 0, 0, 0, 0, 0]
  const seriesName = t('workplace.chartDoneSeries')
  return {
    grid: { left: 48, right: 24, top: 28, bottom: 28 },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: labels,
      axisLine: { lineStyle: { color: chartSplit.value } },
      axisLabel: { color: chartAxis.value }
    },
    yAxis: {
      type: 'value',
      minInterval: 1,
      splitLine: { lineStyle: { color: chartSplit.value, type: 'dashed' } },
      axisLabel: { color: chartAxis.value }
    },
    series: [
      {
        name: seriesName,
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        data,
        lineStyle: { width: 3, color: '#3b82f6' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(59, 130, 246, 0.35)' },
              { offset: 1, color: 'rgba(59, 130, 246, 0.02)' }
            ]
          }
        },
        itemStyle: { color: '#2563eb' }
      }
    ]
  }
})

/**
 * 待办流程分布图例：
 * 1) processDefinitionKey → workplace.todoMixProcess.*
 * 2) 非简体中文：接口 name 与 todoMixByZh 完全一致时优先
 * 3) 非简体中文：按流程名关键词 → workplace.todoMixCategory.*
 * 4) 否则原文（中文界面保持后端名称）
 */
function translateTodoMixItemName(item: BpmWorkbenchTodoMixItemVO): string {
  const defKey = item.processDefinitionKey?.trim()
  if (defKey) {
    const i18nKey = `workplace.todoMixProcess.${defKey}`
    if (te(i18nKey)) return t(i18nKey)
  }
  if (unref(locale) === 'zh-CN') {
    return item.name
  }
  const map = tm('workplace.todoMixByZh') as Record<string, string> | undefined
  if (map && typeof item.name === 'string' && Object.prototype.hasOwnProperty.call(map, item.name)) {
    return map[item.name]
  }
  const cat = matchProcessNameCategoryKey(item.name)
  if (cat) {
    const k = `workplace.todoMixCategory.${cat}`
    if (te(k)) return t(k)
  }
  return item.name
}

const pieChartOption = computed<EChartsOption>(() => {
  const mix = todoMix.value.filter((d) => d.count > 0)
  const data =
    mix.length > 0
      ? mix.map((d) => ({ name: translateTodoMixItemName(d), value: d.count }))
      : [{ name: t('exception.noDataTitle'), value: 1, itemStyle: { color: '#cbd5e1' } }]
  return {
    tooltip: { trigger: 'item' },
    legend: {
      bottom: 4,
      textStyle: { color: chartAxis.value }
    },
    series: [
      {
        type: 'pie',
        radius: ['42%', '68%'],
        center: ['50%', '46%'],
        avoidLabelOverlap: true,
        itemStyle: { borderRadius: 6, borderColor: isDark.value ? '#1e293b' : '#fff', borderWidth: 2 },
        label: { color: chartAxis.value },
        data: data as any
      }
    ],
    color: ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#14b8a6', '#6366f1']
  }
})

const barChartOption = computed<EChartsOption>(() => {
  const days = [
    t('analysis.monday'),
    t('analysis.tuesday'),
    t('analysis.wednesday'),
    t('analysis.thursday'),
    t('analysis.friday'),
    t('analysis.saturday'),
    t('analysis.sunday')
  ]
  const counts = weekMeetingCounts.value
  const data = days.map((_, i) => (counts[i] != null ? counts[i] : 0))
  return {
    grid: { left: 48, right: 24, top: 24, bottom: 24 },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: days,
      axisLine: { lineStyle: { color: chartSplit.value } },
      axisLabel: { color: chartAxis.value }
    },
    yAxis: {
      type: 'value',
      minInterval: 1,
      splitLine: { lineStyle: { color: chartSplit.value, type: 'dashed' } },
      axisLabel: { color: chartAxis.value }
    },
    series: [
      {
        type: 'bar',
        data,
        barWidth: '48%',
        itemStyle: {
          borderRadius: [6, 6, 0, 0],
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: '#6366f1' },
              { offset: 1, color: 'rgba(99, 102, 241, 0.35)' }
            ]
          }
        }
      }
    ]
  }
})

function loadWeather() {
  const useDefault = (lat: number, lon: number) => {
    getCurrentWeather(lat, lon).then((res) => {
      if (res) weather.value = res
    })
  }
  if (!navigator.geolocation) {
    useDefault(DEFAULT_LAT, DEFAULT_LON)
    return
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => useDefault(pos.coords.latitude, pos.coords.longitude),
    () => useDefault(DEFAULT_LAT, DEFAULT_LON),
    { timeout: 5000 }
  )
}

async function loadTodoTotal() {
  try {
    const res: any = await getTaskTodoPage({ pageNo: 1, pageSize: 1 })
    todoTotal.value = res?.total ?? 0
  } catch {
    todoTotal.value = 0
  }
}

function isToday(ts: number | string | Date): boolean {
  const d = new Date(ts)
  const today = new Date()
  return (
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate()
  )
}

async function loadTodayMeetingCount() {
  try {
    const res: any = await MeetingBookingApi.getMyPage({ pageNo: 1, pageSize: 100 })
    const list = res?.list ?? []
    todayMeetingCount.value = list.filter((item: any) => isToday(item.startTime)).length
  } catch {
    todayMeetingCount.value = 0
  }
}

async function loadNotice() {
  try {
    const res: any = await getAnnouncementPage({ pageNo: 1, pageSize: 5 })
    noticeList.value = res?.list ?? []
    noticeTotal.value = res?.total ?? noticeList.value.length
  } catch {
    noticeList.value = []
    noticeTotal.value = 0
  }
}

async function loadNews() {
  try {
    const res: any = await getNewsPage({ pageNo: 1, pageSize: 5 })
    newsList.value = res?.list ?? []
    newsTotal.value = res?.total ?? newsList.value.length
  } catch {
    newsList.value = []
    newsTotal.value = 0
  }
}

async function loadWorkbenchCharts() {
  try {
    const trend = await getWorkbenchTodoFinishedTrend(7)
    todoFinishedTrend.value = Array.isArray(trend) ? trend : []
  } catch {
    todoFinishedTrend.value = []
  }
  try {
    const mix = await getWorkbenchTodoMix()
    todoMix.value = Array.isArray(mix) ? mix : []
  } catch {
    todoMix.value = []
  }
  try {
    const w = await MeetingBookingApi.getMyWeekMeetingCounts()
    const c = w?.counts
    weekMeetingCounts.value =
      Array.isArray(c) && c.length === 7 ? c.map((n) => (Number.isFinite(Number(n)) ? Number(n) : 0)) : [0, 0, 0, 0, 0, 0, 0]
  } catch {
    weekMeetingCounts.value = [0, 0, 0, 0, 0, 0, 0]
  }
}

function handleShortcutClick(url: string) {
  router.push(url)
}

function handleNoticeMore() {
  router.push('/hr/announcement/list')
}

function handleNoticeClick(id: number | undefined) {
  if (id != null) {
    router.push({
      path: '/hr/announcement/detail',
      query: { id: String(id), from: 'home' }
    })
  }
}

function handleNewsMore() {
  router.push('/hr/news/list')
}

function handleNewsClick(id: number | undefined) {
  if (id != null) {
    router.push({
      path: '/hr/news/detail',
      query: { id: String(id), from: 'home' }
    })
  }
}

onMounted(() => {
  loadWeather()
  Promise.all([
    loadTodoTotal(),
    loadTodayMeetingCount(),
    loadNotice(),
    loadNews(),
    loadWorkbenchCharts()
  ]).finally(() => (loading.value = false))
})
</script>

<style lang="scss" scoped>
.home-index {
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;

  .hero-panel {
    border-radius: 14px;
    padding: 22px 24px;
    background: var(--el-bg-color);
    border: 1px solid var(--el-border-color-lighter);
    min-width: 0;
    max-width: 100%;
    box-sizing: border-box;
  }

  .hero-greeting {
    font-size: 22px;
    font-weight: 600;
    color: var(--el-text-color-primary);
    letter-spacing: 0.02em;
    overflow-wrap: anywhere;
    word-break: break-word;
  }

  .hero-sub {
    margin-top: 6px;
    font-size: 14px;
    color: var(--el-text-color-secondary);
  }

  .weather-row {
    display: flex;
    align-items: center;
  }

  .kpi-row {
    margin-top: 16px;

    :deep(.el-col) {
      margin-bottom: 16px;
    }

    @media (min-width: 1200px) {
      :deep(.el-col) {
        margin-bottom: 0;
      }
    }
  }

  .kpi-card {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 20px 22px;
    border-radius: 14px;
    border: 1px solid var(--el-border-color-lighter);
    background: var(--el-bg-color);
    cursor: pointer;
    transition:
      box-shadow 0.25s ease,
      transform 0.2s ease,
      border-color 0.2s;

    &:hover {
      box-shadow: 0 12px 40px rgba(15, 23, 42, 0.08);
      transform: translateY(-2px);
      border-color: var(--el-color-primary-light-5);
    }
  }

  .kpi-icon-wrap {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .kpi-c1 {
    background: rgba(59, 130, 246, 0.12);
    color: #2563eb;
  }
  .kpi-c2 {
    background: rgba(139, 92, 246, 0.12);
    color: #7c3aed;
  }
  .kpi-c3 {
    background: rgba(16, 185, 129, 0.12);
    color: #059669;
  }
  .kpi-c4 {
    background: rgba(245, 158, 11, 0.14);
    color: #d97706;
  }

  .kpi-body {
    flex: 1;
    min-width: 0;
  }

  .kpi-label {
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }

  .kpi-num {
    font-size: 26px;
    font-weight: 700;
    color: var(--el-text-color-primary);
    line-height: 1.2;
    margin-top: 4px;
  }

  .kpi-arrow {
    color: var(--el-text-color-placeholder);
    font-size: 18px;
    flex-shrink: 0;
  }

  .section-head-col {
    margin-bottom: 4px;
  }

  .section-head {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 24px;
    padding: 0 0 4px;
  }

  .section-accent {
    width: 4px;
    height: 16px;
    border-radius: 2px;
    background: var(--el-color-primary);
    flex-shrink: 0;
  }

  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: var(--el-text-color-primary);
    letter-spacing: 0.02em;
  }

  .card-head-title {
    font-size: 15px;
    font-weight: 500;
  }

  .chart-card {
    border-radius: 14px;
    border: 1px solid var(--el-border-color-lighter);
  }

  .shortcut-card {
    border-radius: 14px;
  }

  .shortcut-scroll {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
    padding: 4px 0 8px;
  }

  .shortcut-tile {
    flex: 0 0 auto;
    width: 96px;
    text-align: center;
    cursor: pointer;
  }

  .shortcut-tile-icon {
    width: 56px;
    height: 56px;
    margin: 0 auto 8px;
    border-radius: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.2s ease;
  }

  .shortcut-tile:hover .shortcut-tile-icon {
    transform: scale(1.06);
  }

  .shortcut-tile-name {
    font-size: 12px;
    color: var(--el-text-color-regular);
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .feed-card {
    border-radius: 14px;
  }

  .feed-list {
    padding-top: 4px;
  }

  .feed-item {
    display: flex;
    gap: 14px;
    padding: 14px 4px;
    border-bottom: 1px solid var(--el-border-color-lighter);
    cursor: pointer;
    border-radius: 8px;
    transition: background 0.2s;

    &:last-child {
      border-bottom: none;
    }

    &:hover {
      background: var(--el-fill-color-light);

      .feed-title {
        color: var(--el-color-primary);
      }
    }
  }

  .feed-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    margin-top: 7px;
    flex-shrink: 0;
    background: var(--el-color-primary);
    opacity: 0.85;
  }

  .feed-dot--news {
    background: #8b5cf6;
  }

  .feed-title {
    font-size: 14px;
    font-weight: 500;
    color: var(--el-text-color-primary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    transition: color 0.2s;
  }

  .feed-meta {
    font-size: 12px;
    color: var(--el-text-color-secondary);
    margin-top: 4px;
  }
}
</style>
