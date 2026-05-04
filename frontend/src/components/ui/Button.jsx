import React from 'react';
import { motion } from 'framer-motion';
import './Button.css';

const Button = ({ 
  children, 
  onClick, 
  type = 'button', 
  variant = 'primary', // primary, secondary, outline, ghost, danger
  size = 'md', // sm, md, lg
  disabled = false,
  loading = false,
  icon: Icon,
  className = '',
  ...props 
}) => {
  const baseClass = `pm-btn pm-btn-${variant} pm-btn-${size} ${className}`;
  
  return (
    <motion.button
      whileHover={!disabled && !loading ? { y: -2, filter: 'brightness(1.1)' } : {}}
      whileTap={!disabled && !loading ? { scale: 0.98 } : {}}
      className={baseClass}
      onClick={onClick}
      type={type}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <div className="pm-btn-spinner"></div>
      ) : (
        <>
          {Icon && <Icon size={size === 'sm' ? 16 : 18} />}
          {children}
        </>
      )}
    </motion.button>
  );
};

export default Button;
