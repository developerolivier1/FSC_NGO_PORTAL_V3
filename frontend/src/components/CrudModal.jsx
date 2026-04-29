import React, { useState, useEffect } from 'react'
import { Modal, ConfirmDialog } from './Modal'

function CrudModal({
  isOpen,
  onClose,
  mode = 'create', // 'create', 'edit', 'view'
  title,
  item = null,
  fields = [],
  onSubmit,
  onDelete,
  isLoading = false,
  size = 'md'
}) {
  const [formData, setFormData] = useState({})
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [errors, setErrors] = useState({})

  // Initialize form data when item changes
  useEffect(() => {
    if (item && mode === 'edit') {
      const initialData = {}
      fields.forEach(field => {
        initialData[field.name] = item[field.name] || ''
      })
      setFormData(initialData)
    } else if (mode === 'create') {
      const initialData = {}
      fields.forEach(field => {
        initialData[field.name] = field.defaultValue || ''
      })
      setFormData(initialData)
    }
    setErrors({})
  }, [item, mode, isOpen])

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target
    const newValue = type === 'checkbox' ? checked : type === 'file' ? files[0] : value
    
    setFormData(prev => ({ ...prev, [name]: newValue }))
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validate
    const newErrors = {}
    fields.forEach(field => {
      if (field.required && !formData[field.name]) {
        newErrors[field.name] = `${field.label} is required`
      }
    })

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    if (onSubmit) {
      await onSubmit(formData)
    }
  }

  const handleDelete = async () => {
    setShowDeleteConfirm(false)
    if (onDelete) {
      await onDelete(item)
    }
  }

  const renderField = (field) => {
    const value = formData[field.name] || ''
    const error = errors[field.name]

    if (field.type === 'hidden') {
      return <input type="hidden" name={field.name} value={value} />
    }

    if (field.type === 'select' && field.options) {
      return (
        <select
          name={field.name}
          className={`form-select ${error ? 'is-invalid' : ''}`}
          value={value}
          onChange={handleChange}
          disabled={mode === 'view'}
        >
          <option value="">{field.placeholder || 'Select...'}</option>
          {field.options.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )
    }

    if (field.type === 'textarea') {
      return (
        <textarea
          name={field.name}
          className={`form-control ${error ? 'is-invalid' : ''}`}
          value={value}
          onChange={handleChange}
          disabled={mode === 'view'}
          rows={field.rows || 4}
          placeholder={field.placeholder}
        />
      )
    }

    if (field.type === 'file') {
      return (
        <div>
          <input
            type="file"
            name={field.name}
            className={`form-control ${error ? 'is-invalid' : ''}`}
            onChange={handleChange}
            accept={field.accept || 'image/*'}
            disabled={mode === 'view'}
          />
          {value && mode === 'edit' && (
            <small className="text-muted d-block mt-1">
              Current: {typeof value === 'string' ? value : value?.name}
            </small>
          )}
        </div>
      )
    }

    if (field.type === 'checkbox') {
      return (
        <div className="form-check">
          <input
            type="checkbox"
            name={field.name}
            className="form-check-input"
            checked={value || false}
            onChange={handleChange}
            disabled={mode === 'view'}
          />
          <label className="form-check-label">{field.checkboxLabel}</label>
        </div>
      )
    }

    // Default: text input
    return (
      <input
        type={field.type || 'text'}
        name={field.name}
        className={`form-control ${error ? 'is-invalid' : ''}`}
        value={value}
        onChange={handleChange}
        disabled={mode === 'view'}
        placeholder={field.placeholder}
      />
    )
  }

  const getTitle = () => {
    if (title) return title
    if (mode === 'create') return 'Add New'
    if (mode === 'edit') return 'Edit'
    return 'View Details'
  }

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={getTitle()}
        size={size}
        onSubmit={handleSubmit}
        submitText={mode === 'create' ? 'Create' : mode === 'edit' ? 'Update' : null}
        submitDisabled={mode === 'view'}
        isLoading={isLoading}
        showFooter={mode !== 'view'}
      >
        <div className="row g-3">
          {fields.filter(f => f.type !== 'hidden').map((field, index) => (
            <div 
              className={field.col ? `col-md-${field.col}` : 'col-12'} 
              key={field.name}
              data-aos="fade-up"
              data-aos-delay={index * 50}
            >
              {field.type !== 'checkbox' && (
                <label className="form-label">
                  {field.label}
                  {field.required && <span className="text-danger"> *</span>}
                </label>
              )}
              {renderField(field)}
              {errors[field.name] && (
                <div className="invalid-feedback d-block">{errors[field.name]}</div>
              )}
              {field.helpText && (
                <small className="text-muted">{field.helpText}</small>
              )}
            </div>
          ))}
        </div>

        {mode === 'edit' && onDelete && (
          <div className="mt-4 pt-3 border-top">
            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              onClick={() => setShowDeleteConfirm(true)}
            >
              <i className="bi bi-trash me-1"></i>Delete
            </button>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Confirm Delete"
        message={`Are you sure you want to delete this ${title?.toLowerCase() || 'item'}? This action cannot be undone.`}
        confirmText="Delete"
        confirmVariant="danger"
        isLoading={isLoading}
      />
    </>
  )
}

// Example usage with a DataTable wrapper
function AdminCrudTable({
  title,
  items = [],
  columns = [],
  onAdd,
  onEdit,
  onDelete,
  onRefresh,
  loading = false,
  fetchData // function to refresh data
}) {
  const [showModal, setShowModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState(null)
  const [modalMode, setModalMode] = useState('create')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleAdd = () => {
    setSelectedItem(null)
    setModalMode('create')
    setShowModal(true)
  }

  const handleEdit = (item) => {
    setSelectedItem(item)
    setModalMode('edit')
    setShowModal(true)
  }

  const handleSubmit = async (formData) => {
    setIsSubmitting(true)
    try {
      if (modalMode === 'create') {
        await onAdd(formData)
      } else {
        await onEdit(formData)
      }
      setShowModal(false)
      if (onRefresh) onRefresh()
    } catch (error) {
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (item) => {
    setIsSubmitting(true)
    try {
      await onDelete(item)
      if (onRefresh) onRefresh()
    } catch (error) {
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="card">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h5 className="mb-0">{title}</h5>
        <button className="btn btn-primary btn-sm" onClick={handleAdd}>
          <i className="bi bi-plus-lg me-1"></i>Add New
        </button>
      </div>
      {/* Table content would go here */}
    </div>
  )
}

export { CrudModal, AdminCrudTable }
export default CrudModal