import { useState, useEffect } from 'react';
import { getIssues, addIssue, getVehicles, getComponents, addRepairItem, calculatePrice, checkout } from '../api';

const Issues = () => {
  const [issues, setIssues] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [componentsList, setComponentsList] = useState([]);
  
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [issueForm, setIssueForm] = useState({ vehicle: '', description: '' });

  const [selectedIssue, setSelectedIssue] = useState(null);
  const [showItemModal, setShowItemModal] = useState(false);
  const [itemForm, setItemForm] = useState({ component: '', quantity: 1 });
  
  const [calculatedTotal, setCalculatedTotal] = useState(null);

  const fetchData = async () => {
    const [issRes, vehRes, compRes] = await Promise.all([
      getIssues(), getVehicles(), getComponents()
    ]);
    setIssues(issRes.data);
    setVehicles(vehRes.data);
    setComponentsList(compRes.data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleIssueSubmit = async (e) => {
    e.preventDefault();
    try {
      await addIssue(issueForm);
      fetchData();
      setShowIssueModal(false);
      setIssueForm({ vehicle: '', description: '' });
    } catch (err) {
      alert('Error creating issue');
    }
  };

  const handleItemSubmit = async (e) => {
    e.preventDefault();
    try {
      await addRepairItem({
        issue: selectedIssue.id,
        component: itemForm.component,
        quantity: itemForm.quantity
      });
      fetchData();
      setShowItemModal(false);
      setItemForm({ component: '', quantity: 1 });
    } catch (err) {
      alert('Error adding repair item');
    }
  };

  const handleCalculate = async (issueId) => {
    const { data } = await calculatePrice(issueId);
    setCalculatedTotal(data.total_amount);
  };

  const handleCheckout = async (issueId) => {
    try {
      await checkout(issueId);
      alert('Payment simulated successfully!');
      setCalculatedTotal(null);
      fetchData();
    } catch (err) {
      alert('Error during checkout');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Issues & Repairs</h1>
        <button className="btn btn-primary" onClick={() => setShowIssueModal(true)}>+ Report Issue</button>
      </div>

      {issues.map(issue => (
        <div key={issue.id} className="card" style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
            <div>
              <h3>Vehicle: {issue.vehicle_details?.vehicle_identification} - {issue.vehicle_details?.make}</h3>
              <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>{issue.description}</p>
            </div>
            <span className={`badge ${issue.status === 'RESOLVED' ? 'badge-success' : 'badge-warning'}`}>
              {issue.status}
            </span>
          </div>

          <div style={{ marginTop: '1.5rem' }}>
            <h4 style={{ marginBottom: '1rem' }}>Repair Items (Parts & Services)</h4>
            {issue.repair_items.length > 0 ? (
              <table style={{ marginBottom: '1rem' }}>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Type</th>
                    <th>Qty</th>
                    <th>Unit Price</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {issue.repair_items.map(item => (
                    <tr key={item.id}>
                      <td>{item.component_details?.name}</td>
                      <td>{item.component_details?.component_type}</td>
                      <td>{item.quantity}</td>
                      <td>${item.price_applied}</td>
                      <td>${(item.price_applied * item.quantity).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>No items added yet.</p>
            )}

            {issue.status !== 'RESOLVED' && (
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <button className="btn btn-secondary" onClick={() => { setSelectedIssue(issue); setShowItemModal(true); }}>
                  + Add Part/Service
                </button>
                <button className="btn btn-secondary" onClick={() => handleCalculate(issue.id)}>
                  Calculate Total
                </button>
                {calculatedTotal !== null && (
                  <button className="btn btn-primary" onClick={() => handleCheckout(issue.id)}>
                    Simulate Payment (${calculatedTotal.toFixed(2)})
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      ))}

      {issues.length === 0 && (
        <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          No issues reported.
        </div>
      )}

      {showIssueModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Report New Issue</h2>
              <button className="close-btn" onClick={() => setShowIssueModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleIssueSubmit}>
              <div className="form-group">
                <label className="form-label">Select Vehicle</label>
                <select required className="form-select" value={issueForm.vehicle} onChange={e => setIssueForm({...issueForm, vehicle: e.target.value})}>
                  <option value="">-- Choose Vehicle --</option>
                  {vehicles.map(v => <option key={v.id} value={v.id}>{v.vehicle_identification} ({v.make})</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Issue Description</label>
                <textarea required className="form-textarea" value={issueForm.description} onChange={e => setIssueForm({...issueForm, description: e.target.value})}></textarea>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn" onClick={() => setShowIssueModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Report</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showItemModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Add Part or Service</h2>
              <button className="close-btn" onClick={() => setShowItemModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleItemSubmit}>
              <div className="form-group">
                <label className="form-label">Select Component/Service</label>
                <select required className="form-select" value={itemForm.component} onChange={e => setItemForm({...itemForm, component: e.target.value})}>
                  <option value="">-- Choose Item --</option>
                  {componentsList.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.component_type === 'PART' ? 'Part' : 'Service'}) - 
                      ${c.component_type === 'PART' ? c.purchase_price : c.repair_price}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Quantity</label>
                <input type="number" min="1" required className="form-input" value={itemForm.quantity} onChange={e => setItemForm({...itemForm, quantity: e.target.value})} />
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn" onClick={() => setShowItemModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Issues;
