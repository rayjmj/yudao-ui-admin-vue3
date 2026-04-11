<script lang="tsx">
import { defineComponent, computed } from 'vue'
import { Message } from '@/layout/components//Message'
import { Collapse } from '@/layout/components/Collapse'
import { UserInfo } from '@/layout/components/UserInfo'
import { Screenfull } from '@/layout/components/Screenfull'
import { Breadcrumb } from '@/layout/components/Breadcrumb'
import { LocaleDropdown } from '@/layout/components/LocaleDropdown'
import TenantVisit from '@/layout/components/TenantVisit/index.vue'
import { useAppStore } from '@/store/modules/app'
import { useDesign } from '@/hooks/web/useDesign'
import { checkPermi } from '@/utils/permission'

const { getPrefixCls, variables } = useDesign()

const prefixCls = getPrefixCls('tool-header')

const appStore = useAppStore()

// 面包屑
const breadcrumb = computed(() => appStore.getBreadcrumb)

// 折叠图标
const hamburger = computed(() => appStore.getHamburger)

// 全屏图标
const screenfull = computed(() => appStore.getScreenfull)

// 布局
const layout = computed(() => appStore.getLayout)

// 多语言图标
const locale = computed(() => appStore.getLocale)

// 消息图标
const message = computed(() => appStore.getMessage)

// 租户切换权限
const hasTenantVisitPermission = computed(
  () => import.meta.env.VITE_APP_TENANT_ENABLE === 'true' && checkPermi(['system:tenant:visit'])
)

export default defineComponent({
  name: 'ToolHeader',
  setup() {
    return () => (
      <div
        id={`${variables.namespace}-tool-header`}
        class={[
          prefixCls,
          'tool-header__root h-[var(--top-tool-height)] relative flex items-center justify-between',
          'app-tool-header-surface'
        ]}
      >
        {layout.value !== 'top' ? (
          <div class="tool-header__left flex h-full min-w-0 flex-1 items-center gap-12px">
            {hamburger.value && layout.value !== 'cutMenu' ? (
              <Collapse class="custom-hover" color="var(--top-header-text-color)"></Collapse>
            ) : undefined}
            {breadcrumb.value ? <Breadcrumb class="min-w-0 lt-md:hidden"></Breadcrumb> : undefined}
          </div>
        ) : undefined}
        <div class="tool-header__right flex h-full flex-shrink-0 items-center">
          {hasTenantVisitPermission.value ? (
            <div class="tool-header__tenant mr-8px flex-shrink-0">
              <TenantVisit />
            </div>
          ) : undefined}
          <div class="tool-header__actions">
            {screenfull.value ? (
              <div class="tool-header__icon-btn custom-hover">
                <Screenfull color="var(--top-header-text-color)"></Screenfull>
              </div>
            ) : undefined}
            {locale.value ? (
              <div class="tool-header__icon-btn custom-hover">
                <LocaleDropdown color="var(--top-header-text-color)"></LocaleDropdown>
              </div>
            ) : undefined}
            {message.value ? (
              <div class="tool-header__icon-btn custom-hover">
                <Message color="var(--top-header-text-color)"></Message>
              </div>
            ) : undefined}
            {screenfull.value || locale.value || message.value ? (
              <span class="tool-header__actions-divider" aria-hidden="true" />
            ) : undefined}
            <UserInfo class="tool-header__user-slot"></UserInfo>
          </div>
        </div>
      </div>
    )
  }
})
</script>

<style lang="scss" scoped>
$prefix-cls: #{$namespace}-tool-header;

.#{$prefix-cls} {
  transition: left var(--transition-time-02);

  &.tool-header__root {
    padding-right: var(--top-tool-pad-x, 18px);
    padding-left: var(--top-tool-pad-x, 14px);
  }

  /* 清晰实心渐变 + 轻阴影：不用 backdrop-filter，避免整片发糊、发虚 */
  &.app-tool-header-surface {
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--top-header-bg-color) 100%, #ffffff) 0%,
      color-mix(in srgb, var(--top-header-bg-color) 94%, #e8eef5) 100%
    );
    box-shadow:
      0 1px 0 rgba(255, 255, 255, 0.9) inset,
      0 4px 18px -8px rgba(15, 23, 42, 0.08);

    &::after {
      position: absolute;
      right: 0;
      bottom: 0;
      left: 0;
      height: 1px;
      pointer-events: none;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(15, 23, 42, 0.09) 50%,
        transparent 100%
      );
      content: '';
    }
  }

  /* 右侧与顶栏一体：无二次「盒子」，仅用分隔线区分 */
  .tool-header__actions {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }

  .tool-header__actions-divider {
    flex-shrink: 0;
    width: 1px;
    height: 22px;
    margin: 0 10px 0 12px;
    border-radius: 1px;
    background: rgba(15, 23, 42, 0.1);
  }

  .tool-header__icon-btn {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  :deep(.tool-header__actions .custom-hover) {
    height: 36px;
    min-height: 36px;
    padding: 0 11px;
    margin: 0;
    border-radius: 9px;
  }

  :deep(.tool-header__user-slot) {
    display: flex;
    align-items: center;
  }
}

html.dark .#{$prefix-cls}.app-tool-header-surface {
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--el-bg-color) 100%, #1e293b) 0%,
    color-mix(in srgb, var(--el-bg-color) 92%, #0f172a) 100%
  );
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.06) inset,
    0 4px 20px -8px rgba(0, 0, 0, 0.4);

  &::after {
    background: linear-gradient(
      90deg,
      transparent 0%,
      rgba(255, 255, 255, 0.08) 50%,
      transparent 100%
    );
  }
}

html.dark .#{$prefix-cls} .tool-header__actions-divider {
  background: rgba(255, 255, 255, 0.14);
}
</style>
