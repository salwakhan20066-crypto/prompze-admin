import { useState, useRef } from 'react';
import { CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET } from '../firebase';

export default function ImageUpload({ value, onChange }) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  const upload = async (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, { method: 'POST', body: fd });
      const data = await res.json();
      onChange(data.secure_url);
    } catch (e) {
      console.error(e);
    } finally {
      setUploading(false);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    upload(file);
  };

  return (
    <div>
      <div
        style={{ ...s.zone, ...(dragging ? s.zoneDrag : {}), ...(value ? s.zoneHasImg : {}) }}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => !uploading && inputRef.current.click()}
      >
        {uploading ? (
          <span style={s.hint}>Uploading...</span>
        ) : value ? (
          <img src={value} alt="preview" style={s.preview} />
        ) : (
          <div style={s.placeholder}>
            <div style={s.uploadIcon}>📁</div>
            <span style={s.hint}>Drag & drop image here, or click to browse</span>
          </div>
        )}
      </div>
      {value && !uploading && (
        <button type="button" onClick={() => onChange('')} style={s.removeBtn}>Remove image</button>
      )}
      <input ref={inputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => upload(e.target.files[0])} />
    </div>
  );
}

const s = {
  zone: { border: '2px dashed #d1d5db', borderRadius: 12, padding: 32, textAlign: 'center', cursor: 'pointer', backgroundColor: '#fafafa', transition: 'all 0.2s', minHeight: 160, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  zoneDrag: { borderColor: '#00D4FF', backgroundColor: '#00D4FF08' },
  zoneHasImg: { padding: 8, border: '2px solid #e5e7eb' },
  placeholder: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 },
  uploadIcon: { fontSize: 32 },
  hint: { color: '#70747b', fontSize: 13, fontWeight: 500 },
  preview: { width: '100%', maxHeight: 240, objectFit: 'cover', borderRadius: 8 },
  removeBtn: { marginTop: 8, backgroundColor: 'transparent', border: 'none', color: '#ef4444', fontSize: 13, fontWeight: 600, cursor: 'pointer' },
};