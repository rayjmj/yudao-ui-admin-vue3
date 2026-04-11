<template>
  <!-- 第一步：选择流程定义 -->
  <template v-if="!selectProcessDefinition">
    <ContentWrap :body-style="{ padding: '0' }" v-loading="loading">
      <div
        class="bpm-create-shell"
        :class="{ 'bpm-create-shell--split': filteredProcessDefinitionList?.length }"
      >
        <aside v-if="filteredProcessDefinitionList?.length" class="bpm-create-aside">
          <div class="bpm-create-aside__head">
            <span class="bpm-create-aside__title">{{ t('bpm.processInstance.create.navTitle') }}</span>
            <span class="bpm-create-aside__sub">{{ t('bpm.processInstance.create.navSubtitle') }}</span>
          </div>
          <nav class="bpm-create-nav" aria-label="process categories">
            <button
              v-for="category in availableCategories"
              :key="category.code"
              type="button"
              class="bpm-create-nav__item"
              :class="{ 'is-active': categoryActive.code === category.code }"
              @click="handleCategoryClick(category)"
            >
              {{ category.name }}
            </button>
          </nav>
        </aside>

        <div class="bpm-create-main">
          <template v-if="filteredProcessDefinitionList?.length">
            <div class="bpm-create-toolbar">
              <el-input
                v-model="searchName"
                class="bpm-create-search"
                :placeholder="t('bpm.processInstance.create.searchPlaceholder')"
                clearable
                @input="handleQuery"
                @clear="handleQuery"
              >
                <template #prefix>
                  <Icon icon="ep:search" class="bpm-create-search__icon" />
                </template>
              </el-input>
            </div>

            <el-scrollbar ref="scrollWrapperRef" :height="scrollAreaHeight" @scroll="handleScroll">
              <div class="bpm-create-scroll-inner">
                <section
                  v-for="(definitions, categoryCode) in processDefinitionGroup"
                  :key="categoryCode"
                  class="bpm-create-section"
                  :ref="`category-${categoryCode}`"
                >
                  <h3 class="bpm-create-section__title">
                    {{ getCategoryName(categoryCode as any) }}
                  </h3>
                  <div class="bpm-create-grid">
                    <el-tooltip
                      v-for="definition in definitions"
                      :key="definition.id"
                      :content="definition.description"
                      :disabled="!definition.description || definition.description.trim().length === 0"
                      placement="top"
                    >
                      <div
                        class="bpm-create-card"
                        role="button"
                        tabindex="0"
                        @click="handleSelect(definition)"
                        @keydown.enter.prevent="handleSelect(definition)"
                      >
                        <div
                          class="bpm-create-card__icon-wrap"
                          :class="
                            definition.icon
                              ? 'bpm-create-card__icon-wrap--image'
                              : `bpm-create-card__icon-wrap--${bpmGlyphFor(definition)!.tone}`
                          "
                        >
                          <el-image
                            v-if="definition.icon"
                            :src="definition.icon"
                            class="bpm-create-card__img"
                            fit="cover"
                          />
                          <template v-else>
                            <span class="bpm-create-card__icon-shine" aria-hidden="true"></span>
                            <Icon
                              :icon="bpmGlyphFor(definition)!.icon"
                              class="bpm-create-card__icon-svg"
                              :size="22"
                            />
                          </template>
                        </div>
                        <div class="bpm-create-card__body">
                          <span class="bpm-create-card__name">{{ definition.name }}</span>
                          <span
                            v-if="definition.description && definition.description.trim()"
                            class="bpm-create-card__desc"
                          >
                            {{ definition.description }}
                          </span>
                        </div>
                        <Icon icon="ep:arrow-right" class="bpm-create-card__chevron" />
                      </div>
                    </el-tooltip>
                  </div>
                </section>
              </div>
            </el-scrollbar>
          </template>

          <el-empty
            v-else
            class="bpm-create-empty"
            :image-size="160"
            :description="t('bpm.processInstance.create.emptySearch')"
          />
        </div>
      </div>
    </ContentWrap>
  </template>

  <!-- 第二步：填写表单 -->
  <ProcessDefinitionDetail
    v-else
    ref="processDefinitionDetailRef"
    :selectProcessDefinition="selectProcessDefinition"
    @cancel="selectProcessDefinition = undefined"
  />
