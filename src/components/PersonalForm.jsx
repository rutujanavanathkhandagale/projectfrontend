import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../style/personalForm.css";

function PersonalForm() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    fatherName: "",
    motherName: "",
    customerType: "",
    email: "",
    phone: "",
    dob: "",
    gender: "",
    permanentAddress: "",
    currentAddress: "",
    profileImage: null
  });

  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [customerId, setCustomerId] = useState(null);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setForm({ ...form, profileImage: file });
    setPreview(URL.createObjectURL(file));
  };

  const validate = () => {
    let newErrors = {};
    if (!form.firstName) newErrors.firstName = "First name is required";
    if (!form.middleName) newErrors.middleName = "Middle name is required";
    if (!form.lastName) newErrors.lastName = "Last name is required";
    if (!form.fatherName) newErrors.fatherName = "Father name is required";
    if (!form.motherName) newErrors.motherName = "Mother name is required";
    if (!form.customerType) newErrors.customerType = "Customer type is required";
    if (!form.email) newErrors.email = "Email is required";
    if (!form.phone) newErrors.phone = "Phone number is required";
    if (!form.dob) newErrors.dob = "Date of Birth is required";
    if (!form.gender) newErrors.gender = "Gender is required";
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
        CustomerId: 0,
        FirstName: form.firstName,
        MiddleName: form.middleName,
        LastName: form.lastName,
        FatherName: form.fatherName,
        MotherName: form.motherName,
        CustomerType: form.customerType,
        Email: form.email,
        Phone: form.phone,
        DOB: form.dob,
        Gender: form.gender,
        PermanentAddress: form.permanentAddress,
        CurrentAddress: form.currentAddress,
        ProfileImagePath: form.profileImage ? form.profileImage.name : null
      };

      const response = await axios.post(
        "https://localhost:7181/api/PersonalDetails",
        payload
      );

      if (response.status === 200) {
        const customerId = response.data.customerId;
        setMessage(`✅ Personal details saved. Your Customer ID is ${customerId}.Please add Account Details next`);
        setCustomerId(customerId);
      } else {
        setMessage("❌ Failed to save personal details.");
      }
    } catch (error) {
      console.error("Error saving personal details:", error);
      setMessage("❌ Failed to save personal details.");
    }
  };

  return (
    <div className="personal-form-container">
      <h2 className="personal-form-title">Personal Details Form</h2>
      <form onSubmit={handleSubmit}>
        
        {/* First + Middle Name */}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">First Name</label>
            <input name="firstName" className="form-control" onChange={handleChange} placeholder="Enter First Name" />
            {errors.firstName && <div className="error-text">{errors.firstName}</div>}
          </div>
          <div className="form-group">
            <label className="form-label">Middle Name</label>
            <input name="middleName" className="form-control" onChange={handleChange} placeholder="Enter Middle Name" />
            {errors.middleName && <div className="error-text">{errors.middleName}</div>}
          </div>
        </div>

        {/* Last + Father Name */}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Last Name</label>
            <input name="lastName" className="form-control" onChange={handleChange} placeholder="Enter Last Name" />
            {errors.lastName && <div className="error-text">{errors.lastName}</div>}
          </div>
          <div className="form-group">
            <label className="form-label">Father Name</label>
            <input name="fatherName" className="form-control" onChange={handleChange} placeholder="Enter Father Name" />
            {errors.fatherName && <div className="error-text">{errors.fatherName}</div>}
          </div>
        </div>

        {/* Mother + Customer Type */}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Mother Name</label>
            <input name="motherName" className="form-control" onChange={handleChange} placeholder="Enter Mother Name" />
            {errors.motherName && <div className="error-text">{errors.motherName}</div>}
          </div>
          <div className="form-group">
            <label className="form-label">Customer Type</label>
            <select name="customerType" className="form-control" onChange={handleChange}>
              <option value="">Select Customer Type</option>
              <option value="Business">Business</option>
              <option value="Student">Student</option>
              <option value="Retail">Retail</option>
            </select>
            {errors.customerType && <div className="error-text">{errors.customerType}</div>}
          </div>
        </div>

        {/* Email + Phone */}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Email</label>
            <input type="email" name="email" className="form-control" onChange={handleChange} placeholder="Enter Email Address" />
            {errors.email && <div className="error-text">{errors.email}</div>}
          </div>
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input type="tel" name="phone" className="form-control" onChange={handleChange} placeholder="Enter Phone Number" />
            {errors.phone && <div className="error-text">{errors.phone}</div>}
          </div>
        </div>

        {/* DOB + Gender */}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Date of Birth</label>
            <input type="date" name="dob" className="form-control" onChange={handleChange} />
            {errors.dob && <div className="error-text">{errors.dob}</div>}
          </div>
          <div className="form-group">
            <label className="form-label">Gender</label>
            <div className="form-row-inline">
              <label><input type="radio" name="gender" value="Male" onChange={handleChange}/> Male</label>
              <label><input type="radio" name="gender" value="Female" onChange={handleChange}/> Female</label>
              <label><input type="radio" name="gender" value="Other" onChange={handleChange}/> Other</label>
            </div>
            {errors.gender && <div className="error-text">{errors.gender}</div>}
          </div>
        </div>

        {/* Permanent + Current Address */}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Permanent Address</label>
            <input name="permanentAddress" className="form-control" onChange={handleChange} placeholder="Enter Permanent Address" />
            {errors.permanentAddress && <div className="error-text">{errors.permanentAddress}</div>}
          </div>
          <div className="form-group">
            <label className="form-label">Current Address</label>
            <input name="currentAddress" className="form-control" onChange={handleChange} placeholder="Enter Current Address" />
            {errors.currentAddress && <div className="error-text">{errors.currentAddress}</div>}
          </div>
        </div>

        {/* Profile Image (single column) */}
        <div className="form-group">
          <label className="form-label">Upload Profile Photo</label>
          <input type="file" accept="image/*" className="form-control" onChange={handleFileChange} />
                   {errors.profileImage && <div className="error-text">{errors.profileImage}</div>}
          {preview && <img src={preview} alt="Profile Preview" className="preview-img" />}
        </div>

        {/* Submit Button */}
        <button type="submit" className="btn-submit">Submit Personal Details</button>
      </form>

      {/* Success / Error Message */}
      {message && (
        <div className="form-message">
          {message}
          {customerId && (
            <button
              className="btn-link"
              onClick={() => navigate(`/account/${customerId}`)}
            >
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default PersonalForm;
