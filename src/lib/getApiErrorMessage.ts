import Anthropic from "@anthropic-ai/sdk"

/**
 * Returns the human-readable message from an API error response. The SDK's own message
 * prefixes it with the status code and the raw JSON body, which isn't fit to show people.
 */
export const getApiErrorMessage = (error: InstanceType<typeof Anthropic.APIError>): string => {
  const body = error.error as { error?: { message?: unknown } } | undefined
  const message = body?.error?.message
  return typeof message === "string" ? message : error.message
}
