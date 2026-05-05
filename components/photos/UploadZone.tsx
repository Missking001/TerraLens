'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, CheckCircle, AlertCircle } from 'lucide-react';
import { useUploadStore } from '@/store/uploadStore';
import { Button } from '@/components/ui';
import styles from './UploadZone.module.css';

interface UploadZoneProps {
  reportId: string;
  onComplete?: () => void;
}

interface UploadingFile {
  id: string;
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'complete' | 'error';
  error?: string;
}

export function UploadZone({ reportId, onComplete }: UploadZoneProps) {
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
  const { addPhoto } = useUploadStore();

  const uploadFile = async (file: File) => {
    const id = Math.random().toString(36).substring(7);
    const newFile: UploadingFile = { id, file, progress: 0, status: 'pending' };
    
    setUploadingFiles((prev) => [...prev, newFile]);

    try {
      // 1. Get presigned URL
      setUploadingFiles((prev) => prev.map(f => f.id === id ? { ...f, status: 'uploading' } : f));
      
      const res = await fetch('/api/photos', {
        method: 'POST',
        body: JSON.stringify({
          reportId,
          fileName: file.name,
          fileSize: file.size,
          contentType: file.type,
        }),
        headers: { 'Content-Type': 'application/json' },
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message || 'Failed to get upload URL');

      const { uploadUrl, photo } = json.data;

      // 2. Upload to S3
      const xhr = new XMLHttpRequest();
      xhr.open('PUT', uploadUrl, true);
      xhr.setRequestHeader('Content-Type', file.type);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const progress = Math.round((event.loaded / event.total) * 100);
          setUploadingFiles((prev) => prev.map(f => f.id === id ? { ...f, progress } : f));
        }
      };

      await new Promise((resolve, reject) => {
        xhr.onload = () => {
          if (xhr.status === 200) {
            resolve(true);
          } else {
            reject(new Error('S3 upload failed'));
          }
        };
        xhr.onerror = () => reject(new Error('Network error'));
        xhr.send(file);
      });

      // 3. Complete
      setUploadingFiles((prev) => prev.map(f => f.id === id ? { ...f, status: 'complete', progress: 100 } : f));
      addPhoto(photo);

    } catch (error) {
      setUploadingFiles((prev) => prev.map(f => f.id === id ? { ...f, status: 'error', error: (error as Error).message } : f));
    }
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    acceptedFiles.forEach(uploadFile);
  }, [reportId]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
      'image/heic': ['.heic'],
    },
    maxSize: 10 * 1024 * 1024,
  });

  const allComplete = uploadingFiles.length > 0 && uploadingFiles.every(f => f.status === 'complete');

  return (
    <div className={styles.container}>
      <div
        {...getRootProps()}
        className={`${styles.dropzone} ${isDragActive ? styles.active : ''}`}
      >
        <input {...getInputProps()} />
        <Upload size={48} className={styles.uploadIcon} />
        <p className={styles.dropText}>
          {isDragActive ? 'Drop files here' : 'Drag & drop drone photos, or click to browse'}
        </p>
        <p className={styles.dropSubtext}>JPEG, PNG, WebP or HEIC up to 10MB</p>
      </div>

      {uploadingFiles.length > 0 && (
        <div className={styles.fileList}>
          {uploadingFiles.map((file) => (
            <div key={file.id} className={styles.fileItem}>
              <div className={styles.fileInfo}>
                <span className={styles.fileName}>{file.file.name}</span>
                <span className={styles.fileSize}>{(file.file.size / 1024 / 1024).toFixed(2)}MB</span>
              </div>
              <div className={styles.progressContainer}>
                <div className={styles.progressBar}>
                  <div
                    className={`${styles.progressFill} ${styles[file.status]}`}
                    style={{ width: `${file.progress}%` }}
                  />
                </div>
                <div className={styles.statusIcon}>
                  {file.status === 'complete' && <CheckCircle size={16} className={styles.successIcon} />}
                  {file.status === 'error' && <AlertCircle size={16} className={styles.errorIcon} />}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {allComplete && (
        <div className={styles.actions}>
          <Button onClick={onComplete} className={styles.continueBtn}>
            Continue to Tagging
          </Button>
        </div>
      )}
    </div>
  );
}
