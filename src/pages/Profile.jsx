
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  Package,
  Pencil,
  Camera,
  X,
} from "lucide-react";

const emptyCustomer = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
};

export default function Profile() {
  const [customer, setCustomer] = useState(emptyCustomer);
  const [editing, setEditing] = useState(false);
  const [profilePicture, setProfilePicture] = useState("");
  const [pictureFile, setPictureFile] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Customer data will be loaded from the backend later.
  useEffect(() => {
    // No customer API is connected yet.
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setCustomer((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
  }

  function handlePictureChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    if (profilePicture.startsWith("blob:")) {
      URL.revokeObjectURL(profilePicture);
    }

    setPictureFile(file);
    setProfilePicture(URL.createObjectURL(file));
    setMessage("");
  }

  function handleCancel() {
    setCustomer(emptyCustomer);

    if (profilePicture.startsWith("blob:")) {
      URL.revokeObjectURL(profilePicture);
    }

    setProfilePicture("");
    setPictureFile(null);
    setEditing(false);
    setMessage("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!/^[6-9]\d{9}$/.test(customer.phone)) {
      setMessage("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    setMessage(
      "The profile form is ready. Saving requires the customer backend API."
    );
  }

  return (
    <main className="customer-page">
      <section className="customer-card">
        <div className="customer-heading">
          <div className="customer-avatar">
            {profilePicture ? (
              <img
                src={profilePicture}
                alt="Customer profile"
                className="customer-avatar-image"
              />
            ) : (
              <UserRound size={38} />
            )}
          </div>

          <div>
            <p className="auth-eyebrow">MY VEGKART</p>
            <h1>My Profile</h1>
            <p>Manage your personal and delivery details.</p>
          </div>
        </div>

        <div className="customer-status-note">
          Customer profile will appear here after backend integration.
        </div>

        <form onSubmit={handleSubmit} className="customer-form">
          {editing && (
            <label className="auth-label">
              <Camera size={17} /> Profile Picture
              <input
                className="customer-input"
                type="file"
                accept="image/*"
                onChange={handlePictureChange}
              />
              <small>Optional · Maximum 5 MB</small>
            </label>
          )}

          <div className="auth-name-row">
            <label className="auth-label">
              First Name
              <input
                className="customer-input"
                name="firstName"
                value={customer.firstName}
                onChange={handleChange}
                disabled={!editing}
                autoComplete="given-name"
                required
              />
            </label>

            <label className="auth-label">
              Last Name
              <input
                className="customer-input"
                name="lastName"
                value={customer.lastName}
                onChange={handleChange}
                disabled={!editing}
                autoComplete="family-name"
                required
              />
            </label>
          </div>

          <label className="auth-label">
            <Mail size={17} /> Email Address
            <input
              className="customer-input"
              type="email"
              name="email"
              value={customer.email}
              onChange={handleChange}
              disabled
              placeholder="Loaded from your customer account"
            />
          </label>

          <label className="auth-label">
            <Phone size={17} /> Phone Number
            <input
              className="customer-input"
              type="tel"
              name="phone"
              value={customer.phone}
              onChange={handleChange}
              disabled={!editing}
              autoComplete="tel"
              inputMode="numeric"
              maxLength={10}
              required
              placeholder="Enter your phone number"
            />
          </label>

          <label className="auth-label">
            <MapPin size={17} /> Delivery Address
            <textarea
              className="customer-input"
              name="address"
              value={customer.address}
              onChange={handleChange}
              disabled={!editing}
              autoComplete="street-address"
              placeholder="Enter your delivery address"
              rows={3}
              required
            />
          </label>

          {message && (
            <p className="auth-message" role="status">
              {message}
            </p>
          )}

          {editing ? (
            <div className="customer-actions">
              <button
                className="button button-primary"
                type="submit"
                disabled={loading}
              >
                Save Changes
              </button>

              <button
                className="button"
                type="button"
                onClick={handleCancel}
              >
                <X size={17} /> Cancel
              </button>
            </div>
          ) : (
            <button
              className="button button-primary"
              type="button"
              onClick={() => {
                setEditing(true);
                setMessage("");
              }}
            >
              <Pencil size={17} /> Edit Profile
            </button>
          )}
        </form>

        <Link to="/orders" className="customer-orders-link">
          <Package size={20} />
          View My Orders
        </Link>
      </section>
    </main>
  );
}
