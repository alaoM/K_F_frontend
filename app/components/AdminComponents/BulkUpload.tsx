'use client';

import React, { useState } from 'react';
import { X, Upload, FileText, AlertCircle, CheckCircle2, Download } from 'lucide-react';
import { toast } from 'react-toastify';
import { useApi } from '@/hooks/useApi';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryKeys';

interface BulkUploadProps {
  onClose: () => void;
  onSuccess: () => void;
}

/**
 * Parses a standard RFC-4180 CSV string into an array of product objects.
 */
function parseCsvToProducts(csvText: string): Record<string, any>[] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      currentRow.push(currentField.trim());
      currentField = '';
    } else if (ch === '\n' || (ch === '\r' && next === '\n')) {
      if (ch === '\r') i++;
      currentRow.push(currentField.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = '';
    } else if (ch !== '\r') {
      currentField += ch;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((cell) => cell.length > 0)) {
      rows.push(currentRow);
    }
  }

  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((cols) => {
    const item: Record<string, any> = {};
    headers.forEach((header, idx) => {
      const val = cols[idx] ?? '';
      if (!val) return;
      if (header === 'price' || header === 'stock') {
        item[header] = Number(val);
      } else if (header === 'otherImages') {
        item[header] = val.split('|').map((s) => s.trim()).filter(Boolean);
      } else {
        item[header] = val;
      }
    });
    return item;
  });
}

