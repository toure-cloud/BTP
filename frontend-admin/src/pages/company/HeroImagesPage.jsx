import { useEffect, useState } from 'react'
import {
  getHeroImages, createHeroImage, deleteHeroImage, updateHeroImage,
} from '../../api/company'
import Loader from '../../components/ui/Loader'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { useToast } from '../../components/ui/Toast'
import { validateImageFile } from '../../utils/validators'

export default function HeroImagesPage() {
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [file, setFile] = useState(null)
  const [altText, setAltText] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(null)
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
    fd.append('alt_text', altText || 'Image chantier BTP')
    fd.append('order', images.length + 1)
    fd.append('is_active', true)
    try {
      await createHeroImage(fd)
      toast.show('Image ajoutée.', 'success')
      setFile(null)
      setAltText('')
      load()
    } catch (err) {
      const backendErrors = err.response?.data || {}
      const msg = backendErrors.image?.[0] || 'Erreur lors de l\'upload.'
      toast.show(msg, 'error')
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
      toast.show('Image supprimée.', 'success')
      setConfirmDelete(null)
      load()
    } catch {
      toast.show('Erreur.', 'error')
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display font-extrabold text-3xl text-navy-900 uppercase">
          Carrousel Hero
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Images qui défilent en arrière-plan de la page d'accueil (7 secondes par image).
        </p>
      </div>

      {/* Formulaire d'upload */}
      <form
        onSubmit={handleUpload}
        className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
      >
        <h3 className="font-display font-bold text-lg text-navy-900 uppercase">
          Ajouter une image
        </h3>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
            Fichier image * (JPG/PNG/WEBP, max 5 Mo)
          </label>
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp"
            onChange={(e) => setFile(e.target.files[0])}
            className="w-full text-xs file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:font-semibold file:bg-amber-500/15 file:text-amber-700"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
            Texte alternatif (accessibilité)
          </label>
          <input
            type="text"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="Ex : Chantier immeuble R+7 à Abidjan Plateau"
            maxLength={200}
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

      {/* Liste des images */}
      <div>
        <h3 className="font-display font-bold text-lg text-navy-900 uppercase mb-3">
          Images actuelles ({images.length})
        </h3>

        {loading ? (
          <Loader />
        ) : images.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
            <i className="fa-solid fa-image text-4xl text-slate-300 mb-3" />
            <p className="text-slate-500">
              Aucune image. Les 5 images de secours (Unsplash) seront utilisées en attendant.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {images.map((img, i) => (
              <div
                key={img.id}
                className="relative bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm group"
              >
                <img
                  src={img.image_url}
                  alt={img.alt_text}
                  className="w-full h-32 object-cover"
                />
                <div className="absolute top-2 left-2 px-2 py-1 rounded-lg bg-navy-900/90 text-white text-xs font-bold">
                  #{i + 1}
                </div>
                {!img.is_active && (
                  <div className="absolute top-2 right-2 px-2 py-1 rounded-lg bg-slate-700 text-white text-xs font-bold">
                    Inactif
                  </div>
                )}
                <div className="p-3">
                  <p className="text-xs text-slate-600 line-clamp-2 mb-2 min-h-[2rem]">
                    {img.alt_text || '—'}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => toggleActive(img)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition ${
                        img.is_active
                          ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-700'
                      }`}
                    >
                      {img.is_active ? 'Désactiver' : 'Activer'}
                    </button>
                    <button
                      onClick={() => setConfirmDelete(img)}
                      className="py-1.5 px-3 rounded-lg bg-red-50 hover:bg-red-600 hover:text-white text-red-600 text-xs"
                    >
                      <i className="fa-solid fa-trash" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!confirmDelete}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        title="Supprimer cette image ?"
        message="L'image sera définitivement supprimée du carrousel."
      />
    </div>
  )
}
