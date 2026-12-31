"use client"

import React, { useEffect, useRef } from "react"

const SITEKEY = process.env.NEXT_PUBLIC_TURNSTILE_SITEKEY || "0x4AAAAAAHKns41bx5gaMih9"
const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: Record<string, unknown>) => string
      reset: (widgetId?: string) => void
      remove: (widgetId?: string) => void
    }
  }
}

export interface TurnstileWidgetProps {
  action?: string
  theme?: "auto" | "light" | "dark"
  resetSignal?: number
  onToken?: (token: string) => void
}

export function TurnstileWidget({
  action = "financial_entry",
  theme = "auto",
  resetSignal = 0,
  onToken,
}: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const widgetIdRef = useRef<string | null>(null)

  useEffect(() => {
    let cancelled = false

    const mountWidget = () => {
      if (cancelled || !containerRef.current || !window.turnstile) return
      if (widgetIdRef.current) {
        try {
          window.turnstile.remove(widgetIdRef.current)
        } catch {}
      }
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: SITEKEY,
        action,
        theme,
        callback: (tok: string) => onToken?.(tok),
        "expired-callback": () => onToken?.(""),
        "error-callback": () => onToken?.(""),
      })
    }

    if (window.turnstile) {
      mountWidget()
    } else {
      let script = document.querySelector<HTMLScriptElement>('script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]')
      if (!script) {
        script = document.createElement("script")
        script.src = SCRIPT_SRC
        script.async = true
        script.defer = true
        document.head.appendChild(script)
      }
      script.addEventListener("load", mountWidget, { once: true })
    }

    return () => {
      cancelled = true
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current)
        } catch {}
        widgetIdRef.current = null
      }
    }
  }, [action, theme])

  useEffect(() => {
    if (resetSignal > 0 && widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current)
      } catch {}
      onToken?.("")
    }
  }, [resetSignal])

  return (
    <div
      ref={containerRef}
      className="cf-turnstile min-h-[65px]"
      data-sitekey={SITEKEY}
      data-action={action}
      data-theme={theme}
    />
  )
}
