import { useState, useEffect } from 'react';
import { getVehicles, addVehicle } from '../api';

const Vehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    vehicle_identification: '',
    make: '',
    model: '',
    owner_name: ''
  });

  const fetchVehicles = async () => {
    try {
      const { data } = await getVehicles();
      setVehicles(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await addVehicle(formData);
      fetchVehicles();
      setShowModal(false);
      setFormData({ vehicle_identification: '', make: '', model: '', owner_name: '' });
    } catch (err) {
      alert('Error adding vehicle. Make sure VIN is unique.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Vehicles</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Vehicle</button>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>ID / VIN</th>
              <th>Make</th>
              <th>Model</th>
              <th>Owner Name</th>
              <th>Added On</th>
            </tr>
          </thead>
          <tbody>
            {vehicles.map((v) => (
              <tr key={v.id}>
                <td>{v.vehicle_identification}</td>
                <td>{v.make}</td>
                <td>{v.model}</td>
                <td>{v.owner_name}</td>
                <td>{new Date(v.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
            {vehicles.length === 0 && (
              <tr><td colSpan="5" style={{ textAlign: 'center' }}>No vehicles found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Add New Vehicle</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Vehicle Identification (VIN)</label>
                <input required className="form-input" value={formData.vehicle_identification} onChange={(e) => setFormData({...formData, vehicle_identification: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Make</label>
                <input required className="form-input" value={formData.make} onChange={(e) => setFormData({...formData, make: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Model</label>
                <input required className="form-input" value={formData.model} onChange={(e) => setFormData({...formData, model: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Owner Name</label>
                <input required className="form-input" value={formData.owner_name} onChange={(e) => setFormData({...formData, owner_name: e.target.value})} />
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Vehicle</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Vehicles;
