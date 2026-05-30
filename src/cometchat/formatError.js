/** Turn CometChat / SDK errors into text safe to show in the UI. */
export function formatError(error) {
  if (!error) return 'Something went wrong.'
  if (typeof error === 'string') return error
  if (error instanceof Error) return error.message || String(error)
  if (typeof error.message === 'string' && error.message) return error.message
  if (typeof error.getMessage === 'function') {
    const message = error.getMessage()
    if (message) return String(message)
  }
  if (error.code != null && error.message) {
    return `${error.code}: ${error.message}`
  }
  try {
    const json = JSON.stringify(error)
    if (json && json !== '{}') return json
  } catch {
    // ignore
  }
  return 'Something went wrong. Check your CometChat credentials and try again.'
}
