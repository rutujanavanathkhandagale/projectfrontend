import React, { useState } from "react";
import { saveKYCProfile } from "../services/api";
import "../style/kycForm.css";

function KYCFormPage({ onSuccess }) {
  const [form, setForm] = useState({
    customerId: "",
    aadhaarFile: null,
    voterFile: null,
    status: "Pending"
  });

  const [previews, setPreviews] = useState({});
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    const file = files[0];
    setForm({ ...form, [name]: file });
    setPreviews({ ...previews, [name]: URL.createObjectURL(file) });
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    let newErrors = {};
    if (!form.customerId || form.customerId.trim() === "") {
      newErrors.customerId = "Customer ID is required";
    }
    if (!form.aadhaarFile) {
      newErrors.aadhaarFile = "Aadhaar document is required";
    }
    if (!form.status || form.status !== "Pending") {
      newErrors.status = "Status must be Pending at submission";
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

    try {
      const formData = new FormData();
      formData.append("customerId", form.customerId);

      // Aadhaar required
      formData.append("documents", form.aadhaarFile);
      formData.append("requiredDocs", "AADHAAR");

      // Voter optional
      if (form.voterFile) {
        formData.append("documents", form.voterFile);
        formData.append("requiredDocs", "VOTER");
      }

      formData.append("status", form.status);

      const response = await saveKYCProfile(formData);

      if (response.status === 200) {
        setMessage(`✅ KYC details saved for Customer ID ${form.customerId}. Redirecting to customer profile...`);
        if (typeof onSuccess === "function") onSuccess(form.customerId);
        setTimeout(() => {
          window.location.href = `/profile/${form.customerId}`;
        }, 1500);
      } else {
        setMessage("❌ Failed to save KYC details.");
      }
    } catch (error) {
      console.error("Error saving KYC details:", error);
      setMessage("❌ Failed to save KYC details.");
    }
  };

  return (
    <div className="kyc-form-container">
      <h2 className="kyc-form-title">KYC Details Form</h2>
      <form onSubmit={handleSubmit} className="kyc-form">

        <div className="form-group">
          <label className="form-label">Customer ID</label>
          <input
            name="customerId"
            value={form.customerId}
            onChange={handleChange}
            className="form-control"
            placeholder="Enter Customer ID"
          />
          {errors.customerId && <span className="error-text">{errors.customerId}</span>}
        </div>

        <div className="form-group">
          <label className="form-label">Upload Aadhaar (Required)</label>
          <input
            type="file"
            name="aadhaarFile"
            accept="image/*,.pdf"
            onChange={handleFileChange}
            className="form-control"
          />
          {previews.aadhaarFile && (
            <img src={previews.aadhaarFile} alt="Aadhaar Preview" className="preview-img" />
          )}
          {errors.aadhaarFile && <span className="error-text">{errors.aadhaarFile}</span>}
        </div>

        <div className="form-group">
          <label className="form-label">Upload Voter ID (Optional)</label>
          <input
            type="file"
            name="voterFile"
            accept="image/*,.pdf"
            onChange={handleFileChange}
            className="form-control"
          />
          {previews.voterFile && (
            <img src={previews.voterFile} alt="Voter Preview" className="preview-img" />
          )}
        </div>

        <div className="form-group">
          <label className="form-label">KYC Status</label>
          <input
            type="text"
            name="status"
            value="Pending"
            readOnly
            className="form-control readonly"
          />
          {errors.status && <span className="error-text">{errors.status}</span>}
        </div>

        <button type="submit" className="btn-submit">Submit KYC Details</button>
      </form>

      {message && <div className="form-message">{message}</div>}
    </div>
  );
}

export default KYCFormPage;