</template>

<script lang="ts" setup>
import * as DefinitionApi from '@/api/bpm/definition'
import * as ProcessInstanceApi from '@/api/bpm/processInstance'
import { CategoryApi, CategoryVO } from '@/api/bpm/category'
import ProcessDefinitionDetail from './ProcessDefinitionDetail.vue'
import { groupBy } from 'lodash-es'
import type { BpmProcessDefinitionVisual } from '@/utils/bpm/processDefinitionVisual'
import { getProcessDefinitionVisual } from '@/utils/bpm/processDefinitionVisual'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const bpmGlyphCache = new WeakMap<object, BpmProcessDefinitionVisual>()

/** 无后端 icon 时：按名称缓存一套图标 + 色板，避免同一卡片重复解析 */
function bpmGlyphFor(definition: { name: string; icon?: string }) {
  if (definition.icon) return null
  const hit = bpmGlyphCache.get(definition)
  if (hit) return hit
  const v = getProcessDefinitionVisual(definition.name)
  bpmGlyphCache.set(definition, v)
  return v
}

defineOptions({ name: 'BpmProcessInstanceCreate' })

const { proxy } = getCurrentInstance() as any
const route = useRoute()
const message = useMessage()

const searchName = ref('')
const processInstanceId: any = route.query.processInstanceId
const loading = ref(true)
const categoryList: any = ref([])
const categoryActive: any = ref({})
const processDefinitionList = ref([])

const scrollAreaHeight = ref('560px')

const updateScrollHeight = () => {
  if (typeof window === 'undefined') return
  const h = Math.max(420, Math.min(820, window.innerHeight - 200))
  scrollAreaHeight.value = `${h}px`
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    await getCategoryList()
    await getProcessDefinitionList()

    if (processInstanceId?.length > 0) {
      const processInstance = await ProcessInstanceApi.getProcessInstance(processInstanceId)
      if (!processInstance) {
        message.error(t('bpm.processInstance.create.recreateFailedNoInstance'))
        return
      }
      const processDefinition = processDefinitionList.value.find(
        (item: any) => item.key == processInstance.processDefinition?.key
      )
      if (!processDefinition) {
        message.error(t('bpm.processInstance.create.recreateFailedNoDefinition'))
        return
      }
      await handleSelect(processDefinition, processInstance.formVariables)
    }
  } finally {
    loading.value = false
  }
}

/** 获取所有流程分类数据 */
const getCategoryList = async () => {
  try {
    categoryList.value = await CategoryApi.getCategorySimpleList()
  } finally {
    /* noop */
  }
}

/** 获取所有流程定义数据 */
const getProcessDefinitionList = async () => {
  try {
    processDefinitionList.value = await DefinitionApi.getProcessDefinitionList({
      suspensionState: 1
    })
    filteredProcessDefinitionList.value = processDefinitionList.value

    if (availableCategories.value.length > 0 && !categoryActive.value?.code) {
      categoryActive.value = availableCategories.value[0]
    }
  } finally {
    /* noop */
  }
}

const filteredProcessDefinitionList = ref([])
const handleQuery = () => {
  if (searchName.value.trim()) {
    filteredProcessDefinitionList.value = processDefinitionList.value.filter((definition: any) =>
      definition.name.toLowerCase().includes(searchName.value.toLowerCase())
    )
  } else {
    filteredProcessDefinitionList.value = processDefinitionList.value
  }
}

const processDefinitionGroup: any = computed(() => {
  if (!processDefinitionList.value?.length) {
    return {}
  }

  const grouped = groupBy(filteredProcessDefinitionList.value, 'category')
  const orderedGroup = {}
  categoryList.value.forEach((category: any) => {
    if (grouped[category.code]) {
      orderedGroup[category.code] = grouped[category.code]
    }
  })
  return orderedGroup
})

const handleCategoryClick = (category: any) => {
  categoryActive.value = category
  const categoryRef = proxy.$refs[`category-${category.code}`]
  if (categoryRef?.length) {
    const categoryOffsetTop = categoryRef[0].offsetTop
    scrollWrapperRef.value?.scrollTo({ top: categoryOffsetTop, behavior: 'smooth' })
  }
}

