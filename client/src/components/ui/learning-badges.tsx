"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"

interface Badge {
  id: string
  label: string
  color: string
  size: "sm" | "md" | "lg"
  rotation: number
  zIndex: number
  offsetX: number
  offsetY: number
}

const badges: Badge[] = [
  {
    id: "vocabulary",
    label: "vocabulary",
    color: "from-primary to-emerald-400",
    size: "lg",
    rotation: -3,
    zIndex: 1,
    offsetX: -20,
    offsetY: -60,
  },
  {
    id: "grammar",
    label: "grammar",
    color: "from-secondary to-cyan-400",
    size: "sm",
    rotation: 2,
    zIndex: 2,
    offsetX: 60,
    offsetY: -35,
  },
  {
    id: "conversation",
    label: "conversation",
    color: "from-amber-400 to-yellow-500",
    size: "lg",
    rotation: -2,
    zIndex: 3,
    offsetX: -30,
    offsetY: -15,
  },
  {
    id: "pronunciation",
    label: "pronunciation",
    color: "from-pink-400 to-rose-400",
    size: "lg",
    rotation: 0,
    zIndex: 4,
    offsetX: 0,
    offsetY: 25,
  },
  {
    id: "listening",
    label: "listening",
    color: "from-violet-400 to-purple-500",
    size: "md",
    rotation: 3,
    zIndex: 5,
    offsetX: -15,
    offsetY: 65,
  },
  {
    id: "fluency",
    label: "fluency",
    color: "from-orange-400 to-amber-500",
    size: "sm",
    rotation: -1,
    zIndex: 6,
    offsetX: 50,
    offsetY: 90,
  },
]

const sizeClasses = {
  sm: "px-6 py-2.5 text-base",
  md: "px-8 py-3 text-lg",
  lg: "px-10 py-3.5 text-xl",
}

export function LearningBadges() {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [clickedId, setClickedId] = useState<string | null>(null)

  const handleClick = (id: string) => {
    setClickedId(clickedId === id ? null : id)
  }

  return (
    <div className="relative flex h-[280px] w-[320px] items-center justify-center">
      {badges.map((badge) => {
        const isHovered = hoveredId === badge.id
        const isClicked = clickedId === badge.id
        const isOtherHovered = hoveredId !== null && hoveredId !== badge.id

        return (
          <button
            key={badge.id}
            className={cn(
              "absolute cursor-pointer rounded-full font-medium text-foreground shadow-lg transition-all duration-300 ease-out",
              sizeClasses[badge.size],
              "bg-gradient-to-br",
              badge.color,
              isHovered && "scale-110 shadow-xl",
              isClicked && "scale-95",
              isOtherHovered && "opacity-70 blur-[1px]"
            )}
            style={{
              transform: `translate(${badge.offsetX}px, ${badge.offsetY}px) rotate(${badge.rotation}deg) ${isHovered ? "scale(1.1)" : ""} ${isClicked ? "scale(0.95)" : ""}`,
              zIndex: isHovered ? 10 : badge.zIndex,
            }}
            onMouseEnter={() => setHoveredId(badge.id)}
            onMouseLeave={() => setHoveredId(null)}
            onClick={() => handleClick(badge.id)}
          >
            <span className="relative z-10 drop-shadow-sm text-white font-semibold">
              {badge.label}
            </span>
            {/* Inner highlight effect */}
            <div
              className={cn(
                "absolute inset-0 rounded-full bg-gradient-to-t from-transparent to-white/30 transition-opacity duration-300",
                isHovered ? "opacity-100" : "opacity-60"
              )}
            />
          </button>
        )
      })}
    </div>
  )
}
