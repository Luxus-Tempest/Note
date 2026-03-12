import { useEffect, useRef, useCallback } from 'react'

export function useFocusMode() {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const enableFocus = useCallback(() => {
    document.body.classList.add('focus-mode')
  }, [])

  const disableFocus = useCallback(() => {
    document.body.classList.remove('focus-mode')
  }, [])

  useEffect(() => {
    const onKeyDown = () => {
      enableFocus()
      if (timerRef.current) clearTimeout(timerRef.current)
    }

    const onMouseMove = () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(disableFocus, 0)
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('mousemove', onMouseMove)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('mousemove', onMouseMove)
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [enableFocus, disableFocus])
}
