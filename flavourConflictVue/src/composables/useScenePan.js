import { computed, onMounted, onUnmounted, ref, watch } from 'vue'

export function useScenePan() {
  const viewportRef = ref(null)
  const contentRef = ref(null)
  const pan = ref({ x: 0, y: 0 })
  const dragging = ref(false)
  const hasHorizontalOverflow = ref(false)
  const hasVerticalOverflow = ref(false)
  const canPanLeft = ref(false)
  const canPanRight = ref(false)
  const canPanUp = ref(false)
  const canPanDown = ref(false)

  let resizeObserver
  let activePointerId = null
  let pointerStart = null
  let moved = false
  let suppressClick = false
  let suppressClickTimer
  let stopWatchingRefs

  const panStyle = computed(() => ({
    '--scene-pan-x': `${pan.value.x}px`,
    '--scene-pan-y': `${pan.value.y}px`,
  }))

  function getPanLimits() {
    const viewport = viewportRef.value
    const content = contentRef.value

    if (!viewport || !content) {
      return { x: 0, y: 0 }
    }

    return {
      x: Math.max(0, (content.offsetWidth - viewport.clientWidth) / 2),
      y: Math.max(0, (content.offsetHeight - viewport.clientHeight) / 2),
    }
  }

  function constrainPan() {
    setPan(pan.value.x, pan.value.y)
  }

  function updatePanControls(limits) {
    hasHorizontalOverflow.value = limits.x > 0
    hasVerticalOverflow.value = limits.y > 0
    canPanLeft.value = hasHorizontalOverflow.value && pan.value.x < limits.x
    canPanRight.value = hasHorizontalOverflow.value && pan.value.x > -limits.x
    canPanUp.value = hasVerticalOverflow.value && pan.value.y < limits.y
    canPanDown.value = hasVerticalOverflow.value && pan.value.y > -limits.y
  }

  function setPan(x, y) {
    const limits = getPanLimits()
    pan.value = {
      x: Math.max(-limits.x, Math.min(limits.x, x)),
      y: Math.max(-limits.y, Math.min(limits.y, y)),
    }
    updatePanControls(limits)
  }

  function movePan(direction) {
    const viewport = viewportRef.value
    const stepX = viewport ? viewport.clientWidth * 0.75 : 96
    const stepY = viewport ? viewport.clientHeight * 0.75 : 96
    const panDeltas = {
      left: { x: stepX, y: 0 },
      right: { x: -stepX, y: 0 },
      up: { x: 0, y: stepY },
      down: { x: 0, y: -stepY },
    }
    const delta = panDeltas[direction]

    if (delta) {
      setPan(pan.value.x + delta.x, pan.value.y + delta.y)
    }
  }

  function onPointerDown(event) {
    if (!event.isPrimary) {
      return
    }

    if (event.button !== undefined && event.button !== 0) {
      return
    }

    if (
      event.target.closest(
        'button, input, textarea, select, a, [role="button"], .dialogue-placeholder',
      )
    ) {
      return
    }

    activePointerId = event.pointerId
    pointerStart = {
      x: event.clientX,
      y: event.clientY,
      panX: pan.value.x,
      panY: pan.value.y,
    }
    moved = false
    dragging.value = true
    viewportRef.value.setPointerCapture(event.pointerId)
  }

  function onPointerMove(event) {
    if (!dragging.value || event.pointerId !== activePointerId || !pointerStart) {
      return
    }

    const deltaX = event.clientX - pointerStart.x
    const deltaY = event.clientY - pointerStart.y

    if (Math.abs(deltaX) > 3 || Math.abs(deltaY) > 3) {
      moved = true
      event.preventDefault()
    }

    if (!moved) {
      return
    }

    setPan(pointerStart.panX + deltaX, pointerStart.panY + deltaY)
  }

  function onKeyDown(event) {
    if (event.target !== viewportRef.value) {
      return
    }

    const directions = {
      ArrowLeft: 'left',
      ArrowRight: 'right',
      ArrowUp: 'up',
      ArrowDown: 'down',
    }
    const direction = directions[event.key]

    if (!direction) {
      return
    }

    event.preventDefault()
    movePan(direction)
  }

  function onFocusIn(event) {
    const viewport = viewportRef.value
    const target = event.target

    if (!viewport || target === viewport || !(target instanceof Element)) {
      return
    }

    const viewportBounds = viewport.getBoundingClientRect()
    const targetBounds = target.getBoundingClientRect()
    const margin = 16
    let deltaX = 0
    let deltaY = 0

    if (targetBounds.left < viewportBounds.left + margin) {
      deltaX = viewportBounds.left + margin - targetBounds.left
    } else if (targetBounds.right > viewportBounds.right - margin) {
      deltaX = viewportBounds.right - margin - targetBounds.right
    }

    if (targetBounds.top < viewportBounds.top + margin) {
      deltaY = viewportBounds.top + margin - targetBounds.top
    } else if (targetBounds.bottom > viewportBounds.bottom - margin) {
      deltaY = viewportBounds.bottom - margin - targetBounds.bottom
    }

    if (deltaX || deltaY) {
      setPan(pan.value.x + deltaX, pan.value.y + deltaY)
    }
  }

  function endPointer(event) {
    if (event.pointerId !== activePointerId) {
      return
    }

    if (viewportRef.value.hasPointerCapture(event.pointerId)) {
      viewportRef.value.releasePointerCapture(event.pointerId)
    }

    dragging.value = false
    activePointerId = null
    pointerStart = null

    if (moved) {
      suppressClick = true
      window.clearTimeout(suppressClickTimer)
      suppressClickTimer = window.setTimeout(() => {
        suppressClick = false
      }, 400)
    }
  }

  function cancelClickAfterPan(event) {
    if (!suppressClick) {
      return
    }

    suppressClick = false
    window.clearTimeout(suppressClickTimer)
    event.preventDefault()
    event.stopPropagation()
  }

  function observeSceneElements() {
    if (resizeObserver) {
      resizeObserver.disconnect()
      for (const element of [viewportRef.value, contentRef.value]) {
        if (typeof Element !== 'undefined' && element instanceof Element) {
          resizeObserver.observe(element)
        }
      }
    }

    constrainPan()
  }

  stopWatchingRefs = watch([viewportRef, contentRef], observeSceneElements, {
    flush: 'post',
  })

  onMounted(() => {
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(constrainPan)
    }

    observeSceneElements()
    window.addEventListener('resize', constrainPan)
  })

  onUnmounted(() => {
    stopWatchingRefs()
    resizeObserver?.disconnect()
    window.removeEventListener('resize', constrainPan)
    window.clearTimeout(suppressClickTimer)
  })

  return {
    viewportRef,
    contentRef,
    panStyle,
    dragging,
    hasHorizontalOverflow,
    hasVerticalOverflow,
    canPanLeft,
    canPanRight,
    canPanUp,
    canPanDown,
    movePan,
    onPointerDown,
    onPointerMove,
    onPointerUp: endPointer,
    onPointerCancel: endPointer,
    onKeyDown,
    onFocusIn,
    cancelClickAfterPan,
  }
}
