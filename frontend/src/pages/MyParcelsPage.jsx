import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';
import { parcelAPI } from '../services/api';

function MyParcelsPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    let active = true;

    async function fetchParcels() {
      try {
        setLoading(true);
        setError('');
        const data = await parcelAPI.getMyParcels();
        if (active) {
          setParcels(data.parcels || []);
        }
      } catch (err) {
        if (active && err.status === 401) {
          logout();
          navigate('/', { replace: true });
        } else if (active) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchParcels();
    return () => {
      active = false;
    };
  }, [logout, navigate]);

  async function handleCancelParcel(trackingId) {
    const selected = parcels.find((parcel) => parcel.trackingId === trackingId);
    if (!selected) return;
    try {
      setCancellingId(selected._id);
      setError('');
      const data = await parcelAPI.cancel(selected._id);

      // Update local state directly without refetching
      setParcels((prev) =>
        prev.map((parcel) => (parcel._id === selected._id ? data.parcel : parcel))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message);
    } finally {
      setCancellingId(null);
    }
  }

  const filteredParcels =
    statusFilter === 'all'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <section className="page-section">
      <div className="page-header page-header-row">
        <div>
          <h1 className="page-title">My Parcels</h1>
          <p className="page-subtitle">Track your shipments or cancel booked parcels.</p>
        </div>

        <div className="filter-control">
          <label htmlFor="statusFilter">Filter by Status</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="booked">Booked</option>
            <option value="in-transit">In Transit</option>
            <option value="out-for-delivery">Out for Delivery</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card page-loading">Loading your parcels...</div>
      ) : filteredParcels.length === 0 ? (
        <div className="card empty-state">
          <p>No parcels found for the selected filter.</p>
        </div>
      ) : (
        <div className="parcels-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              originHub={parcel.originHubId}
              parcelId={parcel._id}
              onCancel={handleCancelParcel}
              cancellingId={cancellingId}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default MyParcelsPage;
