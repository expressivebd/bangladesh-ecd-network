"use client"

import { Eye } from "lucide-react"
import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"

interface VisitorCounterProps {
  mobile?: boolean
}

export function VisitorCounter({ mobile = false }: VisitorCounterProps) {
  const [visitorCount, setVisitorCount] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const pathname = usePathname()

  useEffect(() => {
    // Only a homepage view counts as a visit; other pages just read the count.
    const isHome = pathname === "/"
    const loadVisitorCount = async () => {
      try {
        const response = await fetch("/api/visitor-count", {
          method: isHome ? "POST" : "GET",
          cache: "no-store",
        })
        if (response.ok) {
          const data = await response.json()
          setVisitorCount(data.count)
        }
      } catch (error) {
        console.error("Error loading visitor count:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadVisitorCount()
  }, [pathname])

  // Mobile version - single line
  if (mobile) {
    if (isLoading || visitorCount === null) {
      return (
        <div className="flex items-center gap-2">
          <Eye className="w-5 h-5" />
          <span className="text-xl font-bold">...</span>
          <span className="text-sm uppercase tracking-wide">Visitors</span>
        </div>
      )
    }

    return (
      <div className="flex items-center gap-2">
        <Eye className="w-5 h-5" />
        <span className="text-xl font-bold">{visitorCount.toLocaleString()}</span>
        <span className="text-sm uppercase tracking-wide">Visitors</span>
      </div>
    )
  }

  // Desktop version - stacked
  if (isLoading || visitorCount === null) {
    return (
      <div className="flex items-center gap-2 text-foreground/80">
        <div className="flex flex-col items-center">
            <div className="flex items-center gap-1">
                <Eye className="w-5 h-5" />
                <div className="text-2xl font-bold leading-none">...</div>
            </div>
            
          <div className="text-xs uppercase tracking-wide">VISITORS</div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2 text-primary">
      <div className="flex flex-col items-center">
        <div className="flex items-center gap-1">
            <Eye className="w-4 h-4" />
            <div className="text-2xl font-bold leading-none">{visitorCount.toLocaleString()}</div>
        </div>
        <div className="text-xs uppercase tracking-wide">VISITORS</div>
      </div>
    </div>
  )
}
