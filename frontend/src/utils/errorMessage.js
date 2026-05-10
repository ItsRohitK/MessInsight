export function getErrorMessage(error, fallback = 'Something went wrong') {
  const data = error?.response?.data
  if (!data) return error?.message || fallback
  if (typeof data === 'string') return data
  if (data.message) return data.message
  if (data.error) return typeof data.error === 'string' ? data.error : fallback
  return fallback
}
