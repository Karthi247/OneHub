import React, { useState } from 'react';
import Modal from '../common/Modal';
import activityService from '../../services/activityService';
import { useToast } from '../../context/ToastContext';

export const CreateActivityModal = ({ isOpen, onClose, onCreated }) => {
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'developer',
    sourceName: 'Manual Entry',
    sourceType: 'CUSTOM',
    sourceUrl: '',
    important: false,
  });
  const [loading, setLoading] = useState(false);

  const categories = [
    { value: 'communication', label: 'Communication' },
    { value: 'calendar', label: 'Calendar' },
    { value: 'developer', label: 'Developer' },
    { value: 'shopping', label: 'Shopping' },
    { value: 'web', label: 'Web' },
    { value: 'social', label: 'Social' },
    { value: 'files', label: 'Files' },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      showToast('Title is required', 'error');
      return;
    }

    try {
      setLoading(true);
      await activityService.createActivity(formData);
      showToast('Activity logged successfully', 'success');
      setFormData({
        title: '',
        description: '',
        category: 'developer',
        sourceName: 'Manual Entry',
        sourceType: 'CUSTOM',
        sourceUrl: '',
        important: false,
      });
      onClose();
      if (onCreated) onCreated();
    } catch (error) {
      showToast(error.message || 'Failed to create activity', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Log New Digital Activity">
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Activity Title *</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g. Reviewed PR #45 or Scheduled Meeting"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Category</label>
          <select
            className="form-select"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          >
            {categories.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Source Name</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g. GitHub, Jira, Client Email, Personal"
            value={formData.sourceName}
            onChange={(e) => setFormData({ ...formData, sourceName: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Reference URL (Optional)</label>
          <input
            type="url"
            className="form-input"
            placeholder="https://..."
            value={formData.sourceUrl}
            onChange={(e) => setFormData({ ...formData, sourceUrl: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Description / Summary</label>
          <textarea
            className="form-textarea"
            rows="3"
            placeholder="Add relevant notes or details..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
          <input
            type="checkbox"
            id="markImportant"
            checked={formData.important}
            onChange={(e) => setFormData({ ...formData, important: e.target.checked })}
            style={{ cursor: 'pointer' }}
          />
          <label htmlFor="markImportant" style={{ fontSize: '13px', color: 'var(--text-secondary)', cursor: 'pointer' }}>
            Mark as Important
          </label>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving...' : 'Save Activity'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateActivityModal;
