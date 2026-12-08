const STATUS_COLORS = {
  booked: '#2563eb',
  'in-transit': '#f97316',
  'out-for-delivery': '#9333ea',
  delivered: '#16a34a',
  cancelled: '#6b7280',
};

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
  originHub,
  parcelId,
  cancellingId,
}) {
  const hubLabel = originHub ? `${originHub.name} (${originHub.city})` : 'N/A';

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <span className="parcel-label">Tracking ID</span>
          <h3 className="tracking-id">{trackingId}</h3>
        </div>
        <div className="badge-group">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span
            className="status-badge"
            style={{ backgroundColor: STATUS_COLORS[status] || STATUS_COLORS.cancelled, color: '#fff' }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-details-grid">
        <div>
          <span className="parcel-label">Origin Hub</span>
          <p className="parcel-value">{hubLabel}</p>
        </div>
        <div>
          <span className="parcel-label">Destination City</span>
          <p className="parcel-value">{destinationCity}</p>
        </div>
        <div>
          <span className="parcel-label">Weight</span>
          <p className="parcel-value">{weightKg} kg</p>
        </div>
        <div>
          <span className="parcel-label">Service Type</span>
          <p className="parcel-value">{serviceType}</p>
        </div>
        <div>
          <span className="parcel-label">Charge</span>
          <p className="parcel-value parcel-charge">₹{charge}</p>
        </div>
      </div>

      {status === 'booked' && onCancel && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel(trackingId)}
            disabled={cancellingId === parcelId}
          >
            {cancellingId === parcelId ? 'Cancelling...' : 'Cancel'}
          </button>
        </div>
      )}
    </article>
  );
}

export default ParcelCard;
