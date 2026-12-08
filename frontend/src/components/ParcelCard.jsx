function ParcelCard({ parcel, onCancel, cancellingId }) {
  const hubLabel = parcel.originHubId
    ? `${parcel.originHubId.name} (${parcel.originHubId.city})`
    : 'N/A';

  const statusClass = `status-badge status-${parcel.status}`;

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <span className="parcel-label">Tracking ID</span>
          <h3 className="tracking-id">{parcel.trackingId}</h3>
        </div>
        <div className="badge-group">
          {parcel.serviceType === 'Express' && (
            <span className="express-tag">EXPRESS</span>
          )}
          <span className={statusClass}>{parcel.status}</span>
        </div>
      </div>

      <div className="parcel-details-grid">
        <div>
          <span className="parcel-label">Origin Hub</span>
          <p className="parcel-value">{hubLabel}</p>
        </div>
        <div>
          <span className="parcel-label">Destination City</span>
          <p className="parcel-value">{parcel.destinationCity}</p>
        </div>
        <div>
          <span className="parcel-label">Weight</span>
          <p className="parcel-value">{parcel.weightKg} kg</p>
        </div>
        <div>
          <span className="parcel-label">Service Type</span>
          <p className="parcel-value">{parcel.serviceType}</p>
        </div>
        <div>
          <span className="parcel-label">Charge</span>
          <p className="parcel-value parcel-charge">₹{parcel.charge}</p>
        </div>
      </div>

      {parcel.status === 'booked' && onCancel && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel(parcel._id)}
            disabled={cancellingId === parcel._id}
          >
            {cancellingId === parcel._id ? 'Cancelling...' : 'Cancel Parcel'}
          </button>
        </div>
      )}
    </article>
  );
}

export default ParcelCard;
