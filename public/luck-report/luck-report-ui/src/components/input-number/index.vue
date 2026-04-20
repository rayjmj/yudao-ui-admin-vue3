<template>
  <div
      class="u-input-number"
      :class="{ [`u-input-number-size-${size}`]: true }"
  >
    <span
        class="u-input-number-button u-input-number-button-left"
        :class="{
        'u-input-number-button-disabled': disabled || decreaseForbid,
      }"
        @click="handleDecrease"
    >-</span
    >
    <input
        class="u-input-number-input"
        :class="{
        'u-input-number-input-disabled': disabled,
      }"
        type="text"
        :value="currentValue"
        @blur="handleBlur"
        @input="handleInput"
        :disabled="disabled"
    />
    <span
        class="u-input-number-button u-input-number-button-right"
        :class="{
        'u-input-number-button-disabled': disabled || increaseForbid,
      }"
        @click="handleIncrease"
    >+</span
    >
  </div>
</template>

<script>
// 工具函数，用于判断传入的值是否符合条件
import { oneOf } from '../utils'
import Emitter from "@/components/mixins/emitter";

export default {
  name: 'UInputNumber',
  mixins: [Emitter],
  data() {
    return {
      currentValue: 0, // 初始值
      increaseForbid: false, // 是否还能递增
      decreaseForbid: false, // 是否还能递减
    }
  },
  props: {
    value: {
      type: [Number, String],
      default: 0,
    },
    // 是否禁用
    disabled: {
      type: Boolean,
      default: false,
    },
    // 用户定义的步数
    step: {
      type: Number,
      default: 1,
    },
    // 是否限制为严格步数
    stepStrictly: {
      type: Boolean,
      default: false,
    },
    // 精度
    precision: {
      type: Number,
      default: 0,
    },
    // 最大值
    max: {
      type: Number,
    },
    // 最小值
    min: {
      type: Number,
    },
    size: {
      validator(value) {
        return oneOf(value, ['large', 'medium', 'small', 'mini'])
      },
      type: String,
      default: 'medium',
    },
  },
  watch: {
    value: {
      handler(newVal) {
        this.currentValue = newVal
        this.handleBlur(false)
      },
      immediate: true,
    },
  },
  methods: {
    /**
     * @description 数值增加
     */
    handleIncrease() {
      if (this.disabled || this.increaseForbid) return

      this.currentValue = this.currentValue + this.step
      this.$emit('input', this.currentValue)
      this.$emit('change', this.currentValue)
    },
    /**
     * @description 数值减少
     */
    handleDecrease() {
      if (this.disabled || this.decreaseForbid) return
      this.currentValue = this.currentValue - this.step;

      this.$emit('input', this.currentValue)
      this.$emit('change', this.currentValue)
    },
    /**
     * @description 失去焦点时，做下值类型校验
     */
    handleBlur(emitEvent = true) {
      if(!this.currentValue) return;
      if (typeof this.currentValue !== 'number') {
        this.currentValue = Number(this.currentValue.replace(/[^\d.-]/g, ''))
      }
      // NaN校验
      if (isNaN(this.currentValue)) {
        this.currentValue = 0
      }

      // 严格步数校验
      if (this.stepStrictly) {
        this.currentValue = this._approCalc(this.currentValue, this.step)
      }

      // 精度校验
      if (this.precision > 0) {
        this.currentValue = this.currentValue.toFixed(
            Math.floor(this.precision)
        )
      }

      // 数值范围判断
      if (this.min && this.currentValue <= this.min) {
        this.decreaseForbid = true
        this.currentValue = this.min
      } else {
        this.decreaseForbid = false
      }
      if (this.max && this.currentValue >= this.max) {
        this.increaseForbid = true
        this.currentValue = this.max
      } else {
        this.increaseForbid = false
      }

      if (emitEvent) {
        this.$emit('input', this.currentValue)
        this.$emit('change', this.currentValue)
        this.dispatch('UFormItem', 'form-blur', this.currentValue)
      }
    },
    /**
     * @description 输入值变更
     */
    handleInput(_e) {
      const value = _e.target.value
      this.currentValue = value
      this.dispatch('UFormItem', 'form-change', value)
    },
    /**
     * @description 将数值按照四舍五入的方式进行约算，比如5对3约算后是6
     * @param {number} num 需要被约算的数
     * @param {number} base 基数
     */
    _approCalc(num, base) {
      return Math.round(num / base) * base
    },
  },
}
</script>
<style scoped>

.u-input-number {
  position: relative;
  width: 140px;
  height: 36px;
  line-height: 32px
}

.u-input-number-input {
  width: 100%;
  height: 100%;
  padding: 7px 36px;
  font-size: 14px;
  text-align: center;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  outline: 0;
  box-sizing: border-box
}

.u-input-number-input:focus {
  border-color: #00554a;
  box-shadow: 0 0 4px #00554a
}

.u-input-number-input-disabled {
  color: #b2b6be;
  cursor: not-allowed;
  background-color: #f5f7fa
}

.u-input-number-button {
  position: absolute;
  width: 30px;
  height: calc(100% - 2px);
  padding: 0;
  margin: 0;
  font-size: 20px;
  text-align: center;
  cursor: pointer;
  background-color: #f5f7fa;
  border: none;
  box-sizing: border-box
}

.u-input-number-button:active {
  background-color: rgb(245 247 250 / 30%)
}

.u-input-number-button-left {
  top: 1px;
  left: 1px;
  border-right: 1px solid #dcdfe6;
  border-bottom-left-radius: 4px;
  border-top-left-radius: 4px
}

.u-input-number-button-right {
  top: 1px;
  right: 1px;
  border-left: 1px solid #dcdfe6;
  border-top-right-radius: 4px;
  border-bottom-right-radius: 4px
}

.u-input-number-button-disabled {
  color: #b2b6be;
  cursor: not-allowed
}

.u-input-number-size-large {
  height: 40px;
  line-height: 36px
}

.u-input-number-size-small {
  height: 32px;
  line-height: 28px
}

.u-input-number-size-mini {
  height: 28px;
  line-height: 24px
}
</style>
