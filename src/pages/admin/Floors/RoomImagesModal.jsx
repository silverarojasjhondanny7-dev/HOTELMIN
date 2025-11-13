// pages/admin/RoomImagesModal.jsx - Versión corregida
import { useState, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faTimes, 
  faSpinner, 
  faImage, 
  faUpload, 
  faCheckCircle,
  faTrash,
  faStar,
  faPlus,
  faExclamationTriangle
} from '@fortawesome/free-solid-svg-icons';
import styles from '@/styles/roomsMo.module.css';

export default function RoomImagesModal({ isOpen, onClose, roomId, roomNumber }) {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const fileInputRef = useRef(null);

  // Limpiar mensajes después de un tiempo
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  useEffect(() => {
    if (isOpen && roomId) {
      loadRoomImages();
    }
  }, [isOpen, roomId]);

  const loadRoomImages = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await fetch(`/api/roomImages?roomId=${roomId}`);
      
      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        setImages(data.images || []);
      } else {
        setError(data.message || 'Error al cargar las imágenes');
      }
    } catch (err) {
      console.error('Error al cargar imágenes:', err);
      setError('Error de conexión. Verifique su conexión a internet.');
    } finally {
      setLoading(false);
    }
  };

  const validateFile = (file) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    const maxSize = 10 * 1024 * 1024; // 10MB
    
    if (!allowedTypes.includes(file.type)) {
      return 'Tipo de archivo no válido. Use JPEG, PNG, GIF o WebP.';
    }
    
    if (file.size > maxSize) {
      return 'El archivo es demasiado grande. Máximo 10MB.';
    }
    
    return null;
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    
    uploadImage(file);
  };

  const uploadImage = async (file) => {
    try {
      setUploading(true);
      setError('');
      setSuccess('');
      
      const formData = new FormData();
      formData.append('image', file);
      formData.append('roomId', roomId.toString());
      formData.append('isPrimary', images.length === 0 ? 'true' : 'false');
      
      const response = await fetch('/api/roomImages', {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        setSuccess('Imagen subida correctamente');
        await loadRoomImages(); // Recargar imágenes
        
        // Limpiar el input de archivo
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      } else {
        setError(data.message || 'Error al subir la imagen');
      }
    } catch (err) {
      console.error('Error al subir imagen:', err);
      setError('Error de conexión al subir la imagen. Intente nuevamente.');
    } finally {
      setUploading(false);
    }
  };

  const setImageAsPrimary = async (imageId) => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');
      
      const response = await fetch('/api/roomImages?setPrimary=true', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          imageId: imageId.toString(),
          roomId: roomId.toString()
        })
      });
      
      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        setSuccess('Imagen principal actualizada correctamente');
        await loadRoomImages(); // Recargar imágenes
      } else {
        setError(data.message || 'Error al actualizar imagen principal');
      }
    } catch (err) {
      console.error('Error al actualizar imagen principal:', err);
      setError('Error de conexión al actualizar imagen principal.');
    } finally {
      setLoading(false);
    }
  };

  const deleteImage = async (imageId) => {
    if (!confirm('¿Está seguro de que desea eliminar esta imagen?')) {
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      setSuccess('');
      
      const response = await fetch(`/api/roomImages?imageId=${imageId}&roomId=${roomId}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        setSuccess('Imagen eliminada correctamente');
        await loadRoomImages(); // Recargar imágenes
      } else {
        setError(data.message || 'Error al eliminar la imagen');
      }
    } catch (err) {
      console.error('Error al eliminar imagen:', err);
      setError('Error de conexión al eliminar la imagen.');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadClick = () => {
    if (fileInputRef.current && !uploading) {
      fileInputRef.current.click();
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal} style={{ maxWidth: '800px' }}>
        <div className={styles.modalHeader}>
          <h2>
            <FontAwesomeIcon icon={faImage} style={{ marginRight: '8px' }} />
            Imágenes de Habitación {roomNumber}
          </h2>
          <button 
            onClick={onClose} 
            className={styles.closeButton}
            disabled={uploading || loading}
          >
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>
        
        {error && (
          <div className={styles.errorMessage}>
            <FontAwesomeIcon icon={faExclamationTriangle} style={{ marginRight: '8px' }} />
            {error}
          </div>
        )}
        
        {success && (
          <div className={styles.successMessage}>
            <FontAwesomeIcon icon={faCheckCircle} style={{ marginRight: '8px' }} />
            {success}
          </div>
        )}
        
        <div className={styles.uploadSection}>
          <h3>Subir Nueva Imagen</h3>
          <div className={styles.uploadContainer}>
            <input
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              ref={fileInputRef}
              onChange={handleFileSelect}
              style={{ display: 'none' }}
              disabled={uploading || loading}
            />
            <button 
              className={styles.uploadButton}
              onClick={handleUploadClick}
              disabled={uploading || loading}
            >
              {uploading ? (
                <>
                  <FontAwesomeIcon icon={faSpinner} spin style={{ marginRight: '8px' }} />
                  Subiendo...
                </>
              ) : (
                <>
                  <FontAwesomeIcon icon={faUpload} style={{ marginRight: '8px' }} />
                  Seleccionar Imagen
                </>
              )}
            </button>
            <p className={styles.uploadHelp}>
              Formatos: JPEG, PNG, GIF, WebP. Tamaño máximo: 10MB
            </p>
          </div>
        </div>
        
        <div className={styles.imagesGallery}>
          <h3>Imágenes de la Habitación ({images.length})</h3>
          {loading ? (
            <div className={styles.loadingContainer}>
              <FontAwesomeIcon icon={faSpinner} spin size="2x" />
              <p>Cargando imágenes...</p>
            </div>
          ) : images.length === 0 ? (
            <div className={styles.noImagesMessage}>
              <FontAwesomeIcon icon={faImage} size="2x" style={{ marginBottom: '10px' }} />
              <p>Esta habitación no tiene imágenes.</p>
              <p>Agregue imágenes usando el botón de arriba.</p>
            </div>
          ) : (
            <div className={styles.imageGrid}>
              {images.map((image) => (
                <div key={image.IDImagen} className={styles.imageCard}>
                  <div className={styles.imageContainer}>
                    <img 
                      src={image.RutaImagen} 
                      alt={`Habitación ${roomNumber} - ${image.IDImagen}`} 
                      className={styles.roomImage}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                    <div className={styles.imageError} style={{ display: 'none' }}>
                      <FontAwesomeIcon icon={faExclamationTriangle} />
                      <p>Error al cargar imagen</p>
                    </div>
                    {image.EsPrincipal && (
                      <div className={styles.primaryBadge}>
                        <FontAwesomeIcon icon={faStar} /> Principal
                      </div>
                    )}
                  </div>
                  <div className={styles.imageActions}>
                    {!image.EsPrincipal && (
                      <button 
                        onClick={() => setImageAsPrimary(image.IDImagen)}
                        className={styles.setPrimaryButton}
                        title="Establecer como imagen principal"
                        disabled={loading || uploading}
                      >
                        <FontAwesomeIcon icon={faStar} />
                      </button>
                    )}
                    <button 
                      onClick={() => deleteImage(image.IDImagen)}
                      className={styles.deleteImageButton}
                      title="Eliminar imagen"
                      disabled={loading || uploading}
                    >
                      <FontAwesomeIcon icon={faTrash} />
                    </button>
                  </div>
                </div>
              ))}
              {!uploading && !loading && (
                <div className={styles.imageCard + ' ' + styles.addImageCard}>
                  <div 
                    className={styles.addImageButton}
                    onClick={handleUploadClick}
                  >
                    <FontAwesomeIcon icon={faPlus} size="2x" />
                    <p>Agregar imagen</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className={styles.formActions}>
          <button 
            type="button" 
            onClick={onClose} 
            className={styles.closeModalButton}
            disabled={uploading || loading}
          >
            <FontAwesomeIcon icon={faTimes} />
            <span style={{ marginLeft: '8px' }}>Cerrar</span>
          </button>
        </div>
      </div>
    </div>
  );
}