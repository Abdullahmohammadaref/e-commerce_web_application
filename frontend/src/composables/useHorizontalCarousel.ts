/**
 * @file useHorizontalCarousel.ts
 * @description Reusable composable managing horizontal product carousel scroll states,
 * ResizeObserver synchronization, RTL-safe edge fades, and directional prev/next navigation.
 */

import { ref, watch, nextTick, onMounted, onUnmounted, type Ref } from 'vue'

export function useHorizontalCarousel(
  carouselRef: Ref<HTMLElement | null>,
  isRtl: Ref<boolean>,
  dependency?: () => unknown,
) {
  const canScrollPrev = ref(false)
  const canScrollNext = ref(false)
  const canFadeLeft = ref(false)
  const canFadeRight = ref(false)

  let resizeObserver: ResizeObserver | null = null

  function updateScrollState() {
    const el = carouselRef.value
    if (!el) return

    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
    if (maxScroll <= 8) {
      canScrollPrev.value = false
      canScrollNext.value = false
      canFadeLeft.value = false
      canFadeRight.value = false
      return
    }

    const current = Math.abs(el.scrollLeft)
    const hasPrev = current > 10
    const hasNext = current < maxScroll - 10

    canScrollPrev.value = hasPrev
    canScrollNext.value = hasNext

    if (isRtl.value) {
      canFadeRight.value = hasPrev
      canFadeLeft.value = hasNext
    } else {
      canFadeLeft.value = hasPrev
      canFadeRight.value = hasNext
    }
  }

  function scrollCarousel(direction: 'prev' | 'next') {
    const el = carouselRef.value
    if (!el) return
    const scrollAmount = Math.max(280, Math.round(el.clientWidth * 0.75))
    const factor = isRtl.value ? -1 : 1
    const delta = direction === 'next' ? scrollAmount * factor : -scrollAmount * factor
    el.scrollBy({ left: delta, behavior: 'smooth' })
  }

  onMounted(async () => {
    await nextTick()
    updateScrollState()
    if (typeof ResizeObserver !== 'undefined' && carouselRef.value) {
      resizeObserver = new ResizeObserver(() => updateScrollState())
      resizeObserver.observe(carouselRef.value)
    }
  })

  onUnmounted(() => {
    resizeObserver?.disconnect()
    resizeObserver = null
  })

  watch(isRtl, async () => {
    await nextTick()
    updateScrollState()
  })

  if (dependency) {
    watch(
      dependency,
      async () => {
        await nextTick()
        updateScrollState()
      },
      { deep: false },
    )
  }

  return {
    canScrollPrev,
    canScrollNext,
    canFadeLeft,
    canFadeRight,
    updateScrollState,
    scrollCarousel,
  }
}
