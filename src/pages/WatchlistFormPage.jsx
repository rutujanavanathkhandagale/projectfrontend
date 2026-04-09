import React, { useEffect, useState } from "react";
import {
  getWatchlistEntries,
  saveWatchlistEntry,
  updateWatchlistEntry,
  deleteWatchlistEntry
} from "../services/api";
import "../style/watchlistForm.css";

function WatchlistPageForm() {
  const [entries, setEntries] = useState([]);
  const [form, setForm] = useState({
    entryId: null,
    name: "",
    identifier: "",
    listType: "",
    status: ""
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // add | edit | view
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const { data } = await getWatchlistEntries();
      setEntries(data);
    } catch (err) {
      console.error("Error fetching watchlist:", err);
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
  let newErrors = {};

  // Trim values before validation
  const name = form.name.trim();
  const identifier = form.identifier.trim();
  const listType = form.listType.trim();
  const status = form.status.trim();

  // Name validation
  if (!name) {
    newErrors.name = "Name is required";
  } else if (name.length < 3) {
    newErrors.name = "Name must be at least 3 characters";
  }

  // Identifier validation
  if (!identifier) {
    newErrors.identifier = "Account ID is required";
  } else if (!/^\d+$/.test(identifier)) {
    newErrors.identifier = "Account ID must be numeric";
  } else if (parseInt(identifier, 10) <= 0) {
    newErrors.identifier = "Account ID must be a positive number";
  }

  // List Type validation
  if (!listType) {
    newErrors.listType = "List Type is required";
  }

  // Status validation
  if (!status) {
    newErrors.status = "Status is required";
  }

  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};


  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      setMessage("❌ Please fix validation errors before submitting.");
      return;
    }

    const payload = {
      entryId: form.entryId || 0,
      name: form.name,
      identifier: form.identifier,
      listType: form.listType,
      status: form.status
    };

    try {
      let response = form.entryId
        ? await updateWatchlistEntry(payload)
        : await saveWatchlistEntry(payload);

      if (response.status === 200 || response.status === 201) {
        setMessage(`✅ Entry saved for ${form.name} (Account ID ${form.identifier}).`);
        setForm({ entryId: null, name: "", identifier: "", listType: "", status: "" });
        setModalOpen(false);
        fetchData();
      } else {
        setMessage("❌ Failed to save entry.");
      }
    } catch (error) {
      console.error("Error saving entry:", error);
      setMessage("❌ Failed to save entry.");
    }
  };

  const handleAdd = () => {
    setForm({ entryId: null, name: "", identifier: "", listType: "", status: "" });
    setModalMode("add");
    setModalOpen(true);
  };

  const handleEdit = (entry) => {
    setForm(entry);
    setModalMode("edit");
    setModalOpen(true);
  };

  const handleView = (entry) => {
    setForm(entry);
    setModalMode("view");
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteWatchlistEntry(id);
      fetchData();
    } catch (err) {
      console.error("Error deleting entry:", err);
    }
  };

  // Summary counts
  const total = entries.length;
  const active = entries.filter(e => e.status === "Active").length;
  const archived = entries.filter(e => e.status === "Archived").length;
  const sanctions = entries.filter(e => e.listType === "Sanctions").length;
  const pep = entries.filter(e => e.listType === "PEP").length;
  const blacklist = entries.filter(e => e.listType === "InternalBlackList").length;

