import { useState, useRef } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useToast } from './Toast';

// Normalizes a row from any source (CSV/JSON/Excel) into our post shape.
// Accepts flexible header names since people export differently.
function normalizeRow(row) {
  const get = (...keys) => {
    for (const k of keys) {
      if (row[k] !== undefined && row[k] !== null && row[k] !== '') return row[k];
    }
    return '';
  };

  const tagsRaw = get('tags', 'Tags');
  const tags = Array.isArray(tagsRaw)
    ? tagsRaw
    : String(tagsRaw || '').split(',').map((t) => t.trim()).filter(Boolean);

  return {
    title: String(get('title', 'Title') || '').trim(),
    category: String(get('category', 'Category') || 'image').trim().toLowerCase(),
    badge: String(get('badge', 'Badge') || ''),
    tags,
    prompt: String(get('prompt', 'Prompt', 'prompt_text') || ''),
    image: String(get('image', 'Image', 'image_url', 'imageUrl') || ''),
  };
}

export default function ImportModal({ onClose, onImported }) {
  const [rows, setRows] = useState([]);
  const [fileName, setFileName] = useState('');
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);
  const toast = useToast();

  const handleFile = (file) => {
    if (!file) return;
    setError('');
    setFileName(file.name);
    const ext = file.name.split('.').pop().toLowerCase();

    if (ext === 'csv') {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (result) => {
          const normalized = result.data.map(normalizeRow).filter((r) => r.title);
          setRows(normalized);
        },
        error: () => setError('Failed to parse CSV file.'),
      });
    } else if (ext === 'json') {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target.result);
          const list = Array.isArray(parsed) ? parsed : [parsed];
          const normalized = list.map(normalizeRow).filter((r) => r.title);
          setRows(normalized);
        } catch {
          setError('Invalid JSON file.');
        }
      };
      reader.readAsText(file);
    } else if (ext === 'xlsx' || ext === 'xls') {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const wb = XLSX.read(e.target.result, { type: 'binary' });
          const sheet = wb.Sheets[wb.SheetNames[0]];
          const json = XLSX.utils.sheet_to_json(sheet);
          const normalized = json.map(normalizeRow).filter((r) => r.title);
          setRows(normalized);
        } catch {
          setError('Failed to parse Excel file.');
        }
      };
      reader.readAsBinaryString(file);
    } else {
      setError('Unsupported file type. Use CSV, JSON, or Excel (.xlsx).');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    handleFile(e.dataTransfer.files[0]);
  };

  const handleImport = async () => {
    const valid = rows.filter((r) => r.title && r.image);
    if (valid.length === 0) {
      toast('No valid rows found (need at least title + image)', 'error');
      return;
    }
    setImporting(true);
    try {
      for (let i = 0; i < valid.length; i++) {
        setProgress(`Importing ${i + 1} of ${valid.length}...`);
        await addDoc(collection(db, 'posts'), {
          ...valid[i],
          views: 0,
          createdAt: serverTimestamp(),
        });
      }
      toast(`${valid.length} posts imported!`);
      onImported();
      onClose();
    } catch (err) {
      console.error(err);
      toast('Import failed partway through', 'error');
    } finally {
      setImporting(false);
      setProgress('');
    }
  };

  const validCount = rows.filter((r) => r.title && r.image).length;
  const invalidCount = rows.length - validCount;

  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal} onClick={(e) => e.stopPropagation()}>
        <div style={s.head}>
          <h2 style={s.title}>Import Posts</h2>
          <button onClick={onClose} style={s.closeBtn}>✕</button>
        </div>

        {rows.length === 0 ? (
          <div
            style={s.dropZone}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current.click()}
          >
            <div style={s.dropIcon}>📄</div>
            <p style={s.dropText}>Drag & drop a CSV, JSON, or Excel file here</p>
            <p style={s.dropHint}>or click to browse</p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.json,.xlsx,.xls"
              style={{ display: 'none' }}
              onChange={(e) => handleFile(e.target.files[0])}
            />
          </div>
        ) : (
          <div>
            <div style={s.summary}>
              <span style={s.fileName}>{fileName}</span>
              <span style={s.counts}>
                <strong style={{ color: '#10b981' }}>{validCount} ready</strong>
                {invalidCount > 0 && (
                  <span style={{ color: '#f59e0b' }}> · {invalidCount} skipped (missing title/image)</span>
                )}
              </span>
            </div>

            <div style={s.previewTable}>
              <table style={s.table}>
                <thead>
                  <tr>{['Title', 'Category', 'Image', 'Status'].map((h) => <th key={h} style={s.th}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {rows.slice(0, 8).map((r, i) => (
                    <tr key={i} style={s.tr}>
                      <td style={s.td}>{r.title?.slice(0, 28) || '—'}</td>
                      <td style={s.td}>{r.category || '—'}</td>
                      <td style={s.td}>{r.image ? '✓' : '—'}</td>
                      <td style={s.td}>
                        {r.title && r.image
                          ? <span style={{ color: '#10b981' }}>Ready</span>
                          : <span style={{ color: '#f59e0b' }}>Skip</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length > 8 && <p style={s.moreRows}>+ {rows.length - 8} more rows</p>}
            </div>

            {progress && <p style={s.progress}>{progress}</p>}
            {error && <p style={s.error}>{error}</p>}

            <div style={s.actions}>
              <button onClick={() => setRows([])} style={s.backBtn}>Choose Different File</button>
              <button onClick={handleImport} style={s.importBtn} disabled={importing || validCount === 0}>
                {importing ? 'Importing...' : `Import ${validCount} Posts`}
              </button>
            </div>
          </div>
        )}

        {error && rows.length === 0 && <p style={s.error}>{error}</p>}
      </div>
    </div>
  );
}

const s = {
  overlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { backgroundColor: '#fff', borderRadius: 16, padding: 28, width: '90%', maxWidth: 560, maxHeight: '85vh', overflowY: 'auto' },
  head: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 20, fontWeight: 800, color: '#111827', margin: 0 },
  closeBtn: { background: 'none', border: 'none', fontSize: 18, color: '#9ca3af', cursor: 'pointer' },
  dropZone: { border: '2px dashed #d1d5db', borderRadius: 12, padding: 48, textAlign: 'center', cursor: 'pointer', backgroundColor: '#fafafa' },
  dropIcon: { fontSize: 36, marginBottom: 10 },
  dropText: { color: '#374151', fontSize: 14, fontWeight: 600, margin: '0 0 4px' },
  dropHint: { color: '#9ca3af', fontSize: 13, margin: 0 },
  summary: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, fontSize: 13 },
  fileName: { color: '#374151', fontWeight: 600 },
  counts: { color: '#6b7280', fontSize: 13 },
  previewTable: { border: '1px solid #e5e7eb', borderRadius: 10, overflow: 'hidden', marginBottom: 16 },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 13 },
  th: { textAlign: 'left', color: '#9ca3af', fontSize: 11, fontWeight: 600, padding: '8px 12px', backgroundColor: '#f9fafb' },
  tr: { borderTop: '1px solid #f3f4f6' },
  td: { padding: '8px 12px', color: '#374151' },
  moreRows: { textAlign: 'center', color: '#9ca3af', fontSize: 12, padding: '8px 0 0', margin: 0 },
  progress: { color: '#00D4FF', fontSize: 13, textAlign: 'center', marginBottom: 10 },
  error: { color: '#ef4444', fontSize: 13, textAlign: 'center', marginTop: 10 },
  actions: { display: 'flex', gap: 10, justifyContent: 'flex-end' },
  backBtn: { padding: '10px 16px', borderRadius: 8, border: '1px solid #e5e7eb', backgroundColor: '#fff', color: '#6b7280', fontSize: 13, fontWeight: 600, cursor: 'pointer' },
  importBtn: { padding: '10px 20px', borderRadius: 8, border: 'none', backgroundColor: '#00D4FF', color: '#0B0B0B', fontSize: 13, fontWeight: 800, cursor: 'pointer' },
};