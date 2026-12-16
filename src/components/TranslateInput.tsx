import { useEffect, useRef, useState, useMemo } from "react"
import { IconArrowRight, IconLoader2, IconHistory, IconX } from "@tabler/icons-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { HistoryEntry } from "@/types"

const MIN_SEARCH_LENGTH = 3

export const TranslateInput = ({
  value,
  onChange,
  onSubmit,
  onEscape,
  onSelectSuggestion,
  suggestions = [],
  placeholder = "Enter text to translate...",
  disabled = false,
  loading = false,
}: Props) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const suggestionsRef = useRef<HTMLUListElement>(null)

  // Filter suggestions to show only when we have enough characters
  const visibleSuggestions = useMemo(() => {
    if (value.trim().length < MIN_SEARCH_LENGTH) return []
    return suggestions.slice(0, 5) // Limit to 5 suggestions
  }, [value, suggestions])

  // Autofocus on mount - use autoFocus prop instead of useEffect for better mobile support
  // The actual autofocus is handled by the autoFocus prop on the Input component

  // Show suggestions when there are matches, hide when empty
  useEffect(() => {
    setShowSuggestions(visibleSuggestions.length > 0)
    setSelectedIndex(-1)
  }, [visibleSuggestions])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value)
  }

  const handleSelectSuggestion = (entry: HistoryEntry) => {
    onSelectSuggestion?.(entry)
    setShowSuggestions(false)
    setSelectedIndex(-1)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (showSuggestions && visibleSuggestions.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault()
        setSelectedIndex(prev => (prev < visibleSuggestions.length - 1 ? prev + 1 : prev))
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1))
      } else if (e.key === "Enter" && selectedIndex >= 0) {
        e.preventDefault()
        handleSelectSuggestion(visibleSuggestions[selectedIndex])
        return
      } else if (e.key === "Escape") {
        setShowSuggestions(false)
        setSelectedIndex(-1)
        return
      }
    }

    if (e.key === "Enter" && value.trim()) {
      e.preventDefault()
      setShowSuggestions(false)
      onSubmit()
    } else if (e.key === "Escape") {
      onEscape?.()
    }
  }

  const handleClear = () => {
    onChange("")
    inputRef.current?.focus()
  }

  const handleSubmit = () => {
    if (value.trim()) {
      setShowSuggestions(false)
      onSubmit()
    }
  }

  const handleBlur = (e: React.FocusEvent) => {
    // Check if the new focus target is within the suggestions list
    if (suggestionsRef.current?.contains(e.relatedTarget as Node)) {
      return
    }
    // Delay hiding to allow click events to fire
    setTimeout(() => setShowSuggestions(false), 150)
  }

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    // Select all text when focusing, but delay slightly to prevent
    // macOS from showing the system context menu for selected text
    const input = e.target
    const initialValue = input.value
    requestAnimationFrame(() => {
      // Only select if the value hasn't changed (user hasn't started typing)
      if (input.value === initialValue) {
        input.select()
      }
    })

    // Prevent iOS from scrolling the page when virtual keyboard opens
    // This works by listening for viewport resize (keyboard open) and resetting scroll
    const resetScroll = () => {
      window.scrollTo(0, 0)
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0
    }

    // Reset scroll immediately and on viewport resize
    resetScroll()

    const viewport = window.visualViewport
    if (viewport) {
      const handleResize = () => resetScroll()
      viewport.addEventListener("resize", handleResize)
      // Clean up after keyboard is likely done animating
      setTimeout(() => {
        viewport.removeEventListener("resize", handleResize)
      }, 500)
    }
  }

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleSubmit()
  }

  return (
    <form onSubmit={handleFormSubmit} className="relative flex gap-2">
      <div className="relative flex-1">
        <Input
          ref={inputRef}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          onFocus={handleFocus}
          placeholder={placeholder}
          disabled={disabled}
          autoFocus
          enterKeyHint="go"
          className={cn(
            "border-white/20 bg-white font-mono text-base focus-visible:border-white/20 focus-visible:ring-0 md:text-sm",
            value && "pr-9",
          )}
        />
        {value && (
          <button
            type="button"
            aria-label="Clear"
            tabIndex={-1}
            onClick={handleClear}
            // Keep focus in the input so the keyboard stays open on mobile
            onMouseDown={e => e.preventDefault()}
            disabled={disabled}
            className="absolute top-1/2 right-1 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <IconX className="size-4" />
          </button>
        )}
        {showSuggestions && (
          <ul
            ref={suggestionsRef}
            className="absolute top-full right-0 left-0 z-50 mt-1 max-h-60 overflow-y-auto rounded-md border bg-white shadow-lg"
            role="listbox"
          >
            {visibleSuggestions.map((entry, index) => (
              <li
                key={entry.id}
                role="option"
                aria-selected={index === selectedIndex}
                className={cn(
                  "flex cursor-pointer items-center gap-2 px-3 py-2 text-sm",
                  index === selectedIndex ? "bg-blue-50" : "hover:bg-gray-50",
                )}
                onClick={() => handleSelectSuggestion(entry)}
                onMouseEnter={() => setSelectedIndex(index)}
              >
                <IconHistory className="h-4 w-4 shrink-0 text-gray-400" />
                <span className="truncate font-mono text-gray-700">{entry.input}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Button
        type="submit"
        aria-label="Translate"
        disabled={disabled || !value.trim() || loading}
        size="icon"
        className={cn(
          "shrink-0 bg-white text-blue-600 hover:bg-blue-50",
          loading && "pointer-events-none",
        )}
      >
        {loading ? (
          <IconLoader2 className="h-5 w-5 animate-spin" />
        ) : (
          <IconArrowRight className="h-5 w-5" />
        )}
      </Button>
    </form>
  )
}

type Props = {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  onEscape?: () => void
  onSelectSuggestion?: (entry: HistoryEntry) => void
  suggestions?: HistoryEntry[]
  placeholder?: string
  disabled?: boolean
  loading?: boolean
}