const getCategoryName = (categoryCode: string) => {
  return categoryList.value?.find((ctg: any) => ctg.code === categoryCode)?.name
}

const selectProcessDefinition = ref()
const processDefinitionDetailRef = ref()
const scrollWrapperRef = ref<{
  scrollTo: (options: ScrollToOptions) => void
} | null>(null)

const handleSelect = async (row, formVariables?) => {
  selectProcessDefinition.value = row
  await nextTick()
  processDefinitionDetailRef.value?.initProcessInfo(row, formVariables)
}

const handleScroll = (e: { scrollTop: number; scrollLeft: number }) => {
  const scrollTop = e.scrollTop

  const categoryPositions = categoryList.value
    .map((category: CategoryVO) => {
      const categoryRef = proxy.$refs[`category-${category.code}`]
      if (categoryRef?.[0]) {
        return {
          code: category.code,
          offsetTop: categoryRef[0].offsetTop,
          height: categoryRef[0].offsetHeight
        }
      }
      return null
    })
    .filter(Boolean)

  let currentCategory = categoryPositions[0]
  for (const position of categoryPositions) {
    if (!position) continue
    if (scrollTop >= position.offsetTop - 50) {
      currentCategory = position
    } else {
      break
    }
  }

  if (currentCategory && categoryActive.value?.code !== currentCategory.code) {
    categoryActive.value = categoryList.value.find(
      (c: CategoryVO) => c.code === currentCategory.code
    )
  }
}

const availableCategories = computed(() => {
  if (!categoryList.value?.length || !processDefinitionGroup.value) {
    return []
  }

  const availableCategoryCodes = Object.keys(processDefinitionGroup.value)

  return categoryList.value.filter((category: CategoryVO) =>
    availableCategoryCodes.includes(category.code)
  )
})

onMounted(() => {
  updateScrollHeight()
  window.addEventListener('resize', updateScrollHeight)
  getList()
})

onUnmounted(() => {
  window.removeEventListener('resize', updateScrollHeight)
})
</script>

<style lang="scss" scoped>
$bpm-border: rgba(15, 23, 42, 0.1);
$bpm-shadow-soft: 0 1px 2px rgba(15, 23, 42, 0.05);
$bpm-shadow-hover: 0 8px 24px rgba(15, 23, 42, 0.08);

.bpm-create-shell {
  display: flex;
  flex-direction: column;
  min-height: min(720px, calc(100vh - 140px));
  background: var(--el-bg-color);

  &--split {
    flex-direction: row;
    align-items: stretch;
  }
}

.bpm-create-aside {
  flex-shrink: 0;
  width: 248px;
  border-right: 1px solid var(--el-border-color-lighter);
  background: linear-gradient(180deg, var(--el-fill-color-blank) 0%, var(--el-bg-color) 48%);
  display: flex;
  flex-direction: column;
}

.bpm-create-aside__head {
  padding: 20px 18px 14px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.bpm-create-aside__title {
  display: block;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: var(--el-text-color-primary);
}

.bpm-create-aside__sub {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  color: var(--el-text-color-placeholder);
  line-height: 1.4;
}

.bpm-create-nav {
  flex: 1;
  overflow-y: auto;
  padding: 12px 10px 16px;
}

.bpm-create-nav__item {
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 42px;
  margin-bottom: 6px;
  padding: 0 14px;
  border: 1px solid transparent;
  border-radius: 10px;
  background: transparent;
  font-size: 14px;
  font-weight: 500;
  color: var(--el-text-color-regular);
  text-align: left;
  cursor: pointer;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    color 0.2s ease;

  &:hover {
    background: var(--el-fill-color-light);
    border-color: var(--el-border-color-lighter);
  }

  &.is-active {
    color: var(--el-color-primary);
    background: var(--el-color-primary-light-9);
    border-color: var(--el-color-primary-light-5);
    box-shadow: 0 1px 3px rgba(59, 130, 246, 0.12);
  }
}

.bpm-create-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.bpm-create-toolbar {
  flex-shrink: 0;
  padding: 18px 22px 14px;
  border-bottom: 1px solid var(--el-border-color-lighter);
  background: var(--el-bg-color);
}

.bpm-create-search {
  max-width: 100%;
  width: 100%;

  :deep(.el-input__wrapper) {
    border-radius: 10px;
    box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.12) inset;
    transition: box-shadow 0.15s ease;
  }

  :deep(.el-input__wrapper:hover) {
    box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.18) inset;
  }

  :deep(.el-input__wrapper.is-focus) {
    box-shadow: 0 0 0 1px var(--el-color-primary) inset;
  }
}

