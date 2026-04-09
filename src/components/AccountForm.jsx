import React, { useState } from "react";
import { saveAccountDetails } from "../services/api";
import "../style/accountForm.css";

function AccountFormPage({ onSuccess }) {
  const [form, setForm] = useState({
    customerId: "",
    accountNumber: "",
    productType: "",
    currency: "",
    status: "Active"
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    let newErrors = {};
    if (!form.customerId) newErrors.customerId = "Customer ID is required";
    else if (isNaN(form.customerId)) newErrors.customerId = "Customer ID must be a number";

    if (!form.accountNumber) newErrors.accountNumber = "Account Number is required";
    else if (form.accountNumber.length > 20)
      newErrors.accountNumber = "Account Number cannot exceed 20 characters";

    if (!form.productType) newErrors.productType = "Product Type is required";
    if (!form.currency) newErrors.currency = "Currency is required";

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
      const payload = {
        CustomerId: parseInt(form.customerId, 10), // backend expects long
        AccountNumber: form.accountNumber,
        ProductType: form.productType,
        Currency: form.currency,
        Status: form.status
      };

      const response = await saveAccountDetails(payload);

      if (response.status === 200) {
        setMessage(
          `✅ Account details saved for Customer ID ${form.customerId}. Please add KYC Details next.`
        );
        if (typeof onSuccess === "function") {
          onSuccess(form.customerId);
        }
      }
    } catch (error) {
      console.error("Error saving account details:", error);

      // Show backend exception message if available
      if (error.response && error.response.data && error.response.data.Message) {
        setMessage(`❌ ${error.response.data.Message}`);
      } else {
        setMessage("❌ Failed to save account details.");
      }
    }
  };

  return (
    <div className="account-form-container">
      <h2 className="account-form-title">Account Details Form</h2>
      <form onSubmit={handleSubmit} className="account-form">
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
          <label className="form-label">Account Number</label>
          <input
            name="accountNumber"
            value={form.accountNumber}
            onChange={handleChange}
            className="form-control"
            placeholder="Enter account number"
          />
          {errors.accountNumber && <span className="error-text">{errors.accountNumber}</span>}
        </div>

        <div className="form-group">
          <label className="form-label">Product Type</label>
          <select
            name="productType"
            value={form.productType}
            onChange={handleChange}
            className="form-control"
          >
            <option value="">Select Product Type</option>
            <option value="Savings">Savings</option>
            <option value="Current">Current</option>
            <option value="Card">Card</option>
            <option value="Loan">Loan</option>
            <option value="Wallet">Wallet</option>
          </select>
          {errors.productType && <span className="error-text">{errors.productType}</span>}
        </div>

        <div className="form-group">
          <label className="form-label">Currency</label>
          <select
            name="currency"
            value={form.currency}
            onChange={handleChange}
            className="form-control"
          >
            <option value="">Select Currency</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="INR">INR</option>
            <option value="GBP">GBP</option>
            <option value="JPY">JPY</option>
            <option value="AUD">AUD</option>
            <option value="CAD">CAD</option>
            <option value="CHF">CHF</option>
            <option value="CNY">CNY</option>
            <option value="NZD">NZD</option>
          </select>
          {errors.currency && <span className="error-text">{errors.currency}</span>}
        </div>

        <div className="form-group">
          <label className="form-label">Status</label>
          <input
            name="status"
            value={form.status}
            readOnly
            className="form-control readonly"
          />
        </div>

        <button type="submit" className="btn-submit">
          Submit Account Details
        </button>
      </form>

      {message && (
        <div className="form-message">
          {message}
        </div>
      )}
    </div>
  );
}

export default AccountFormPage;
