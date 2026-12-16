import { useEffect, useState } from 'react'
import {
  getHeroImages, createHeroImage, deleteHeroImage, updateHeroImage,
} from '../../api/company'
import Loader from '../../components/ui/Loader'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { useToast } from '../../components/ui/Toast'
import { validateImageFile } from '../../utils/validators'

const EMPTY_FORM = {
  alt_text: '',
  badge: '',
  title: '',
  highlight: '',
  title_end: '',
  description: '',
}

export default function HeroImagesPage() {
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [file, setFile] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [editing, setEditing] = useState(null) // objet en cours d'édition (modal)
  const toast = useToast()

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await getHeroImages()
      setImages(data)
    } catch {
      toast.show('Erreur de chargement.', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const updateField = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!file) {
      toast.show('Sélectionnez une image.', 'error')
      return
    }
    const err = validateImageFile(file)
    if (err) {
      toast.show(err, 'error')
      return
    }
    setUploading(true)
    const fd = new FormData()
    fd.append('image', file)
    fd.append('alt_text', form.alt_text || 'Slide carrousel')
    fd.append('badge', form.badge || '')
    fd.append('title', form.title || '')
    fd.append('highlight', form.highlight || '')
    fd.append('title_end', form.title_end || '')
    fd.append('description', form.description || '')
    fd.append('order', images.length + 1)
    fd.append('is_active', true)
    try {
      await createHeroImage(fd)
      toast.show('Slide ajoutée.', 'success')
      setFile(null)
      setForm(EMPTY_FORM)
      setErrors({})
      load()
    } catch (err) {
      const backendErrors = err.response?.data || {}
      const mapped = {}
      Object.entries(backendErrors).forEach(([k, v]) => {
        mapped[k] = Array.isArray(v) ? v[0] : v
      })
      setErrors(mapped)
      toast.show(mapped.image || "Erreur lors de l'upload.", 'error')
    } finally {
      setUploading(false)
    }
  }

  const toggleActive = async (img) => {
    try {
      await updateHeroImage(img.id, { is_active: !img.is_active })
      load()
    } catch {
      toast.show('Erreur.', 'error')
    }
  }

  const handleDelete = async () => {
    try {
      await deleteHeroImage(confirmDelete.id)
      toast.show('Slide supprimée.', 'success')
      setConfirmDelete(null)
      load()
    } catch {
      toast.show('Erreur.', 'error')
    }
  }

  const handleSaveEdit = async () => {
    if (!editing) return
    try {
      await updateHeroImage(editing.id, {
        alt_text: editing.alt_text,
        badge: editing.badge,
        title: editing.title,
        highlight: editing.highlight,
        title_end: editing.title_end,
        description: editing.description,
        order: editing.order,
      })
      toast.show('Slide modifiée.', 'success')
      setEditing(null)
      load()
    } catch {
      toast.show('Erreur lors de la modification.', 'error')
    }
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="font-display font-extrabold text-3xl text-navy-900 uppercase">
          Carrousel Hero
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Images et textes des slides qui défilent sur la page d'accueil (7 secondes par slide).
        </p>
      </div>

      {/* Formulaire d'upload */}
      <form
        onSubmit={handleUpload}
        className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
      >
        <h3 className="font-display font-bold text-lg text-navy-900 uppercase">
          Ajouter une slide
        </h3>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
            Image de fond * (JPG/PNG/WEBP, max 5 Mo)
          </label>
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp"
            onChange={(e) => setFile(e.target.files[0])}
            className="w-full text-xs file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:font-semibold file:bg-amber-500/15 file:text-amber-700"
          />
          {errors.image && <p className="text-xs text-red-600 mt-1">⚠ {errors.image}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field
            label="Texte alternatif (accessibilité)"
            value={form.alt_text}
            onChange={(v) => updateField('alt_text', v)}
            placeholder="Chantier d'immeuble R+7 à Abidjan"
          />
          <Field
            label="Badge (au-dessus du titre)"
            value={form.badge}
            onChange={(v) => updateField('badge', v)}
            placeholder="Bâtiment • Génie Civil • VRD"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field
            label="Début du titre"
            value={form.title}
            onChange={(v) => updateField('title', v)}
            placeholder="Bâtir durablement les"
          />
          <Field
            label="Mot-clé (en ambre)"
            value={form.highlight}
            onChange={(v) => updateField('highlight', v)}
            placeholder="infrastructures"
          />
          <Field
            label="Fin du titre"
            value={form.title_end}
            onChange={(v) => updateField('title_end', v)}
            placeholder="de demain."
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
            Description
          </label>
          <textarea
            rows="3"
            value={form.description}
            onChange={(e) => updateField('description', e.target.value)}
            placeholder="Texte descriptif affiché sous le titre..."
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={uploading || !file}
          className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold text-sm disabled:opacity-60"
        >
          {uploading ? 'Upload…' : 'Ajouter au carrousel'}
        </button>
      </form>

      {/* Liste des slides */}
      <div>
        <h3 className="font-display font-bold text-lg text-navy-900 uppercase mb-3">
          Slides actuelles ({images.length})
        </h3>

        {loading ? (
          <Loader />
        ) : images.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
            <i className="fa-solid fa-image text-4xl text-slate-300 mb-3" />
            <p className="text-slate-500">
              Aucune slide. Les 5 slides par défaut (Unsplash) seront utilisées en attendant.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {images.map((img, i) => (
              <div
                key={img.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-0">
                  {/* Aperçu image */}
                  <div className="relative h-40 md:h-auto bg-slate-900">
                    <img
                      src={img.image_url}
                      alt={img.alt_text}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2 px-2 py-1 rounded-lg bg-navy-900/90 text-white text-xs font-bold">
                      #{i + 1}
                    </div>
                    {!img.is_active && (
                      <div className="absolute top-2 right-2 px-2 py-1 rounded-lg bg-slate-700 text-white text-xs font-bold">
                        Inactif
                      </div>
                    )}
                  </div>

                  {/* Infos */}
                  <div className="md:col-span-2 p-4">
                    <div className="mb-2">
                      <span className="text-xs font-bold uppercase text-amber-600">Badge</span>
                      <p className="text-sm text-slate-700">{img.badge || '—'}</p>
                    </div>
                    <div className="mb-2">
                      <span className="text-xs font-bold uppercase text-amber-600">Titre</span>
                      <p className="text-base font-display font-bold text-navy-900">
                        {img.title || '—'}{' '}
                        {img.highlight && <span className="text-amber-500">{img.highlight}</span>}{' '}
                        {img.title_end || ''}
                      </p>
                    </div>
                    {img.description && (
                      <p className="text-xs text-slate-500 line-clamp-2 mb-3">
                        {img.description}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setEditing({ ...img })}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-navy-900 hover:text-white text-xs font-semibold"
                      >
                        <i className="fa-solid fa-pen mr-1" /> Éditer
                      </button>
                      <button
                        onClick={() => toggleActive(img)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                          img.is_active
                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-700'
                        }`}
                      >
                        {img.is_active ? 'Désactiver' : 'Activer'}
                      </button>
                      <button
                        onClick={() => setConfirmDelete(img)}
                        className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-600 hover:text-white text-red-600 text-xs"
                      >
                        <i className="fa-solid fa-trash" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal édition */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/70 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full my-8 shadow-2xl border border-slate-200">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-display font-bold text-xl text-navy-900 uppercase">
                Éditer la slide
              </h3>
              <button
                onClick={() => setEditing(null)}
                className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center"
              >
                <i className="fa-solid fa-xmark" />
              </button>
            </div>
            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                  Image
                </label>
                <img
                  src={editing.image_url}
                  alt=""
                  className="w-full h-32 object-cover rounded-xl"
                />
                <p className="text-xs text-slate-400 mt-1">
                  Pour changer l'image, supprimez cette slide et créez-en une nouvelle.
                </p>
              </div>

              <Field
                label="Texte alternatif"
                value={editing.alt_text || ''}
                onChange={(v) => setEditing({ ...editing, alt_text: v })}
              />
              <Field
                label="Badge"
                value={editing.badge || ''}
                onChange={(v) => setEditing({ ...editing, badge: v })}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Field
                  label="Début titre"
                  value={editing.title || ''}
                  onChange={(v) => setEditing({ ...editing, title: v })}
                />
                <Field
                  label="Mot-clé (ambre)"
                  value={editing.highlight || ''}
                  onChange={(v) => setEditing({ ...editing, highlight: v })}
                />
                <Field
                  label="Fin titre"
                  value={editing.title_end || ''}
                  onChange={(v) => setEditing({ ...editing, title_end: v })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
                  Description
                </label>
                <textarea
                  rows="3"
                  value={editing.description || ''}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm"
                />
              </div>
              <Field
                label="Ordre"
                type="number"
                value={editing.order || 0}
                onChange={(v) => setEditing({ ...editing, order: parseInt(v) || 0 })}
              />

              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => setEditing(null)}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                >
                  Annuler
                </button>
                <button
                  onClick={handleSaveEdit}
                  className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-navy-900 font-bold text-sm"
                >
                  Enregistrer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmDelete}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        title="Supprimer cette slide ?"
        message="L'image et ses textes seront définitivement supprimés du carrousel."
      />
    </div>
  )
}

function Field({ label, value, onChange, placeholder, type = 'text' }) {
  return (
    <div>
      <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 outline-none text-sm"
      />
    </div>
  )
}
