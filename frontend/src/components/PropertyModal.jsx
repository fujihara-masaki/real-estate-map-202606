import PropertyForm from './PropertyForm'

export default function PropertyModal({ property, onClose, onSaved }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{property && property.id ? '物件を編集' : '物件を新規登録'}</h2>
        <PropertyForm initial={property} onSaved={onSaved} onCancel={onClose} />
      </div>
    </div>
  )
}
