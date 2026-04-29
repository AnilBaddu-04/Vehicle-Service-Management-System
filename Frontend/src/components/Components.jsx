import { useState, useEffect } from 'react';
import { getComponents, addComponent } from '../api';

const Components = () => {
  const [componentsList, setComponentsList] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    component_type: 'PART',
    purchase_price: '0.00',
    repair_price: '0.00'
  });

  const fetchComponents = async () => {
    try {
      const { data } = await getComponents();
      setComponentsList(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchComponents();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await addComponent(formData);
      fetchComponents();
      setShowModal(false);
      setFormData({
        name: '', description: '', component_type: 'PART', purchase_price: '0.00', repair_price: '0.00'
      });
    } catch (err) {
      alert('Error adding component.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Components & Pricing</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Register Component/Service</button>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Description</th>
              <th>Purchase Price</th>
              <th>Repair/Service Price</th>
            </tr>
          </thead>
          <tbody>
            {componentsList.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>
                  <span className={`badge ${c.component_type === 'PART' ? 'badge-warning' : 'badge-success'}`}>
                    {c.component_type === 'PART' ? 'New Part' : 'Repair Service'}
                  </span>
                </td>
                <td>{c.description || '-'}</td>
                <td>${c.purchase_price}</td>
                <td>${c.repair_price}</td>
              </tr>
            ))}
            {componentsList.length === 0 && (
              <tr><td colSpan="5" style={{ textAlign: 'center' }}>No components registered.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Register New Component</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Name</label>
                <input required className="form-input" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="form-select" value={formData.component_type} onChange={(e) => setFormData({...formData, component_type: e.target.value})}>
                  <option value="PART">New Part</option>
                  <option value="SERVICE">Repair Service (Labor)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})}></textarea>
              </div>
              <div className="form-group">
                <label className="form-label">Purchase Price ($)</label>
                <input type="number" step="0.01" required className="form-input" value={formData.purchase_price} onChange={(e) => setFormData({...formData, purchase_price: e.target.value})} disabled={formData.component_type === 'SERVICE'} />
              </div>
              <div className="form-group">
                <label className="form-label">Repair/Service Price ($)</label>
                <input type="number" step="0.01" required className="form-input" value={formData.repair_price} onChange={(e) => setFormData({...formData, repair_price: e.target.value})} disabled={formData.component_type === 'PART'} />
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Components;
