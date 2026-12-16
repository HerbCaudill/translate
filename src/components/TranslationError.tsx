import { IconAlertCircle, IconRefresh } from "@tabler/icons-react"
import { Button } from "@/components/ui/button"

/** Shows a failed translation in the results area, where it stays until the next attempt */
export const TranslationError = ({ message, onRetry }: Props) => {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-4 sm:px-6">
      <div role="alert" className="flex gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
        <IconAlertCircle className="mt-0.5 size-5 shrink-0 text-red-600" />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-3">
          <div className="flex flex-col gap-1">
            <p className="text-sm font-semibold text-red-900">Translation failed</p>
            <p className="text-sm break-words text-red-800">{message}</p>
          </div>
          <Button variant="outline" size="sm" onClick={onRetry} className="gap-1.5 bg-white">
            <IconRefresh className="size-4" />
            Retry
          </Button>
        </div>
      </div>
    </div>
  )
}

type Props = {
  message: string
  onRetry: () => void
}
