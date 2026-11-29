import { useCallback, useEffect, useState } from 'react'
import { ImagePlus, LoaderCircle, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react'
import axiosInstance from '../utils/axiosInstance'

const targetPages = [
  { value: '/products', label: 'All Products' },
  { value: '/products?deals=true', label: 'Hot Deals' },
  { value: '/products?sort=newest', label: 'New Arrivals' },
  { value: '/products?sort=best-selling', label: 'Best Sellers' },
]
const supportedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])
const inputClassName = 'mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100'

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback

function BannerEditor({ banner, saving, onCancel, onSave }) {
  const [form, setForm] = useState(() => ({
    badge: banner?.badge || '',
    title: banner?.title || '',
    subtitle: banner?.subtitle || '',
    imageUrl: banner?.imageUrl || '',
    ctaText: banner?.ctaText || 'Shop Now',
    ctaLink: banner?.ctaLink || '/products',
    order: banner?.order ?? 0,
    isActive: banner?.isActive ?? true,
  }))
  const [imageUploading, setImageUploading] = useState(false)
  const [imageUploadError, setImageUploadError] = useState('')
  const [uploadPreview, setUploadPreview] = useState('')
  const targetPage = targetPages.some(({ value }) => value === form.ctaLink)
    ? form.ctaLink
    : 'custom'

  useEffect(() => {
    if (!uploadPreview) return undefined
    return () => URL.revokeObjectURL(uploadPreview)
  }, [uploadPreview])

  const setField = (event) => {
    const { name, value, type, checked } = event.target
    if (name === 'imageUrl') {
      setUploadPreview('')
      setImageUploadError('')
    }
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleTargetPageChange = (event) => {
    const value = event.target.value
    setForm((current) => ({
      ...current,
      ctaLink: value === 'custom'
        ? (targetPages.some((option) => option.value === current.ctaLink) ? '' : current.ctaLink)
        : value,
    }))
  }

  const handleImageUpload = async (event) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    setImageUploadError('')
    if (!supportedImageTypes.has(file.type)) {
      setImageUploadError('Choose a JPEG, PNG, or WebP image.')
      input.value = ''
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageUploadError('Image must be 5 MB or smaller.')
      input.value = ''
      return
    }

    setUploadPreview(URL.createObjectURL(file))
    setImageUploading(true)
    const formData = new FormData()
    formData.append('image', file)

    try {
      const response = await axiosInstance.post('/products/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const imageUrl = response.data?.data?.url
      if (!imageUrl) {
        throw new Error('Image upload response did not contain a URL.')
      }

      setForm((current) => ({ ...current, imageUrl }))
      setUploadPreview('')
    } catch (error) {
      setUploadPreview('')
      setImageUploadError(getErrorMessage(error, 'Image upload failed. Please try again.'))
    } finally {
      setImageUploading(false)
      input.value = ''
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (imageUploading) return
    onSave({
      badge: form.badge.trim(),
      title: form.title.trim(),
      subtitle: form.subtitle.trim(),
      imageUrl: form.imageUrl.trim(),
      ctaText: form.ctaText.trim() || 'Shop Now',
      ctaLink: form.ctaLink.trim() || '/products',
      order: Number(form.order),
      isActive: form.isActive,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-slate-900">{banner ? 'Edit hero banner' : 'Create a hero banner'}</h2>
        <p className="mt-1 text-sm text-slate-500">Choose the image and message customers see at the top of your storefront.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          Title
          <input name="title" value={form.title} onChange={setField} required maxLength={160} className={inputClassName} />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Badge
          <input name="badge" value={form.badge} onChange={setField} maxLength={60} placeholder="e.g. Summer collection" className={inputClassName} />
        </label>
        <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
          Subtitle
          <textarea name="subtitle" value={form.subtitle} onChange={setField} rows="2" maxLength={300} className={`${inputClassName} resize-y`} />
        </label>
        <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
          Image URL
          <input name="imageUrl" type="url" value={form.imageUrl} onChange={setField} required className={inputClassName} />
        </label>
        <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
          Upload banner photo
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageUpload}
            disabled={saving || imageUploading}
            className={`${inputClassName} cursor-pointer px-2 py-2 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-blue-700 hover:file:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-60`}
          />
        </label>
        <div className="flex items-center gap-4 sm:col-span-2">
          {uploadPreview || form.imageUrl ? (
            <img
              src={uploadPreview || form.imageUrl}
              alt="Hero banner preview"
              className="h-24 w-40 rounded-xl border border-slate-200 bg-slate-50 object-cover"
            />
          ) : (
            <div className="flex h-24 w-40 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-400">
              <ImagePlus size={25} aria-hidden="true" />
            </div>
          )}
          <div className="text-xs text-slate-500">
            <p>JPEG, PNG, or WebP · Max 5 MB.</p>
            {imageUploading && (
              <p role="status" className="mt-2 inline-flex items-center gap-1.5 font-medium text-blue-700">
                <LoaderCircle size={14} className="animate-spin" aria-hidden="true" />
                Uploading photo...
              </p>
            )}
            {imageUploadError && <p role="alert" className="mt-2 text-sm text-rose-700">{imageUploadError}</p>}
          </div>
        </div>
        <label className="block text-sm font-medium text-slate-700">
          Button text
          <input name="ctaText" value={form.ctaText} onChange={setField} maxLength={40} className={inputClassName} />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Target page
          <select value={targetPage} onChange={handleTargetPageChange} className={inputClassName}>
            {targetPages.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            <option value="custom">Custom path</option>
          </select>
        </label>
        {targetPage === 'custom' && (
          <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
            Custom path
            <input
              value={form.ctaLink}
              onChange={(event) => setForm((current) => ({ ...current, ctaLink: event.target.value }))}
              placeholder="/products?category=..."
              required
              className={inputClassName}
            />
          </label>
        )}
        <label className="block text-sm font-medium text-slate-700">
          Display order
          <input name="order" type="number" step="1" value={form.order} onChange={setField} className={inputClassName} />
        </label>
        <label className="flex cursor-pointer items-center gap-2 self-end pb-3 text-sm font-medium text-slate-700">
          <input name="isActive" type="checkbox" checked={form.isActive} onChange={setField} className="size-4 accent-blue-600" />
          Active on storefront
        </label>
      </div>

      <div className="mt-5 flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} disabled={saving || imageUploading} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
          Cancel
        </button>
        <button type="submit" disabled={saving || imageUploading} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
          {saving && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />}
          {saving ? 'Saving...' : banner ? 'Save changes' : 'Create banner'}
        </button>
      </div>
    </form>
  )
}

function HeroBannersManager() {
  const [banners, setBanners] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [mutatingBannerId, setMutatingBannerId] = useState('')
  const [error, setError] = useState('')
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const [editingBanner, setEditingBanner] = useState(null)

  const loadBanners = useCallback(async () => {
    try {
      const response = await axiosInstance.get('/banners/admin')
      const bannerItems = response.data?.data?.banners
      if (!Array.isArray(bannerItems)) {
        throw new Error('Invalid banner response')
      }
      setError('')
      setBanners(bannerItems)
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Unable to load banners.'))
    } finally {
      setLoading(false)
    }
  }, [])

  const refreshBanners = async () => {
    setLoading(true)
    await loadBanners()
  }

  useEffect(() => {
    let active = true

    axiosInstance.get('/banners/admin')
      .then((response) => {
        const bannerItems = response.data?.data?.banners
        if (!Array.isArray(bannerItems)) {
          throw new Error('Invalid banner response')
        }
        if (active) {
          setBanners(bannerItems)
          setError('')
        }
      })
      .catch((loadError) => {
        if (active) setError(getErrorMessage(loadError, 'Unable to load banners.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const openNewBannerForm = () => {
    setEditingBanner(null)
    setIsEditorOpen(true)
    setError('')
  }

  const openEditBannerForm = (banner) => {
    setEditingBanner(banner)
    setIsEditorOpen(true)
    setError('')
  }

  const closeEditor = () => {
    setIsEditorOpen(false)
    setEditingBanner(null)
  }

  const handleSaveBanner = async (bannerData) => {
    setSaving(true)
    setError('')
    try {
      const response = editingBanner
        ? await axiosInstance.put(`/banners/${encodeURIComponent(editingBanner._id)}`, bannerData)
        : await axiosInstance.post('/banners', bannerData)
      if (!response.data?.data?.banner) {
        throw new Error('Invalid banner save response')
      }
      closeEditor()
      await refreshBanners()
    } catch (saveError) {
      setError(getErrorMessage(saveError, 'Unable to save banner.'))
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (banner) => {
    setMutatingBannerId(banner._id)
    setError('')
    try {
      await axiosInstance.put(`/banners/${encodeURIComponent(banner._id)}`, {
        isActive: !banner.isActive,
      })
      await refreshBanners()
    } catch (toggleError) {
      setError(getErrorMessage(toggleError, 'Unable to update banner status.'))
    } finally {
      setMutatingBannerId('')
    }
  }

  const handleDeleteBanner = async (banner) => {
    if (!window.confirm(`Delete "${banner.title}"? This action cannot be undone.`)) return
    setMutatingBannerId(banner._id)
    setError('')
    try {
      await axiosInstance.delete(`/banners/${encodeURIComponent(banner._id)}`)
      await refreshBanners()
    } catch (deleteError) {
      setError(getErrorMessage(deleteError, 'Unable to delete banner.'))
    } finally {
      setMutatingBannerId('')
    }
  }

  return (
    <section aria-label="Hero banner management">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Hero banners</h2>
          <p className="mt-1 text-sm text-slate-500">Manage the promotions and images shown on your storefront.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={refreshBanners} disabled={loading || saving || Boolean(mutatingBannerId)} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} aria-hidden="true" />
            Refresh
          </button>
          <button type="button" onClick={openNewBannerForm} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-50">
            <Plus size={17} aria-hidden="true" />
            Add banner
          </button>
        </div>
      </div>

      {error && <p role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      {isEditorOpen && (
        <BannerEditor
          key={editingBanner?._id || 'new-banner'}
          banner={editingBanner}
          saving={saving}
          onCancel={closeEditor}
          onSave={handleSaveBanner}
        />
      )}

      {loading && banners.length === 0 ? (
        <div role="status" className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-14 text-sm text-slate-500">
          <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
          Loading banners...
        </div>
      ) : banners.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {banners.map((banner) => {
            const mutating = mutatingBannerId === banner._id
            return (
              <article key={banner._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="relative aspect-[16/8] bg-slate-100">
                  <img src={banner.imageUrl} alt="" className="size-full object-cover" />
                  <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-bold ${banner.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>
                    {banner.isActive ? 'Active' : 'Hidden'}
                  </span>
                  <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-slate-700">
                    Order {banner.order}
                  </span>
                </div>
                <div className="p-4">
                  {banner.badge && <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700">{banner.badge}</p>}
                  <h3 className="mt-1 line-clamp-1 font-bold text-slate-900">{banner.title}</h3>
                  {banner.subtitle && <p className="mt-1 line-clamp-2 text-sm text-slate-500">{banner.subtitle}</p>}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={banner.isActive}
                      aria-label={`${banner.isActive ? 'Hide' : 'Show'} ${banner.title}`}
                      onClick={() => handleToggleActive(banner)}
                      disabled={Boolean(mutatingBannerId) || saving}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 disabled:opacity-50"
                    >
                      <span className={`relative h-5 w-9 rounded-full transition ${banner.isActive ? 'bg-blue-600' : 'bg-slate-300'}`}>
                        <span className={`absolute top-0.5 size-4 rounded-full bg-white shadow-sm transition ${banner.isActive ? 'left-[18px]' : 'left-0.5'}`} />
                      </span>
                      {mutating ? 'Updating...' : banner.isActive ? 'Visible' : 'Hidden'}
                    </button>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => openEditBannerForm(banner)} disabled={Boolean(mutatingBannerId) || saving} aria-label={`Edit ${banner.title}`} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50">
                        <Pencil size={14} aria-hidden="true" />
                        Edit
                      </button>
                      <button type="button" onClick={() => handleDeleteBanner(banner)} disabled={Boolean(mutatingBannerId) || saving} aria-label={`Delete ${banner.title}`} className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50">
                        {mutating ? <LoaderCircle size={14} className="animate-spin" aria-hidden="true" /> : <Trash2 size={14} aria-hidden="true" />}
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <ImagePlus size={30} className="mx-auto text-slate-300" aria-hidden="true" />
          <h3 className="mt-4 font-bold text-slate-900">No hero banners yet</h3>
          <p className="mt-1 text-sm text-slate-500">Add a banner to feature a promotion on the storefront.</p>
          <button type="button" onClick={openNewBannerForm} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700">
            <Plus size={16} aria-hidden="true" />
            Add banner
          </button>
        </div>
      )}
    </section>
  )
}

export default HeroBannersManager
