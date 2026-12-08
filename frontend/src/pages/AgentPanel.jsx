import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { hubAPI, parcelAPI } from '../services/api';

const NEXT_STATUS = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

function AgentPanel() {
  const { user } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [showAddHub, setShowAddHub] = useState(false);
  const [creatingHub, setCreatingHub] = useState(false);
  const [newHub, setNewHub] = useState({
    name: '',
    city: '',
    pincode: '',
    isOperational: true,
  });

  useEffect(() => {
    let active = true;

    async function loadAgentData() {
      try {
        setLoading(true);
        setError('');
        const [parcelData, hubData] = await Promise.all([
          parcelAPI.getAllParcels(),
          hubAPI.getAll(),
        ]);

        if (!active) return;
        setParcels(parcelData.parcels || []);
        setHubs(hubData.hubs || []);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAgentData();
    return () => {
      active = false;
    };
  }, []);

  async function handleAdvanceStatus(parcel) {
    const nextStatus = NEXT_STATUS[parcel.status];
    if (!nextStatus) return;

    try {
      setBusyId(parcel._id);
      setError('');
      setActionMessage('');
      const data = await parcelAPI.updateStatus(parcel._id, nextStatus);

      setParcels((prev) =>
        prev.map((item) => (item._id === parcel._id ? data.parcel : item))
      );
      setActionMessage(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleHub(hub) {
    try {
      setBusyId(hub._id);
      setError('');
      setActionMessage('');
      const data = await hubAPI.toggleStatus(hub._id, !hub.isOperational);

      setHubs((prev) =>
        prev.map((item) => (item._id === hub._id ? data.hub : item))
      );
      setActionMessage(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleCreateHub(event) {
    event.preventDefault();
    setError('');
    setActionMessage('');

    if (!newHub.name.trim() || !newHub.city.trim()) {
      setError('Hub name and city are required.');
      return;
    }

    if (!/^[0-9]{6}$/.test(newHub.pincode.trim())) {
      setError('Pincode must be exactly 6 digits.');
      return;
    }

    try {
      setCreatingHub(true);
      const data = await hubAPI.create({
        name: newHub.name.trim(),
        city: newHub.city.trim(),
        pincode: newHub.pincode.trim(),
        isOperational: newHub.isOperational,
      });

      setHubs((prev) =>
        [...prev, data.hub].sort((a, b) => a.name.localeCompare(b.name))
      );
      setActionMessage(data.message);
      setNewHub({ name: '', city: '', pincode: '', isOperational: true });
      setShowAddHub(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setCreatingHub(false);
    }
  }

  if (loading) {
    return <div className="card page-loading">Loading Agent Panel...</div>;
  }

  return (
    <section className="page-section">
      <div className="page-header">
        <h1 className="page-title">
          {user?.role === 'admin' ? 'Admin Operations Panel' : 'Agent Operations Panel'}
        </h1>
        <p className="page-subtitle">
          Advance parcel delivery statuses and manage hub operational availability.
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {actionMessage && <div className="alert alert-success">{actionMessage}</div>}

      <div className="card panel-block">
        <div className="panel-block-header">
          <h2>Hub Operational Status</h2>
          {user?.role === 'admin' && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setShowAddHub((prev) => !prev);
                setError('');
              }}
            >
              {showAddHub ? 'Close Form' : '+ Add New Hub'}
            </button>
          )}
        </div>

        {user?.role === 'admin' && showAddHub && (
          <form onSubmit={handleCreateHub} className="inline-form-box">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="hubName">Hub Name</label>
                <input
                  id="hubName"
                  type="text"
                  placeholder="e.g. Gandhinagar North Hub"
                  value={newHub.name}
                  onChange={(e) => setNewHub((p) => ({ ...p, name: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="hubCity">City</label>
                <input
                  id="hubCity"
                  type="text"
                  placeholder="e.g. Gandhinagar"
                  value={newHub.city}
                  onChange={(e) => setNewHub((p) => ({ ...p, city: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="hubPincode">Pincode</label>
                <input
                  id="hubPincode"
                  type="text"
                  maxLength={6}
                  placeholder="6-digit pincode"
                  value={newHub.pincode}
                  onChange={(e) => setNewHub((p) => ({ ...p, pincode: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group checkbox-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={newHub.isOperational}
                    onChange={(e) =>
                      setNewHub((p) => ({ ...p, isOperational: e.target.checked }))
                    }
                  />
                  Operational immediately
                </label>
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary btn-sm" disabled={creatingHub}>
                {creatingHub ? 'Adding Hub...' : 'Create Hub'}
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowAddHub(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="hubs-grid">
          {hubs.map((hub) => (
            <div key={hub._id} className="hub-item">
              <div>
                <strong>{hub.name}</strong>
                <p className="hub-meta">
                  {hub.city} — {hub.pincode}
                </p>
              </div>
              <div className="hub-actions">
                <span
                  className={`status-badge ${
                    hub.isOperational ? 'status-delivered' : 'status-cancelled'
                  }`}
                >
                  {hub.isOperational ? 'Operational' : 'Non-Operational'}
                </span>
                {user?.role === 'admin' && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={busyId === hub._id}
                    onClick={() => handleToggleHub(hub)}
                  >
                    {busyId === hub._id
                      ? 'Updating...'
                      : hub.isOperational
                      ? 'Set Non-Operational'
                      : 'Set Operational'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card panel-block">
        <h2>All Parcels ({parcels.length})</h2>
        {parcels.length === 0 ? (
          <p className="empty-text">No parcels booked yet.</p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tracking ID</th>
                  <th>Customer</th>
                  <th>Origin Hub</th>
                  <th>Destination</th>
                  <th>Service</th>
                  <th>Charge</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {parcels.map((parcel) => {
                  const nextStatus = NEXT_STATUS[parcel.status];
                  return (
                    <tr key={parcel._id}>
                      <td className="mono">{parcel.trackingId}</td>
                      <td>{parcel.customerId?.name || 'Customer'}</td>
                      <td>{parcel.originHubId?.name || 'N/A'}</td>
                      <td>{parcel.destinationCity}</td>
                      <td>
                        {parcel.serviceType}
                        {parcel.serviceType === 'express' && (
                          <span className="express-tag inline-tag">EXPRESS</span>
                        )}
                      </td>
                      <td>₹{parcel.charge}</td>
                      <td>
                        <span className={`status-badge status-${parcel.status}`}>
                          {parcel.status}
                        </span>
                      </td>
                      <td>
                        {nextStatus ? (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={busyId === parcel._id}
                            onClick={() => handleAdvanceStatus(parcel)}
                          >
                            {busyId === parcel._id
                              ? 'Updating...'
                              : `Mark ${nextStatus}`}
                          </button>
                        ) : (
                          <span className="muted-text">Final state</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

export default AgentPanel;
