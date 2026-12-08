import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { hubAPI, parcelAPI } from '../services/api';

function BookParcelPage() {
  const location = useLocation();
  const bookingDraft = location.state?.bookingDraft;
  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState(bookingDraft?.originHubId || '');
  const [destinationCity, setDestinationCity] = useState(bookingDraft?.destinationCity || '');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadHubs() {
      try {
        setHubsLoading(true);
        const data = await hubAPI.getAll();
        if (!active) return;

        const fetchedHubs = data.hubs || [];
        setHubs(fetchedHubs);

        const selectedOperationalHub = fetchedHubs.find(
          (hub) => hub.isOperational && hub._id === bookingDraft?.originHubId
        );
        const firstOperational = fetchedHubs.find((hub) => hub.isOperational);
        setOriginHubId(selectedOperationalHub?._id || firstOperational?._id || '');
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setHubsLoading(false);
      }
    }

    loadHubs();
    return () => {
      active = false;
    };
  }, [bookingDraft?.originHubId]);

  // Calculate estimated charge directly during render (no separate state variable)
  const numericWeight = Number(weightKg);
  const baseCharge = numericWeight >= 0.1 ? 50 + 20 * numericWeight : 0;
  const estimatedCharge =
    baseCharge > 0
    ? Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge)
      : 0;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setBookedParcel(null);

    if (!originHubId) {
      setError('Please select an operational origin hub.');
      return;
    }

    if (destinationCity.trim().length < 2) {
      setError('Please enter a valid destination city.');
      return;
    }

    if (Number.isNaN(numericWeight) || numericWeight < 0.1 || numericWeight > 30) {
      setError('Weight must be between 0.1 and 30 kg.');
      return;
    }

    try {
      setSubmitting(true);
      const data = await parcelAPI.book({
        originHubId,
        destinationCity: destinationCity.trim(),
        weightKg: numericWeight,
        serviceType,
      });

      setBookedParcel(data.parcel);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-section">
      <div className="page-header">
        <h1 className="page-title">Book a Parcel</h1>
        <p className="page-subtitle">
          Select an operational origin hub and get an instant shipping estimate.
        </p>
      </div>

      <div className="two-col-grid">
        <div className="card">
          {error && <div className="alert alert-error">{error}</div>}

          {bookedParcel && (
            <div className="alert alert-success">
              <strong>Parcel Booked!</strong> Your Tracking ID is{' '}
              <span className="tracking-highlight">{bookedParcel.trackingId}</span> (Total: ₹
              {bookedParcel.charge}).{' '}
              <Link to="/my-parcels" style={{ fontWeight: 600, color: 'inherit' }}>
                View in My Parcels →
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-group">
              <label htmlFor="originHubId">Origin Hub</label>
              <select
                id="originHubId"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                disabled={hubsLoading}
                required
              >
                {hubsLoading ? (
                  <option value="">Loading hubs...</option>
                ) : (
                  <>
                    <option value="">-- Select an operational hub --</option>
                    {hubs.map((hub) => (
                      <option
                        key={hub._id}
                        value={hub._id}
                        disabled={!hub.isOperational}
                      >
                        {hub.name} — {hub.city} ({hub.pincode})
                        {!hub.isOperational ? ' [Non-Operational]' : ''}
                      </option>
                    ))}
                  </>
                )}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="destinationCity">Destination City</label>
              <input
                id="destinationCity"
                type="text"
                placeholder="e.g. Mumbai"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="weightKg">Weight (kg)</label>
                <input
                  id="weightKg"
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="30"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="serviceType">Service Type</label>
                <select
                  id="serviceType"
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                >
                  <option value="standard">Standard</option>
                  <option value="express">Express (1.5x)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={submitting || hubsLoading}
            >
              {submitting ? 'Booking Parcel...' : 'Book Parcel'}
            </button>
          </form>
        </div>

        <aside className="card summary-card">
          <h2>Live Charge Estimate</h2>
          <p className="summary-formula">
            Standard: ₹50 + ₹20/kg &bull; Express: 1.5× Standard
          </p>

          <div className="estimate-box">
            <span className="estimate-label">Estimated Charge</span>
            <strong className="estimate-amount">₹{estimatedCharge}</strong>
          </div>

          <ul className="estimate-breakdown">
            <li>
              <span>Service</span>
            <strong>{serviceType === 'express' ? 'Express' : 'Standard'}</strong>
            </li>
            <li>
              <span>Weight</span>
              <strong>{numericWeight >= 0.1 ? `${numericWeight} kg` : '—'}</strong>
            </li>
          </ul>
        </aside>
      </div>
    </section>
  );
}

export default BookParcelPage;