const BulkUpload: React.FC<BulkUploadProps> = ({ onClose, onSuccess }) => {
  const fetcher = useApi();
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [previewData, setPreviewData] = useState<any[] | null>(null);
  const [uploadErrors, setUploadErrors] = useState<{ title?: string; error: string }[]>([]);

  const uploadMutation = useMutation({
    mutationFn: async (data: any[]) => {
      return await fetcher('/api/products/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    },
    onSuccess: (res: any) => {
      if (res?.successCount > 0) {
        toast.success(`Successfully uploaded ${res.successCount} product(s)!`);
        if (res.errorCount > 0) {
          toast.warning(`${res.errorCount} product(s) failed to upload.`);
          setUploadErrors(res.errors || []);
        } else {
          queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
          onSuccess();
          onClose();
          return;
        }
        queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
        onSuccess();
      } else {
        setUploadErrors(res?.errors || [{ error: 'No products were created. Verify category IDs and required fields.' }]);
        toast.error('Failed to upload products. Check file fields and category IDs.');
      }
    },
    onError: (err: any) => {
      toast.error(err.message || 'Upload failed');
    },
  });

  const isUploading = uploadMutation.isPending;

  const handleDownloadSample = (format: 'csv' | 'json') => {
    let content = '';
    let mime = 'text/csv';
    let filename = 'bulk-products-template.csv';

    if (format === 'csv') {
      content = [
        'title,description,price,stock,categoryId,primaryImage,status',
        '"Ankara Classic Dress","Hand-crafted Nigerian Ankara dress",25000,15,"YOUR_CATEGORY_UUID","https://images.unsplash.com/photo-1523381235208-2592a89034d8?w=800","published"',
      ].join('\n');
    } else {
      mime = 'application/json';
      filename = 'bulk-products-template.json';
      content = JSON.stringify(
        [
          {
            title: 'Ankara Classic Dress',
            description: 'Hand-crafted Nigerian Ankara dress',
            price: 25000,
            stock: 15,
            categoryId: 'YOUR_CATEGORY_UUID',
            primaryImage: 'https://images.unsplash.com/photo-1523381235208-2592a89034d8?w=800',
            status: 'published',
          },
        ],
        null,
        2
      );
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const lowerName = selectedFile.name.toLowerCase();
    const isJson = selectedFile.type === 'application/json' || lowerName.endsWith('.json');
    const isCsv = selectedFile.type === 'text/csv' || lowerName.endsWith('.csv');

    if (!isJson && !isCsv) {
      toast.error('Please upload a .CSV or .JSON file');
      return;
    }

    setFile(selectedFile);
    setUploadErrors([]);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = String(event.target?.result || '');
        if (isJson) {
          const json = JSON.parse(text);
          const list = Array.isArray(json) ? json : [json];
          setPreviewData(list);
        } else {
          const parsed = parseCsvToProducts(text);
          if (parsed.length === 0) {
            toast.error('CSV file is empty or missing rows');
            setFile(null);
            return;
          }
          setPreviewData(parsed);
        }
      } catch {
        toast.error(`Invalid ${isJson ? 'JSON' : 'CSV'} format`);
        setFile(null);
      }
    };
    reader.readAsText(selectedFile);
  };

  const handleUpload = () => {
    if (!previewData || previewData.length === 0) return;
    uploadMutation.mutate(previewData);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-lg border-2 border-[#111111] w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* HEADER */}
        <div className="p-6 border-b border-gray-200 flex justify-between items-center bg-gray-50">
          <div>
            <h2 className="text-xl font-black uppercase tracking-tight text-[#111111]">Bulk Product Upload</h2>
            <p className="text-xs uppercase tracking-wider text-gray-500 font-semibold mt-0.5">
              Upload multiple products via CSV or JSON catalog file
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#111111] text-gray-600 hover:text-white rounded-lg transition-colors border border-gray-300 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* BODY */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* SAMPLE TEMPLATES */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-gray-50 border border-gray-200 px-4 py-3">
            <span className="text-[11px] font-black uppercase tracking-wider text-gray-600">
              Need a starting template?
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleDownloadSample('csv')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider bg-white border border-gray-300 hover:border-[#111111] cursor-pointer"
              >
                <Download size={12} /> Sample CSV
              </button>
              <button
                type="button"
                onClick={() => handleDownloadSample('json')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider bg-white border border-gray-300 hover:border-[#111111] cursor-pointer"
              >
                <Download size={12} /> Sample JSON
              </button>
            </div>
          </div>

          {/* UPLOAD ZONE */}
          {!file ? (
            <label className="border-2 border-dashed border-gray-300 rounded-lg p-12 flex flex-col items-center justify-center cursor-pointer hover:border-[#111111] hover:bg-gray-50 transition-all group">
              <input type="file" className="hidden" accept=".csv,.json,text/csv,application/json" onChange={handleFileChange} />
              <div className="w-16 h-16 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-400 group-hover:text-[#111111] group-hover:bg-[#f6c947] group-hover:border-[#f6c947] transition-all mb-4">
                <Upload size={28} />
              </div>
              <p className="font-black uppercase text-xs tracking-wider text-[#111111]">
                Click to upload or drag and drop
              </p>
              <p className="text-xs text-gray-500 mt-1 font-medium">Supports .CSV and .JSON catalog files</p>
            </label>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 border border-gray-300 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white border border-gray-200 rounded-lg text-[#111111] shadow-sm">
                    <FileText size={20} />
                  </div>
                  <div>
                    <p className="font-black text-xs uppercase tracking-wider text-[#111111]">{file.name}</p>
                    <p className="text-xs text-gray-600 font-medium">
                      {(file.size / 1024).toFixed(2)} KB • {previewData?.length} items parsed
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setFile(null);
                    setPreviewData(null);
                    setUploadErrors([]);
                  }}
                  className="text-xs font-black uppercase tracking-wider text-rose-600 hover:underline cursor-pointer"
                >
                  Remove
                </button>
              </div>

              {/* PREVIEW TABLE */}
              <div className="border border-gray-300 rounded-lg overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-100 text-[#111111] font-black text-[11px] uppercase tracking-wider border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3">Product Name</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">Stock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {previewData?.slice(0, 5).map((item, i) => (
                      <tr key={i} className="text-gray-700 text-xs">
                        <td className="px-4 py-3 font-bold text-[#111111]">{item.title || '—'}</td>
                        <td className="px-4 py-3 font-semibold">₦{Number(item.price || 0).toLocaleString()}</td>
                        <td className="px-4 py-3 font-semibold">{item.stock ?? 0}</td>
                      </tr>
                    ))}
                    {previewData && previewData.length > 5 && (
                      <tr>
                        <td colSpan={3} className="px-4 py-2 text-center text-xs text-gray-500 font-bold uppercase tracking-wider bg-gray-50">
                          ... and {previewData.length - 5} more items
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* ERRORS */}
              {uploadErrors.length > 0 && (
                <div className="p-4 bg-rose-50 border border-rose-300 text-rose-900 text-xs space-y-1">
                  <p className="font-black uppercase tracking-wider text-[11px]">Upload Errors:</p>
                  <ul className="list-disc list-inside space-y-0.5">
                    {uploadErrors.slice(0, 8).map((err, idx) => (
                      <li key={idx}>
                        {err.title ? <strong>{err.title}: </strong> : null}
                        {err.error}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* TIPS */}
              <div className="p-4 bg-amber-50 border border-amber-300 rounded-lg flex gap-3">
                <AlertCircle size={20} className="text-amber-800 shrink-0" />
                <div className="text-xs text-amber-900 space-y-1">
                  <p className="font-black uppercase tracking-wider text-[11px]">Important Notes:</p>
                  <ul className="list-disc list-inside space-y-0.5 opacity-90 font-medium">
                    <li>Provide valid category UUIDs under <code>categoryId</code> (or <code>category</code>)</li>
                    <li>Provide absolute image URLs for <code>primaryImage</code></li>
                    <li>For multiple gallery images in CSV, separate URLs with <code>|</code> under <code>otherImages</code></li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="p-6 border-t border-gray-200 flex justify-end gap-3 bg-gray-50">
          <button
            onClick={onClose}
            disabled={isUploading}
            className="px-6 py-2.5 text-xs font-black uppercase tracking-wider text-gray-700 hover:bg-gray-200 rounded-lg border border-gray-300 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            disabled={!file || isUploading}
            onClick={handleUpload}
            className="px-8 py-2.5 bg-[#f6c947] text-[#111111] border-2 border-[#f6c947] hover:bg-[#111111] hover:text-[#f6c947] hover:border-[#111111] text-xs font-black uppercase tracking-wider rounded-lg shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all duration-200 cursor-pointer"
          >
            {isUploading ? (
              <>
                <div className="w-4 h-4 border-2 border-[#111111] border-t-transparent rounded-full animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <CheckCircle2 size={16} />
                Confirm Bulk Upload
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BulkUpload;
