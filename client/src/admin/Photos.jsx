import { useRef, useState } from 'react';
import { ArrowLeft, Trash2, Upload } from 'lucide-react';
import { api } from '../lib/api.js';
import { Note, Photo } from '../components/ui.jsx';

// Phone photos are huge: shrink them here so uploads are quick. Types the browser cannot read go up as they are.
async function shrink(file) {
  try { const im = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 1920 / Math.max(im.width, im.height)); if (k === 1 && file.size < 1.5e6) return file; const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.86)); return b ? new File([b], 'photo.jpg', { type: 'image/jpeg' }) : file; } catch { return file; }
}
export default function Photos({ images, onChange, max = 12, label = 'Photos', hint }) {
  const pick = useRef(), [link, setLink] = useState(''), [state, set] = useState({});
  async function upload(list) {
    const files = [...list].slice(0, max - images.length); if (!files.length) return; let all = images; set({ busy: `Uploading ${files.length} photo${files.length > 1 ? 's' : ''}` });
    try { for (const f of files) { const body = new FormData(); body.append('images', await shrink(f)); all = [...all, ...(await api('/bikes/images', { method: 'POST', body })).images]; onChange(all); } set({}); } catch (e) { set({ error: e.message }); }
  }
  const add = () => { if (!/^https:\/\/\S+$/.test(link.trim())) return set({ error: 'A photo link must start with https://' }); onChange([...images, { url: link.trim(), publicId: '', credit: '' }]); setLink(''); set({}); };
  return <div><p className="mb-1.5 text-sm font-medium">{label}</p>{hint && <p className="mb-3 text-sm text-mute">{hint}</p>}
    <div className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-4">{images.map((im, i) => <div key={im.url + i} className="relative overflow-hidden rounded-lg border border-line"><Photo src={im.url} alt={`Photo ${i + 1}`} className="aspect-[4/3] w-full" /><div className="flex justify-between bg-raise p-1"><button type="button" disabled={!i} className="p-2 hover:text-ember" aria-label={`Move photo ${i + 1} forward`} onClick={() => { const l = [...images]; [l[i - 1], l[i]] = [l[i], l[i - 1]]; onChange(l); }}><ArrowLeft className="size-4" /></button>{!i && <span className="self-center text-xs text-mute">Main</span>}<button type="button" className="p-2 hover:text-red-300" aria-label={`Remove photo ${i + 1}`} onClick={() => onChange(images.filter((_, j) => j !== i))}><Trash2 className="size-4" /></button></div></div>)}
      {images.length < max && <button type="button" disabled={!!state.busy} onClick={() => pick.current.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); upload(e.dataTransfer.files); }} className="grid min-h-32 place-content-center justify-items-center gap-2 rounded-lg border-2 border-dashed border-zinc-600 p-3 text-center text-sm text-zinc-300 hover:border-hot"><Upload className="size-5 text-hot" />{state.busy || 'Upload photos'}</button>}</div>
    <input ref={pick} type="file" accept="image/*,.heic,.heif" multiple hidden data-photos onChange={(e) => { upload(e.target.files); e.target.value = ''; }} />
    {images.length < max && <div className="flex gap-2"><input className="field" aria-label="Photo link" placeholder="Or paste a photo link (https://...)" value={link} onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} /><button type="button" className="btn btn-line" disabled={!link} onClick={add}>Add link</button></div>}<div className="mt-3 empty:hidden"><Note error={state.error} /></div></div>;
}
