export function normalizeCategoryName(value) {
  return String(value || '')
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
}

export function deduplicateCategories(categories) {
  const seenIds = new Set()
  const seenNames = new Set()

  return categories.filter((category) => {
    const id = category?._id ? String(category._id) : ''
    const name = normalizeCategoryName(category?.name)

    if ((id && seenIds.has(id)) || (name && seenNames.has(name))) return false
    if (id) seenIds.add(id)
    if (name) seenNames.add(name)
    return true
  })
}
