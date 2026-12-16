import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { TranslateInput } from "./TranslateInput"
import { HistoryEntry } from "@/types"

const createMockEntry = (id: string, input: string): HistoryEntry => ({
  id,
  input,
  translation: {
    input,
    source: "en",
    results: [
      {
        language: { code: "es", name: "Spanish" },
        meanings: [
          { sense: "greeting", options: [{ text: "Hola", explanation: "Standard greeting" }] },
        ],
      },
    ],
    timestamp: Date.now(),
  },
  createdAt: Date.now(),
})

describe("TranslateInput", () => {
  it("renders an input field", () => {
    render(<TranslateInput value="" onChange={() => {}} onSubmit={() => {}} />)
    expect(screen.getByRole("textbox")).toBeInTheDocument()
  })

  it("renders a submit button", () => {
    render(<TranslateInput value="" onChange={() => {}} onSubmit={() => {}} />)
    expect(screen.getByRole("button", { name: "Translate" })).toBeInTheDocument()
  })

  it("displays placeholder text", () => {
    render(<TranslateInput value="" onChange={() => {}} onSubmit={() => {}} />)
    expect(screen.getByPlaceholderText(/enter text to translate/i)).toBeInTheDocument()
  })

  it("has autofocus by default", () => {
    render(<TranslateInput value="" onChange={() => {}} onSubmit={() => {}} />)
    expect(screen.getByRole("textbox")).toHaveFocus()
  })

  it("selects all text on focus", async () => {
    const user = userEvent.setup()
    render(<TranslateInput value="Hello world" onChange={() => {}} onSubmit={() => {}} />)

    const input = screen.getByRole("textbox") as HTMLInputElement

    // Blur the input first (it has autofocus)
    input.blur()

    // Now focus it again
    await user.click(input)

    // Wait for requestAnimationFrame to complete (selection is delayed to prevent
    // macOS from showing system context menu)
    await new Promise(resolve => requestAnimationFrame(resolve))

    // Check that all text is selected
    expect(input.selectionStart).toBe(0)
    expect(input.selectionEnd).toBe(input.value.length)
  })

  it("displays the current value", () => {
    render(<TranslateInput value="Hello world" onChange={() => {}} onSubmit={() => {}} />)
    expect(screen.getByRole("textbox")).toHaveValue("Hello world")
  })

  it("calls onChange when text is entered", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<TranslateInput value="" onChange={onChange} onSubmit={() => {}} />)

    await user.type(screen.getByRole("textbox"), "Test")
    expect(onChange).toHaveBeenCalledTimes(4)
    expect(onChange).toHaveBeenLastCalledWith("t")
  })

  it("can be disabled", () => {
    render(<TranslateInput value="" onChange={() => {}} onSubmit={() => {}} disabled />)
    expect(screen.getByRole("textbox")).toBeDisabled()
    expect(screen.getByRole("button", { name: "Translate" })).toBeDisabled()
  })

  it("accepts custom placeholder", () => {
    render(
      <TranslateInput
        value=""
        onChange={() => {}}
        onSubmit={() => {}}
        placeholder="Custom placeholder"
      />,
    )
    expect(screen.getByPlaceholderText("Custom placeholder")).toBeInTheDocument()
  })

  it("calls onEscape when Escape key is pressed", async () => {
    const user = userEvent.setup()
    const onEscape = vi.fn()
    render(
      <TranslateInput
        value="Some text"
        onChange={() => {}}
        onSubmit={() => {}}
        onEscape={onEscape}
      />,
    )

    await user.keyboard("{Escape}")
    expect(onEscape).toHaveBeenCalledTimes(1)
  })

  it("clears the input and refocuses it when the clear button is clicked", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<TranslateInput value="Some text" onChange={onChange} onSubmit={() => {}} />)

    await user.click(screen.getByRole("button", { name: "Clear" }))
    expect(onChange).toHaveBeenCalledWith("")
    expect(screen.getByRole("textbox")).toHaveFocus()
  })

  it("hides the clear button when the input is empty", () => {
    render(<TranslateInput value="" onChange={() => {}} onSubmit={() => {}} />)
    expect(screen.queryByRole("button", { name: "Clear" })).not.toBeInTheDocument()
  })

  it("does not crash when Escape is pressed without onEscape handler", async () => {
    const user = userEvent.setup()
    render(<TranslateInput value="Some text" onChange={() => {}} onSubmit={() => {}} />)

    // Should not throw
    await user.keyboard("{Escape}")
  })

  it("calls onSubmit when Enter key is pressed with text", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<TranslateInput value="Hello" onChange={() => {}} onSubmit={onSubmit} />)

    await user.keyboard("{Enter}")
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it("does not call onSubmit when Enter key is pressed with empty text", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<TranslateInput value="" onChange={() => {}} onSubmit={onSubmit} />)

    await user.keyboard("{Enter}")
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("calls onSubmit when submit button is clicked", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<TranslateInput value="Hello" onChange={() => {}} onSubmit={onSubmit} />)

    await user.click(screen.getByRole("button", { name: "Translate" }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it("disables submit button when value is empty", () => {
    render(<TranslateInput value="" onChange={() => {}} onSubmit={() => {}} />)
    expect(screen.getByRole("button", { name: "Translate" })).toBeDisabled()
  })

  it("disables submit button when loading", () => {
    render(<TranslateInput value="Hello" onChange={() => {}} onSubmit={() => {}} loading />)
    expect(screen.getByRole("button", { name: "Translate" })).toBeDisabled()
  })

  it("shows loading spinner in button when loading", () => {
    render(<TranslateInput value="Hello" onChange={() => {}} onSubmit={() => {}} loading />)
    const button = screen.getByRole("button", { name: "Translate" })
    expect(button.querySelector("svg")).toBeInTheDocument()
  })

  it("applies mono font to input field", () => {
    render(<TranslateInput value="" onChange={() => {}} onSubmit={() => {}} />)
    const input = screen.getByRole("textbox")
    expect(input).toHaveClass("font-mono")
  })

  it("removes focus ring from input field", () => {
    render(<TranslateInput value="" onChange={() => {}} onSubmit={() => {}} />)
    const input = screen.getByRole("textbox")
    expect(input).toHaveClass("focus-visible:ring-0")
  })

  it("uses text-base on mobile and text-sm on larger screens to prevent iOS zoom", () => {
    render(<TranslateInput value="" onChange={() => {}} onSubmit={() => {}} />)
    const input = screen.getByRole("textbox")
    // text-base (16px) on mobile prevents iOS auto-zoom on focus
    // md:text-sm (14px) on larger screens for a more compact appearance
    expect(input).toHaveClass("text-base")
    expect(input).toHaveClass("md:text-sm")
  })

  it("wraps input in a form for iOS keyboard submit support", () => {
    render(<TranslateInput value="Hello" onChange={() => {}} onSubmit={() => {}} />)
    const input = screen.getByRole("textbox")
    // Input should be wrapped in a form element
    expect(input.closest("form")).toBeInTheDocument()
  })

  it("sets enterKeyHint to 'go' for iOS keyboard button", () => {
    render(<TranslateInput value="" onChange={() => {}} onSubmit={() => {}} />)
    const input = screen.getByRole("textbox")
    expect(input).toHaveAttribute("enterKeyHint", "go")
  })

  it("calls onSubmit when form is submitted", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<TranslateInput value="Hello" onChange={() => {}} onSubmit={onSubmit} />)

    // Submit the form by clicking the submit button
    const button = screen.getByRole("button", { name: "Translate" })
    await user.click(button)

    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  describe("suggestions", () => {
    it("does not show suggestions when less than 3 characters typed", () => {
      const suggestions = [createMockEntry("1", "Hello world")]
      render(
        <TranslateInput
          value="He"
          onChange={() => {}}
          onSubmit={() => {}}
          suggestions={suggestions}
        />,
      )

      expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
    })

    it("shows suggestions when 3 or more characters match", () => {
      const suggestions = [createMockEntry("1", "Hello world")]
      render(
        <TranslateInput
          value="Hel"
          onChange={() => {}}
          onSubmit={() => {}}
          suggestions={suggestions}
        />,
      )

      expect(screen.getByRole("listbox")).toBeInTheDocument()
      expect(screen.getByText("Hello world")).toBeInTheDocument()
    })

    it("limits suggestions to 5 items", () => {
      const suggestions = [
        createMockEntry("1", "Hello one"),
        createMockEntry("2", "Hello two"),
        createMockEntry("3", "Hello three"),
        createMockEntry("4", "Hello four"),
        createMockEntry("5", "Hello five"),
        createMockEntry("6", "Hello six"),
      ]
      render(
        <TranslateInput
          value="Hel"
          onChange={() => {}}
          onSubmit={() => {}}
          suggestions={suggestions}
        />,
      )

      const options = screen.getAllByRole("option")
      expect(options).toHaveLength(5)
    })

    it("calls onSelectSuggestion when clicking a suggestion", async () => {
      const user = userEvent.setup()
      const onSelectSuggestion = vi.fn()
      const suggestions = [createMockEntry("1", "Hello world")]

      render(
        <TranslateInput
          value="Hel"
          onChange={() => {}}
          onSubmit={() => {}}
          suggestions={suggestions}
          onSelectSuggestion={onSelectSuggestion}
        />,
      )

      await user.click(screen.getByText("Hello world"))
      expect(onSelectSuggestion).toHaveBeenCalledWith(suggestions[0])
    })

    it("navigates suggestions with arrow keys and selects with Enter", async () => {
      const user = userEvent.setup()
      const onSelectSuggestion = vi.fn()
      const suggestions = [createMockEntry("1", "Hello one"), createMockEntry("2", "Hello two")]

      render(
        <TranslateInput
          value="Hel"
          onChange={() => {}}
          onSubmit={() => {}}
          suggestions={suggestions}
          onSelectSuggestion={onSelectSuggestion}
        />,
      )

      // Navigate down to first suggestion
      await user.keyboard("{ArrowDown}")
      // Navigate down to second suggestion
      await user.keyboard("{ArrowDown}")
      // Select with Enter
      await user.keyboard("{Enter}")

      expect(onSelectSuggestion).toHaveBeenCalledWith(suggestions[1])
    })

    it("hides suggestions when Escape is pressed", async () => {
      const user = userEvent.setup()
      const suggestions = [createMockEntry("1", "Hello world")]

      render(
        <TranslateInput
          value="Hel"
          onChange={() => {}}
          onSubmit={() => {}}
          suggestions={suggestions}
        />,
      )

      expect(screen.getByRole("listbox")).toBeInTheDocument()

      await user.keyboard("{Escape}")

      expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
    })
  })
})
