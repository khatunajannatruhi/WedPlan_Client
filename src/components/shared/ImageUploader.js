'use client';
import { useRef, useState } from 'react';
import { UploadCloud, X, Loader2, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import { uploadImageFile } from '@/lib/api';
import { getErrorMessage } from '@/lib/utils';

export function ImageUploader({
  value = '',
  onChange,
  multiple = false,
  values = [],
  onChangeMultiple,
  label = 'Upload Image',
  maxFiles = 5,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (multiple && values.length + files.length > maxFiles) {
      toast.error(`You can upload up to ${maxFiles} images.`);
      return;
    }

    setUploading(true);
    try {
      if (multiple) {
        const uploadedUrls = [];
        for (const file of files) {
          const url = await uploadImageFile(file);
          uploadedUrls.push(url);
        }
        onChangeMultiple?.([...values, ...uploadedUrls]);
        toast.success(`Uploaded ${uploadedUrls.length} image${uploadedUrls.length > 1 ? 's' : ''}.`);
      } else {
        const url = await uploadImageFile(files[0]);
        onChange?.(url);
        toast.success('Image uploaded successfully.');
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to upload image.'));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const removeAt = (idx) => {
    onChangeMultiple?.(values.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        multiple={multiple}
        onChange={handleFiles}
        className="hidden"
      />

      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="flex w-full items-center justify-center gap-2.5 rounded-xl border-2 border-dashed border-border bg-ivory/60 px-4 py-5 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/60 hover:bg-wine-50/40 hover:text-primary disabled:opacity-60"
      >
        {uploading ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            Uploading via ImgBB...
          </>
        ) : (
          <>
            <UploadCloud className="h-5 w-5 text-primary" />
            <span>{label}</span>
          </>
        )}
      </button>

      {!multiple && value && (
        <div className="relative inline-flex items-center gap-3 rounded-xl border border-border bg-white p-2 pr-8 shadow-sm">
          <img
            src={value}
            alt="Preview"
            className="h-14 w-14 rounded-lg object-cover"
          />
          <div className="min-w-0">
            <p className="text-xs font-medium text-foreground">Image ready</p>
            <p className="text-[11px] text-muted-foreground max-w-[200px] truncate">{value}</p>
          </div>
          <button
            type="button"
            onClick={() => onChange?.('')}
            className="absolute right-2 top-2 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Remove image"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {multiple && values.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {values.map((url, idx) => (
            <div key={`${url}-${idx}`} className="group relative aspect-square overflow-hidden rounded-xl border border-border bg-muted">
              <img src={url} alt={`Upload ${idx + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removeAt(idx)}
                className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/65 text-white opacity-90 transition hover:bg-red-600"
                aria-label="Remove image"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {!uploading && multiple && values.length === 0 && (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <ImageIcon className="h-3.5 w-3.5" /> Upload JPG, PNG, or WebP files (up to {maxFiles} images).
        </p>
      )}
    </div>
  );
}
