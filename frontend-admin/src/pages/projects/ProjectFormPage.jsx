import { useEffect, useState } from 'react'
import {
  createProject, updateProject, getCategories,
  addProjectImage, deleteProjectImage,
} from '../../api/projects'
import { useToast } from '../../components/ui/Toast'
import ImageUploader from '../../components/ui/ImageUploader'
import { STATUS_CHOICES } from '../../utils/constants'

const EMPTY = {
  title: '', slug: '', category: '', status: 'en_cours',
  location: '', client: '', size: '', year: '', description: '',
  is_published: true, order: 1,
}

function slugify(str) {
  return str
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export default function ProjectFormPage({ project, onSaved, onCancel }) {
  const [form, setForm] = useState(project || EMPTY)
  const [cover, setCover] = useState(null)
  const [categories, setCategories] = useState([])
  const [gallery, setGallery] = useState(project?.gallery || [])
  const [newGalleryFile, setNewGalleryFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const toast = useToast()

  useEffect(() => {
    getCategories().then(({ data }) => setCategories(data)).catch(() => {})
  }, [])

  const update = (key, value) => {
    setForm((f) => {
      const next = { ...f, [key]: value }
      if (key === 'title' && (!f.slug || f.slug === slugify(f.title))) {
        next.slug = slugify(value)
      }
      return next
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => {
      if (k === 'category' || k === 'gallery') return
      fd.append(k, v)
    })
    fd.append('category', form.category || categories[0]?.id)

    if (cover) fd.append('cover_image', cover)

    try {
      let saved
      if (project?.id) {
        saved = await updateProject(project.slug, fd)
        toast.show('Réalisation modifiée.', 'success')
      } else {
        saved = await createProject(fd)
        toast.show('Réalisation créée.', 'success')
      }
      onSaved()
    } catch (err) {
      toast.show(JSON.stringify(err.response?.data) || 'Erreur.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleAddGallery = async () => {
    if (!newGalleryFile || !project?.slug) return
    const fd = new FormData()
    fd.append('image', newGalleryFile)
    try {
      const { data } = await addProjectImage(project.slug, fd)
      setGallery([...gallery, data])
      setNewGalleryFile(null)
      toast.show('Image ajoutée à la galerie.', 'success')
    } catch {
      toast.show('Erreur upload galerie.', 'error')
    }
  }

  const handleDeleteGallery = async (imgId) => {
    try {
      await deleteProjectImage(project.slug, imgId)
      setGallery(gallery.filter((g) => g.id !== imgId))
      toast.show('Image supprimée.', 'success')
    } catch {
      toast.show('Erreur suppression image.', 'error')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Titre *</label>
          <input type="text" required value={form.title} onChange={(e) => update('title', e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm" />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Slug *</label>
          <input type="text" required value={form.slug} onChange={(e) => update('slug', e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm font-mono text-xs" />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Catégorie *</label>
          <select required value={form.category} onChange={(e) => update('category', e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm bg-white">
            <option value="">— Choisir —</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Statut *</label>
          <select value={form.status} onChange={(e) => update('status', e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm bg-white">
            {STATUS_CHOICES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Ordre</label>
          <input type="number" min="0" value={form.order} onChange={(e) => update('order', parseInt(e.target.value) || 0)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm" />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Localisation *</label>
          <input type="text" required value={form.location} onChange={(e) => update('location', e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm" />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Client *</label>
          <input type="text" required value={form.client} onChange={(e) => update('client', e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm" />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Dimension *</label>
          <input type="text" required value={form.size} onChange={(e) => update('size', e.target.value)}
            placeholder="6 800 m² SHON"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm" />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Année / Durée *</label>
          <input type="text" required value={form.year} onChange={(e) => update('year', e.target.value)}
            placeholder="2025 (18 mois)"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm" />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">Description *</label>
          <textarea required rows="3" value={form.description} onChange={(e) => update('description', e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm" />
        </div>

        <div className="sm:col-span-2">
          <ImageUploader
            label={project?.cover_image_url ? 'Remplacer la couverture' : 'Image de couverture *'}
            currentUrl={project?.cover_image_url}
            onChange={setCover}
          />
        </div>

        <div className="sm:col-span-2 flex items-center gap-2">
          <input type="checkbox" id="published" checked={form.is_published}
            onChange={(e) => update('is_published', e.target.checked)}
            className="w-4 h-4 accent-amber-500" />
          <label htmlFor="published" className="text-sm font-semibold text-slate-700">
            Publié sur le site
          </label>
        </div>
      </div>

      {/* Galerie — uniquement après création */}
      {project?.id && (
        <div className="border-t border-slate-200 pt-4">
          <label className="block text-xs font-bold uppercase text-slate-700 mb-2">
            Galerie d'images ({gallery.length})
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-3">
            {gallery.map((img) => (
              <div key={img.id} className="relative group rounded-lg overflow-hidden border border-slate-200">
                <img src={img.image_url} alt="" className="w-full h-24 object-cover" />
                <button type="button" onClick={() => handleDeleteGallery(img.id)}
                  className="absolute top-1 right-1 w-7 h-7 rounded-lg bg-red-600 text-white opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-xs">
                  <i className="fa-solid fa-trash" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2 items-center">
            <input type="file" accept="image/*" onChange={(e) => setNewGalleryFile(e.target.files[0])}
              className="text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:font-semibold file:bg-amber-500/15 file:text-amber-700" />
            <button type="button" onClick={handleAddGallery} disabled={!newGalleryFile}
              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold text-xs disabled:opacity-50">
              Ajouter
            </button>
          </div>
        </div>
      )}

      <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
        <button type="button" onClick={onCancel} className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50">
          Annuler
        </button>
        <button type="submit" disabled={loading} className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold text-sm disabled:opacity-60">
          {loading ? 'Enregistrement…' : 'Enregistrer'}
        </button>
      </div>
    </form>
  )
}
