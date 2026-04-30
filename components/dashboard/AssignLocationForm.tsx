// components/AssignLocationForm.tsx
import React, { useState, useEffect } from 'react';
import { getInwardItemsByInvoice, getLocationsByItemIds } from '@/app/actions/assignLocationActions';
import { useCapacityRefresh } from '@/app/dashboard/context/CapacityRefreshContext';

const FLOORS = ['G', '1st', '2nd'];
const ROWS = ['A', 'B', 'C', 'D'];
const COLUMNS = ['1', '2', '3', '4'];

const AssignLocationForm = () => {
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [items, setItems] = useState<any[]>([]);
  const [locations, setLocations] = useState<{ [id: number]: any }>({});
  const [feedback, setFeedback] = useState('');
  const [chambers, setChambers] = useState<string[]>([]);
  const { refresh: refreshCapacity } = useCapacityRefresh();

  useEffect(() => {
    // Load chambers from config
    fetch('/config/chambers.json')
      .then((res) => res.json())
      .then((data) => setChambers(data))
      .catch(() => setChambers([]));
  }, []);

  const handleFetch = async () => {
    try {
      const result = await getInwardItemsByInvoice(invoiceNumber);
      
      if (!result.success || !result.items) {
        if (result.error === 'invalidInvoiceNumber') {
          setFeedback('No items found for this invoice.');
        } else {
          setFeedback(result.error || 'Error fetching items.');
        }
        setItems([]);
        return;
      }

      const data = result.items;
      if (!data || data.length === 0) {
        setFeedback('No items found for this invoice.');
        return;
      }
      
      const items = data;
      
      // Fetch locations for these items using server action
      const itemIds = items.map((item: any) => item.id);
      const locationsResult = await getLocationsByItemIds(itemIds);
      
      let locations: any[] = [];
      if (locationsResult.success && locationsResult.locations) {
        locations = locationsResult.locations;
      }
      
      // Merge locations into items
      const itemsWithLocation = items.map((item: any) => {
        const loc = locations.find((l: any) => l.inwardItemId === item.id);
        return {
          ...item,
          location: loc
            ? {
              floor: loc.floor,
              chamber: loc.chamber,
              row: loc.row,
              column: loc.column,
            }
            : (item.inwardLocation || null),
          customer: {
            name: item.inwardEntry?.customerName || '',
            mobile: item.inwardEntry?.mobile || '',
            date: item.inwardEntry?.inwardDate ? new Date(item.inwardEntry.inwardDate).toLocaleDateString() : ''
          },
        };
      });
      
      console.log('Merged itemsWithLocation:', itemsWithLocation);
      setItems(itemsWithLocation);
      setLocations({});
      setFeedback(items.length ? '' : 'No items found for this invoice.');
    } catch (err) {
      setFeedback('Error fetching items.');
    }
  };

  const handleChange = (id: number, field: string, value: string) => {
    setLocations((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: value },
    }));
  };

  const handleSubmit = async () => {
    const usedLocations = new Set();
    const payload: any[] = [];

    for (const item of items) {
      const loc = locations[item.id];
      if (!loc?.floor || !loc?.chamber || !loc?.row || !loc?.column) {
        setFeedback(`Please select a valid location for item ${item.marking}.`);
        return;
      }

      const locKey = `${loc.floor}-${loc.chamber}-${loc.row}${loc.column}`;
      if (usedLocations.has(locKey)) {
        setFeedback(`This location (${loc.row}${loc.column}) is already assigned.`);
        return;
      }

      usedLocations.add(locKey);
      payload.push({
        itemId: item.id,
        floor: loc.floor,
        chamber: loc.chamber,
        row: loc.row,
        column: loc.column,
      });
    }

    try {
      const res = await fetch('/api/assign-location', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await res.json();

      if (result.success) {
        setFeedback('Locations saved successfully!');
        // Trigger capacity refresh to update dashboard
        refreshCapacity();
      } else {
        setFeedback(result.error || 'Failed to save.');
      }
    } catch (error) {
      setFeedback('Server error during save.');
    }
  };

  const handleReset = () => {
    setLocations({});
    setFeedback('');
  };

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Add/Edit Location</h2>

      <div className="mb-4">
        <input
          type="text"
          placeholder="Enter Invoice Number"
          value={invoiceNumber}
          onChange={(e) => setInvoiceNumber(e.target.value)}
          className="border px-3 py-1 rounded"
        />
        <button onClick={handleFetch} className="ml-2 bg-blue-600 text-white px-3 py-1 rounded">Fetch Items</button>
      </div>

      {items.length > 0 && (
        <div className="border p-4 rounded bg-gray-50">
          <table className="w-full table-auto border mb-4">
            <thead>
              <tr className="bg-gray-200">
                <th>Marking</th>
                <th>Quantity</th>
                <th>Weight</th>
                <th>Note</th>
                <th>Name</th>
                <th>Mobile</th>
                <th>Date</th>
                <th>Floor</th>
                <th>Chamber</th>
                <th>Row</th>
                <th>Column</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const loc = locations[item.id] || {};
                return (
                  <tr key={item.id}>
                    <td>{item.marking}</td>
                    <td>{item.quantity}</td>
                    <td>{item.weightPerUnit}</td>
                    <td>{item.note}</td>
                    <td>{item.customer?.name || ''}</td>
                    <td>{item.customer?.mobile || ''}</td>
                    <td>{item.customer?.date ? (typeof item.customer.date === 'string' ? item.customer.date : new Date(item.customer.date).toLocaleDateString()) : ''}</td>
                    <td>
                      <select value={loc.floor || ''} onChange={(e) => handleChange(item.id, 'floor', e.target.value)}>
                        <option value="">Select</option>
                        {FLOORS.map((f) => <option key={f} value={f}>{f}</option>)}
                      </select>
                    </td>
                    <td>
                      <select value={loc.chamber || ''} onChange={(e) => handleChange(item.id, 'chamber', e.target.value)}>
                        <option value="">Select</option>
                        {chambers.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </td>
                    <td>
                      <select value={loc.row || ''} onChange={(e) => handleChange(item.id, 'row', e.target.value)}>
                        <option value="">Select</option>
                        {ROWS.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </td>
                    <td>
                      <select value={loc.column || ''} onChange={(e) => handleChange(item.id, 'column', e.target.value)}>
                        <option value="">Select</option>
                        {COLUMNS.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="flex gap-2">
            <button onClick={handleSubmit} className="bg-green-600 text-white px-4 py-2 rounded">
              Save Locations
            </button>
            <button onClick={handleReset} className="bg-gray-600 text-white px-4 py-2 rounded">
              Reset
            </button>
          </div>

          {feedback && (
            <div className={`mt-4 p-3 rounded ${feedback.includes('successfully') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {feedback}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AssignLocationForm;
