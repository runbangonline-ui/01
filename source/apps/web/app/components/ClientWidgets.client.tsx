'use client'

import dynamic from "next/dynamic"

export const LazyWeChatServiceWidget = dynamic(
  () =>
    import("./WeChatServiceWidget").then((m) => m.WeChatServiceWidget),
  { ssr: false }
)
