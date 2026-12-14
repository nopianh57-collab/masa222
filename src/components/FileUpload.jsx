import { useState, useCallback, useRef } from 'react'

/**
 * FileUpload component with validation, progress indicators, and error handling
 * Supports multiple file types with size limits and provides upload progress feedback
 */
export default function FileUpload({
  onUpload,
  bucket,
  path = '',
  allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
  maxSize = 10 * 1024 * 1024, // 10MB default
  maxFiles = 1,
  accept = '*/*',
  label = 'Choose file or drag and drop',
  className = '',
  disabled = false,
}) {
  const [files, setFiles] = useState([])
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)

  const validateFile = useCallback((file) => {
    // Check file type
    if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
      return `Jenis file ${file.type || 'tidak dikenal'} tidak didukung. Pilih: ${allowedTypes.join(', ')}.`
    }

    // Check file size
    if (file.size > maxSize) {
      const maxSizeMB = (maxSize / (1024 * 1024)).toFixed(2)
      return `Ukuran file melewati batas ${maxSizeMB} MB. Ukuran file ini ${(file.size / (1024 * 1024)).toFixed(2)} MB.`
    }

    return null
  }, [allowedTypes, maxSize])

  const handleFiles = useCallback((newFiles) => {
    setError(null)

    // Check max files limit
    if (files.length + newFiles.length > maxFiles) {
      setError(`Maksimal ${maxFiles} file yang dapat dipilih.`)
      return
    }

    const validFiles = []
    const errors = []

    newFiles.forEach((file) => {
      const validationError = validateFile(file)
      if (validationError) {
        errors.push(`${file.name}: ${validationError}`)
      } else {
        validFiles.push(file)
      }
    })

    if (errors.length > 0) {
      setError(errors.join('; '))
    }

    if (validFiles.length > 0) {
      setFiles((prev) => [...prev, ...validFiles])
    }
  }, [files.length, maxFiles, validateFile])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()

    if (disabled) return

    const droppedFiles = Array.from(e.dataTransfer.files)
    handleFiles(droppedFiles)
  }, [disabled, handleFiles])

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDragEnter = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleInputChange = useCallback((e) => {
    const selectedFiles = Array.from(e.target.files)
    handleFiles(selectedFiles)
    // Reset input to allow selecting the same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }, [handleFiles])

  const removeFile = useCallback((index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index))
    setError(null)
  }, [])

  const handleUpload = useCallback(async () => {
    if (files.length === 0 || !onUpload) return

    setUploading(true)
    setProgress(0)
    setError(null)

    try {
      await onUpload(files, {
        bucket,
        path,
        onProgress: (percent) => setProgress(percent),
      })
      setFiles([])
      setProgress(0)
    } catch (err) {
      setError(err.message || 'File gagal diunggah. Silakan coba lagi.')
    } finally {
      setUploading(false)
    }
  }, [files, onUpload, bucket, path])

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  return (
    <div className={`file-upload ${className}`.trim()}>
      <div
        className={`file-upload__dropzone ${uploading ? 'file-upload__dropzone--uploading' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={maxFiles > 1}
          onChange={handleInputChange}
          disabled={disabled || uploading}
          className="file-upload__input"
          aria-label={label}
        />
        <div className="file-upload__label">
          <svg
            className="file-upload__icon"
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          <p>{label}</p>
          <p className="file-upload__hint">
            {maxFiles > 1 ? `Maksimal ${maxFiles} file` : '1 file'}
            {maxSize && ` • Maks. ${formatFileSize(maxSize)}`}
          </p>
        </div>
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="file-upload__list">
          {files.map((file, index) => (
            <div key={index} className="file-upload__item">
              <div className="file-upload__item-info">
                <span className="file-upload__item-name">{file.name}</span>
                <span className="file-upload__item-size">{formatFileSize(file.size)}</span>
              </div>
              {!uploading && (
                <button
                  type="button"
                  className="file-upload__item-remove"
                  onClick={() => removeFile(index)}
                  aria-label={`Remove ${file.name}`}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Progress bar */}
      {uploading && (
        <div
          className="file-upload__progress"
          role="progressbar"
          aria-label="Progres unggah"
          aria-valuenow={progress}
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div className="file-upload__progress-bar" aria-hidden="true">
            <div
              className="file-upload__progress-fill"
              style={{ transform: `scaleX(${progress / 100})` }}
            />
          </div>
          <span
            className="file-upload__progress-text"
            aria-live="polite"
          >
            {progress}%
          </span>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="file-upload__error" role="alert">
          {error}
        </div>
      )}

      {/* Upload button */}
      {files.length > 0 && onUpload && (
        <button
          type="button"
          className="btn btn--primary file-upload__upload"
          onClick={handleUpload}
          disabled={uploading || disabled}
        >
          {uploading ? 'Mengunggah...' : 'Unggah file'}
        </button>
      )}
    </div>
  )
}
