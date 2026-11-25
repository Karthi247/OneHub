import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const PageBackButton = () => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate('/overview');
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className="btn btn-secondary btn-sm"
      style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}
      aria-label="Go back"
    >
      <ArrowLeft size={15} />
      Back
    </button>
  );
};

export default PageBackButton;
