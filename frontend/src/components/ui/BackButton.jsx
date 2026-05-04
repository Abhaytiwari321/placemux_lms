import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import './BackButton.css';

const BackButton = ({ to, label = 'Back', onClick }) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onClick) return onClick();
    if (to) return navigate(to);
    navigate(-1);
  };

  return (
    <motion.button
      whileHover={{ x: -4 }}
      className="pm-back-btn"
      onClick={handleBack}
    >
      <div className="pm-back-icon">
        <ChevronLeft size={18} />
      </div>
      <span>{label}</span>
    </motion.button>
  );
};

export default BackButton;
