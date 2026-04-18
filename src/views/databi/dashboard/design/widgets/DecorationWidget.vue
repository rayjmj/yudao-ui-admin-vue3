<template>
  <div class="decoration-widget" :class="`decoration--${config.decorationType || 'border-1'}`">
    <!-- border-1: solid single border box -->
    <template v-if="config.decorationType === 'border-1'">
      <div class="border-box border-box--solid"></div>
    </template>

    <!-- border-2: double animated corner border -->
    <template v-else-if="config.decorationType === 'border-2'">
      <div class="border-box border-box--corners">
        <span class="corner corner--tl"></span>
        <span class="corner corner--tr"></span>
        <span class="corner corner--bl"></span>
        <span class="corner corner--br"></span>
      </div>
    </template>

    <!-- divider-h: horizontal divider line -->
    <template v-else-if="config.decorationType === 'divider-h'">
      <div class="divider divider--h">
        <span class="divider-line"></span>
        <span class="divider-dot"></span>
        <span class="divider-line"></span>
      </div>
    </template>

    <!-- divider-v: vertical divider line -->
    <template v-else-if="config.decorationType === 'divider-v'">
      <div class="divider divider--v">
        <span class="divider-line"></span>
        <span class="divider-dot"></span>
        <span class="divider-line"></span>
      </div>
    </template>

    <!-- fallback / border-1 default -->
    <template v-else>
      <div class="border-box border-box--solid"></div>
    </template>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ widget: any }>()

const config = computed<{ decorationType?: string }>(() => props.widget?.config ?? {})
</script>

<style scoped lang="scss">
.decoration-widget {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

// ── border-1: solid border ──────────────────────────────────────────────────
.border-box {
  width: 100%;
  height: 100%;

  &--solid {
    border: 2px solid var(--el-color-primary, #409eff);
    border-radius: 4px;
    box-shadow: inset 0 0 12px rgba(64, 158, 255, 0.15), 0 0 12px rgba(64, 158, 255, 0.15);
    animation: border-glow 3s ease-in-out infinite alternate;
  }
}

@keyframes border-glow {
  from {
    box-shadow: inset 0 0 8px rgba(64, 158, 255, 0.1), 0 0 8px rgba(64, 158, 255, 0.1);
  }
  to {
    box-shadow: inset 0 0 20px rgba(64, 158, 255, 0.3), 0 0 20px rgba(64, 158, 255, 0.3);
  }
}

// ── border-2: animated corner brackets ─────────────────────────────────────
.border-box--corners {
  position: relative;
  border: 1px solid rgba(64, 158, 255, 0.3);
  border-radius: 2px;
}

.corner {
  position: absolute;
  width: 16px;
  height: 16px;
  border-color: var(--el-color-primary, #409eff);
  border-style: solid;

  &--tl {
    top: -2px;
    left: -2px;
    border-width: 2px 0 0 2px;
    animation: corner-pulse 2s ease-in-out infinite;
  }

  &--tr {
    top: -2px;
    right: -2px;
    border-width: 2px 2px 0 0;
    animation: corner-pulse 2s ease-in-out infinite 0.5s;
  }

  &--bl {
    bottom: -2px;
    left: -2px;
    border-width: 0 0 2px 2px;
    animation: corner-pulse 2s ease-in-out infinite 1s;
  }

  &--br {
    bottom: -2px;
    right: -2px;
    border-width: 0 2px 2px 0;
    animation: corner-pulse 2s ease-in-out infinite 1.5s;
  }
}

@keyframes corner-pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.4;
  }
}

// ── divider-h: horizontal ───────────────────────────────────────────────────
.divider {
  display: flex;
  align-items: center;
  justify-content: center;

  &--h {
    flex-direction: row;
    width: 100%;

    .divider-line {
      flex: 1;
      height: 2px;
      background: linear-gradient(
        90deg,
        transparent,
        var(--el-color-primary, #409eff) 30%,
        var(--el-color-primary, #409eff) 70%,
        transparent
      );
    }

    .divider-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--el-color-primary, #409eff);
      margin: 0 8px;
      box-shadow: 0 0 6px var(--el-color-primary, #409eff);
      animation: dot-pulse 1.5s ease-in-out infinite;
    }
  }

  // ── divider-v: vertical ─────────────────────────────────────────────────
  &--v {
    flex-direction: column;
    height: 100%;

    .divider-line {
      flex: 1;
      width: 2px;
      background: linear-gradient(
        180deg,
        transparent,
        var(--el-color-primary, #409eff) 30%,
        var(--el-color-primary, #409eff) 70%,
        transparent
      );
    }

    .divider-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--el-color-primary, #409eff);
      margin: 8px 0;
      box-shadow: 0 0 6px var(--el-color-primary, #409eff);
      animation: dot-pulse 1.5s ease-in-out infinite;
    }
  }
}

@keyframes dot-pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.4);
    opacity: 0.6;
  }
}
</style>