.bpm-create-search__icon {
  font-size: 16px;
  color: var(--el-text-color-placeholder);
}

.bpm-create-scroll-inner {
  padding: 20px 22px 28px;
}

.bpm-create-section {
  margin-bottom: 28px;

  &:last-child {
    margin-bottom: 8px;
  }
}

.bpm-create-section__title {
  margin: 0 0 14px;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.01em;
  color: var(--el-text-color-primary);
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
}

.bpm-create-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 14px;
}

.bpm-create-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  border-radius: 12px;
  border: 1px solid $bpm-border;
  background: var(--el-bg-color);
  box-shadow: $bpm-shadow-soft;
  cursor: pointer;
  outline: none;
  transition:
    border-color 0.2s ease,
    box-shadow 0.22s ease,
    transform 0.18s ease,
    background 0.2s ease;

  &:hover {
    border-color: rgba(59, 130, 246, 0.35);
    box-shadow: $bpm-shadow-hover;
    transform: translateY(-1px);
  }

  &:focus-visible {
    box-shadow: 0 0 0 2px var(--el-color-primary-light-7);
  }
}

.bpm-create-card__icon-wrap {
  position: relative;
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  border-radius: 14px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 255, 255, 0.22);
  box-shadow:
    0 2px 10px rgba(15, 23, 42, 0.12),
    inset 0 1px 0 rgba(255, 255, 255, 0.28);

  &--image {
    background: var(--el-fill-color-light);
    border: 1px solid rgba(15, 23, 42, 0.08);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.9),
      0 1px 3px rgba(15, 23, 42, 0.06);
  }

  &--ocean {
    background: linear-gradient(145deg, #7dd3fc 0%, #38bdf8 28%, #2563eb 100%);
    box-shadow:
      0 3px 14px rgba(37, 99, 235, 0.35),
      inset 0 1px 0 rgba(255, 255, 255, 0.35);
  }

  &--teal {
    background: linear-gradient(145deg, #5eead4 0%, #2dd4bf 32%, #0d9488 100%);
    box-shadow: 0 3px 14px rgba(13, 148, 136, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.35);
  }

  &--violet {
    background: linear-gradient(145deg, #c4b5fd 0%, #a78bfa 30%, #6d28d9 100%);
    box-shadow: 0 3px 14px rgba(109, 40, 217, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.35);
  }

  &--amber {
    background: linear-gradient(145deg, #fcd34d 0%, #fbbf24 28%, #d97706 100%);
    box-shadow: 0 3px 14px rgba(217, 119, 6, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.4);
  }

  &--rose {
    background: linear-gradient(145deg, #fda4af 0%, #fb7185 32%, #e11d48 100%);
    box-shadow: 0 3px 14px rgba(225, 29, 72, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.35);
  }

  &--slate {
    background: linear-gradient(145deg, #cbd5e1 0%, #94a3b8 35%, #475569 100%);
    box-shadow: 0 3px 14px rgba(71, 85, 105, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.4);
  }
}

.bpm-create-card__icon-shine {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.42) 0%, transparent 45%, transparent 100%);
  pointer-events: none;
}

.bpm-create-card__icon-svg {
  position: relative;
  z-index: 1;
  color: #fff;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.18));
}

.bpm-create-card__img {
  width: 48px;
  height: 48px;
  display: block;
}

.bpm-create-card__body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.bpm-create-card__name {
  font-size: 15px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  line-height: 1.35;
}

.bpm-create-card__desc {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.bpm-create-card__chevron {
  flex-shrink: 0;
  font-size: 16px;
  color: var(--el-text-color-placeholder);
  opacity: 0.65;
  transition: transform 0.2s ease, color 0.2s ease;
}

.bpm-create-card:hover .bpm-create-card__chevron {
  color: var(--el-color-primary);
  opacity: 1;
  transform: translateX(3px);
}

.bpm-create-empty {
  flex: 1;
  padding: 80px 24px;
}
</style>