// Filtered entries
const filteredEntries = entries.filter(entry => {
  const matchesSearch =
    entry.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.identifier.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.listType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.status.toLowerCase().includes(searchTerm.toLowerCase());   // ✅ added status

  const matchesFilter =
    filterType === "all" ? true : entry.listType === filterType;

  return matchesSearch && matchesFilter;
});



  return (
    <div className="watchlist-page">
      <h2 className="page-title">Watchlist Management</h2>

      {/* Summary Cards */}
      <div className="summary-grid">
        <div className="summary-card card-total"><h5>Total</h5><p>{total}</p></div>
        <div className="summary-card card-active"><h5>Active</h5><p>{active}</p></div>
        <div className="summary-card card-archived"><h5>Archived</h5><p>{archived}</p></div>
        <div className="summary-card card-sanctions"><h5>Sanctions</h5><p>{sanctions}</p></div>
        <div className="summary-card card-pep"><h5>PEP</h5><p>{pep}</p></div>
        <div className="summary-card card-blacklist"><h5>Blacklist</h5><p>{blacklist}</p></div>
      </div>

      {/* Unified Toolbar */}
      <div className="watchlist-header">
        <div className="toolbar">
          <input
            type="text"
            placeholder="Search..."
            className="search-bar"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <select
            className="filter-dropdown"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="all">All Types</option>
            <option value="Sanctions">Sanctions</option>
            <option value="PEP">PEP</option>
            <option value="InternalBlackList">Internal BlackList</option>
          </select>

          <button className="btn-primary" onClick={handleAdd}>
            + Add Watchlist Entry
          </button>
        </div>
      </div>

      {/* Table */}
     <div className="table-section">
  <table>
    <thead>
      <tr>
        <th>Name</th>
        <th>Account ID</th>
        <th>List Type</th>
        <th>Status</th>
        <th>Actions</th>
      </tr>
    </thead>
   <tbody>
  {filteredEntries.length === 0 ? (
    <tr>
      <td colSpan="5" className="no-results">
        No entries found
      </td>
    </tr>
  ) : (
    filteredEntries.map(entry => (
      <tr key={entry.entryId}>
        <td>{entry.name}</td>
        <td>{entry.identifier}</td>
        <td>
          <span
            className={
              entry.listType === "Sanctions" ? "list-badge list-sanctions" :
              entry.listType === "PEP" ? "list-badge list-pep" :
              entry.listType === "InternalBlackList" ? "list-badge list-blacklist" :
              "list-badge"
            }
          >
            {entry.listType}
          </span>
        </td>
        <td>
          <span
            className={
              entry.status === "Active" ? "status-badge status-active" :
              entry.status === "Archived" ? "status-badge status-archived" :
              "status-badge"
            }
          >
            {entry.status}
          </span>
        </td>
        <td>
         <div className="action-buttons">
  <button className="btn-view" onClick={() => handleView(entry)}>
    <i className="fas fa-eye"></i>
  </button>
  <button className="btn-edit" onClick={() => handleEdit(entry)}>
<i className="fa-solid fa-pen-to-square"></i>
  </button>
  <button className="btn-delete" onClick={() => handleDelete(entry.entryId)}>
    <i className="fas fa-trash"></i>
  </button>
</div>

        </td>
      </tr>
    ))
  )}
</tbody>

  </table>
</div>


      {/* Modal */}
      {modalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>
              {modalMode === "add" && "Add Watchlist Entry"}
              {modalMode === "edit" && "Edit Watchlist Entry"}
              {modalMode === "view" && "View Watchlist Entry"}
            </h3>

            {modalMode === "view" ? (
              <div className="view-details">
                <p><strong>Name:</strong> {form.name}</p>
                <p><strong>Account ID:</strong> {form.identifier}</p>
                               <p><strong>List Type:</strong> {form.listType}</p>
                <p><strong>Status:</strong> {form.status}</p>
                <div className="modal-actions">
                  <button className="btn-secondary" onClick={() => setModalOpen(false)}>Close</button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Name</label>
                  <input name="name" value={form.name} onChange={handleChange} />
                  {errors.name && <span className="error-text">{errors.name}</span>}
                </div>

                <div className="form-group">
                  <label>Account ID</label>
                  <input name="identifier" value={form.identifier} onChange={handleChange} />
                  {errors.identifier && <span className="error-text">{errors.identifier}</span>}
                </div>

                <div className="form-group">
                  <label>List Type</label>
                  <select name="listType" value={form.listType} onChange={handleChange}>
                    <option value="">Select</option>
                    <option value="Sanctions">Sanctions</option>
                    <option value="PEP">PEP</option>
                    <option value="InternalBlackList">InternalBlackList</option>
                  </select>
                  {errors.listType && <span className="error-text">{errors.listType}</span>}
                </div>

                <div className="form-group">
                  <label>Status</label>
                  <select name="status" value={form.status} onChange={handleChange}>
                    <option value="">Select</option>
                    <option value="Active">Active</option>
                    <option value="Archived">Archived</option>
                  </select>
                  {errors.status && <span className="error-text">{errors.status}</span>}
                </div>

                <div className="modal-actions">
                  <button type="submit" className="btn-primary">
                    {modalMode === "edit" ? "Update" : "Add"}
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setModalOpen(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {message && <div className="form-message">{message}</div>}
    </div>
  );
}

export default WatchlistPageForm;
