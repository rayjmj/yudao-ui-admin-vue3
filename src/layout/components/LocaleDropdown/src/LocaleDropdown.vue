<script lang="ts" setup>
import { useLocaleStore } from '@/store/modules/locale'
import { setHtmlPageLang } from '@/plugins/vueI18n/helper'
import { propTypes } from '@/utils/propTypes'
import { useDesign } from '@/hooks/web/useDesign'
import { useTagsViewStore, LOCALE_SWITCH_VISITED_PATHS_KEY } from '@/store/modules/tagsView'

defineOptions({ name: 'LocaleDropdown' })

const { getPrefixCls } = useDesign()

const prefixCls = getPrefixCls('locale-dropdown')

defineProps({
  color: propTypes.string.def('')
})

const localeStore = useLocaleStore()
const tagsViewStore = useTagsViewStore()

const langMap = computed(() => localeStore.getLocaleMap)

const currentLang = computed(() => localeStore.getCurrentLocale)

const setLang = (lang: LocaleType) => {
  if (lang === unref(currentLang).lang) return
  // 整页刷新会清空 Pinia，先保存当前打开的标签 fullPath，刷新后由 TagsView 恢复
  const paths = tagsViewStore.getVisitedViews.map((v) => v.fullPath)
  sessionStorage.setItem(LOCALE_SWITCH_VISITED_PATHS_KEY, JSON.stringify(paths))
  localeStore.setCurrentLocale({ lang })
  setHtmlPageLang(lang)
  window.location.reload()
}
</script>

<template>
  <!-- 单层块级触发器：填满顶栏按钮槽，避免仅 18px 图标可点、点空白无反应 -->
  <ElDropdown
    :class="[prefixCls, 'app-tool-header-icon-pill']"
    trigger="click"
    popper-class="app-tool-header-popper"
    @command="setLang"
  >
    <div class="locale-dropdown__trigger">
      <Icon
        :class="$attrs.class"
        :color="color"
        :size="18"
        class="!p-0"
        icon="ion:language-sharp"
      />
    </div>
    <template #dropdown>
      <ElDropdownMenu>
        <ElDropdownItem
          v-for="item in langMap"
          :key="item.lang"
          :command="item.lang"
          :class="{ 'app-locale-item--current': item.lang === currentLang.lang }"
        >
          {{ item.name }}
        </ElDropdownItem>
      </ElDropdownMenu>
    </template>
  </ElDropdown>
</template>

<style scoped lang="scss">
$prefix-cls: #{$namespace}-locale-dropdown;

/* 顶栏内勿用 width:100%，否则在 inline-flex 里会把整行撑出视口 */
.#{$prefix-cls} {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: auto;
  max-width: 100%;
  vertical-align: middle;
}

.locale-dropdown__trigger {
  display: flex;
  align-items: center;
  justify-content: center;
  width: auto;
  max-width: 100%;
  cursor: pointer;
  outline: none;
  touch-action: manipulation;
}
</style>

