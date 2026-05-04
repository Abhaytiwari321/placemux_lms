import { AlertTriangle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const DeleteConfirmModal = ({ isOpen, onClose, onConfirm, title, message, loading }) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="modal-overlay" onClick={onClose} style={{
        position: 'fixed', 
        inset: 0, 
        background: 'rgba(0,0,0,0.4)', // Semi-transparent dark overlay, NO BLUR
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        zIndex: 9999,
        backdropFilter: 'none' // Explicitly remove any blur
      }}>
        <motion.div 
          className="modal-content"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={e => e.stopPropagation()}
          style={{
            maxWidth: '400px', 
            width: '90%', 
            padding: '2.5rem', 
            textAlign: 'center', 
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            background: '#ffffff', // FORCE WHITE BACKGROUND
            border: '1px solid #e5e7eb',
            borderRadius: '20px',
            color: '#111827'
          }}
        >
          <div style={{ 
            width: '64px', height: '64px', borderRadius: '50%', 
            background: '#fee2e2', color: '#ef4444', 
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1.5rem'
          }}>
            <AlertTriangle size={32} />
          </div>

          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.75rem', color: '#111827' }}>
            {title || 'Are you sure?'}
          </h2>
          <p style={{ color: '#4b5563', fontSize: '14px', lineHeight: '1.6', marginBottom: '2rem' }}>
            {message || 'This action will permanently delete this item. You cannot undo this.'}
          </p>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button 
              onClick={onClose} 
              disabled={loading} 
              style={{ 
                flex: 1, padding: '0.75rem', borderRadius: '12px', 
                border: '1px solid #d1d5db', background: '#ffffff',
                color: '#374151', fontWeight: 600, cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              Cancel
            </button>
            <button 
              onClick={onConfirm} 
              disabled={loading}
              style={{ 
                flex: 1, padding: '0.75rem', borderRadius: '12px', 
                border: 'none', background: '#ef4444',
                color: '#ffffff', fontWeight: 700, cursor: 'pointer',
                boxShadow: '0 4px 6px -1px rgba(239, 68, 68, 0.2)',
                transition: 'all 0.2s',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
              }}
            >
              {loading ? 'Deleting...' : 'Delete Now'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default DeleteConfirmModal;
