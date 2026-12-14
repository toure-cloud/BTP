import { useRef, useState } from 'react'

export default function ImageUploader({ label = 'Image', currentUrl, onChange, accept = 'image/*' }) {
  const [preview, setPreview] = useState(currentUrl || null)
  const [fileName, setFileName] = useState('')
  const inputRef = useRef()

  const handleFile = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setPreview(URL.createObjectURL(file))
    setFileName(file.name)
    onChange(file)
  }

  return (
    <div>
      <label className="block text-xs font-bold uppercase text-slate-700 mb-1.5">
        {label}
      </label>
      <label className="flex flex-col items-center justify-center w-full p-5 border-2 border-dashed border-slate-300 hover:border-amber-500 rounded-xl bg-slate-50 hover:bg-amber-500/5 transition cursor-pointer">
        {preview ? (
          <img src={preview} alt="aperçu" className="h-32 object-cover rounded-lg mb-2" />
        ) : (
          <i className="fa-solid fa-cloud-arrow-up text-2xl text-amber-500 mb-2" />
        )}
        <span className="text-sm font-semibold text-navy-900">
          {fileName || (preview ? "Changer l'image" : 'Cliquez pour uploader')}
        </span>
        <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={handleFile} />
      </label>
    </div>
  )
}
