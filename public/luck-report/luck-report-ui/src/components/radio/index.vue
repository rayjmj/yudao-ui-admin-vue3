<template>
  <label
      class="u-radio"
      :class="{
      'u-radio-selected': selected,
      'u-radio-disabled': disabled || myDisabled,
      [`u-radio-${size}-border`]: border,
      [`u-radio-${size}-button`]: button,
      'u-radio-selected-button': selected && button,
    }"
  >
    <input
        class="u-radio-input"
        type="radio"
        @click="onClick"
        :disabled="disabled || myDisabled"
    />
    <span
        class="u-radio-icon"
        :class="{
        'u-radio-icon-selected': selected,
        'u-radio-icon-disabled': disabled || myDisabled,
        'u-radio-icon-button': button
      }"
    >
    </span>
    <span class="u-radio-label">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>

<script>
// 工具函数，用于判断传入的值是否符合条件
import { oneOf } from '../utils'
import Emitter from '../mixins/emitter'

export default {
  name: 'URadio',
  mixins: [Emitter],
  data() {
    return {
      selected: false, // 是否被选中
      myDisabled: false, // 内部的禁用属性，交由父级控制
      button: false, // 按钮样式
    }
  },
  props: {
    value: {
      type: [String, Number, Boolean],
      default: '',
    },
    label: {
      type: [String, Number, Boolean],
      default: '',
    },
    // 禁用状态
    disabled: {
      type: Boolean,
      default: false,
    },
    // 是否绘制边框
    border: {
      type: Boolean,
      default: false,
    },
    // 尺寸
    size: {
      validator(value) {
        return oneOf(value, ['large', 'medium', 'small', 'mini'])
      },
      type: String,
      default: 'medium',
    },
  },
  watch: {
    // 初始化判断是否已被选中
    value: {
      handler(newVal) {
        this.selected = this.value && this.value === this.label
      },
      immediate: true,
    },
  },
  mounted() {
    // 通知myRadioGroup组件调用on-radio-add方法，参数为当前radio实例
    this.dispatch('URadioGroup', 'on-radio-add', this)
  },
  beforeDestroy() {
    // 移除时，调用myRadioGroup组件的on-radio-remove方法
    this.dispatch('URadioGroup', 'on-radio-remove', this)
  },
  methods: {
    onClick() {
      if (!this.selected) {
        this.$emit("change", true);
      }
      this.selected = true
      this.$emit('input', this.label)
      this.dispatch('URadioGroup', 'on-radio-select', this)
    },
  },
}
</script>
<style scoped>

.u-radio {
  display: inline-block;
  height: 20px;
  margin-right: 20px;
  font-size: 16px;
  line-height: 20px;
  vertical-align: top;
  cursor: pointer;
  box-sizing: border-box
}

.u-radio-input {
  display: none
}

.u-radio-icon {
  position: relative;
  top: 2px;
  display: inline-block;
  width: 14px;
  height: 14px;
  background-color: #fff;
  border: 1px solid #ddd;
  border-radius: 50%;
  box-sizing: border-box
}

.u-radio-icon::after {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 4px;
  height: 4px;
  background-color: #fff;
  border-radius: 50%;
  content: "";
  transform: translate(-50%, -50%) scale(0);
  transition: transform .2s
}

.u-radio-icon-selected {
  background-color: #00554a
}

.u-radio-icon-selected::after {
  transform: translate(-50%, -50%) scale(1)
}

.u-radio-icon-disabled {
  background-color: #eee
}

.u-radio-icon-disabled::after {
  background-color: #aaa
}

.u-radio-icon-button {
  display: none
}

.u-radio-label {
  display: inline-block;
  margin-left: 3px
}

.u-radio-selected {
  color: #00554a;
  border-color: #00554a !important
}

.u-radio-selected-button {
  color: #fff;
  background-color: #00554a !important
}

.u-radio-disabled {
  color: #c0c4cc;
  cursor: not-allowed;
  border-color: #c0c4cc !important
}

.u-radio-large-border {
  height: 40px;
  padding: 8px 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px
}

.u-radio-medium-border {
  height: 36px;
  padding: 6px 8px 10px;
  border: 1px solid #dcdfe6;
  border-radius: 4px
}

.u-radio-small-border {
  height: 32px;
  padding: 4px 8px 8px;
  font-size: 14px;
  border: 1px solid #dcdfe6;
  border-radius: 4px
}

.u-radio-mini-border {
  height: 28px;
  padding: 2px 8px 6px;
  font-size: 14px;
  border: 1px solid #dcdfe6;
  border-radius: 4px
}

.u-radio-large-button {
  float: left;
  height: 40px;
  padding: 0 15px 0 12px;
  margin: 0;
  line-height: 38px;
  background-color: #fff;
  border: 1px solid #dcdfe6
}

.u-radio-medium-button {
  float: left;
  height: 36px;
  padding: 0 15px 0 12px;
  margin: 0;
  line-height: 34px;
  background-color: #fff;
  border: 1px solid #dcdfe6
}

.u-radio-small-button {
  float: left;
  height: 32px;
  padding: 0 15px 0 12px;
  margin: 0;
  font-size: 14px;
  line-height: 30px;
  background-color: #fff;
  border: 1px solid #dcdfe6
}

.u-radio-mini-button {
  float: left;
  height: 28px;
  padding: 0 15px 0 12px;
  margin: 0;
  font-size: 14px;
  line-height: 26px;
  background-color: #fff;
  border: 1px solid #dcdfe6
}
</style>
