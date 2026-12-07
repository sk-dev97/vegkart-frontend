import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Leaf,
  Mail,
  LockKeyhole,
  UserRound,
  Phone,
  MapPin,
  Eye,
  EyeOff,
  Camera,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const navigate = useNavigate();
  const { login, signup, authLoading } = useAuth();

  const [isSignup, setIsSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [profilePreview, setProfilePreview] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    password: "",
    confirmPassword: "",
    profilePicture: null,
  });

  useEffect(() => {
    return () => {
      if (profilePreview) {
        URL.revokeObjectURL(profilePreview);
      }
    };
  }, [profilePreview]);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
  }

  function handlePictureChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessageType("error");
      setMessage("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessageType("error");
      setMessage("Your profile picture must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    setProfilePreview((previous) => {
      if (previous) URL.revokeObjectURL(previous);
      return URL.createObjectURL(file);
    });

    setFormData((previous) => ({
      ...previous,
      profilePicture: file,
    }));

    setMessage("");
  }

  function validateForm() {
    const email = formData.email.trim();

    if (!email) {
      return "Please enter your email address.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return "Please enter a valid email address.";
    }

    if (!formData.password) {
      return "Please enter your password.";
    }

    if (formData.password.length < 8) {
      return "Your password must contain at least 8 characters.";
    }

    if (isSignup) {
      if (!formData.firstName.trim()) {
        return "Please enter your first name.";
      }

      if (!formData.lastName.trim()) {
        return "Please enter your last name.";
      }

      if (!/^[6-9]\d{9}$/.test(formData.phone.trim())) {
        return "Please enter a valid 10-digit Indian mobile number.";
      }

      if (!formData.address.trim()) {
        return "Please enter your delivery address.";
      }

      if (formData.password !== formData.confirmPassword) {
        return "Your passwords do not match.";
      }
    }

    return "";
  }

  function getErrorMessage(error) {
    const status = error?.response?.status;
    const serverMessage = error?.response?.data?.message;

    if (serverMessage) {
      return serverMessage;
    }

    if (status === 400) {
      return "Please check your details and try again.";
    }

    if (status === 401) {
      return "Invalid email or password. Please try again.";
    }

    if (status === 403) {
      return "Your security token expired. Please try again.";
    }

    if (status === 409) {
      return "An account with this email already exists.";
    }

    if (!error?.response) {
      return "Cannot connect to VegKart. Check that the backend is running.";
    }

    return "Something went wrong. Please try again.";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    const validationError = validateForm();

    if (validationError) {
      setMessageType("error");
      setMessage(validationError);
      return;
    }

    setSubmitting(true);

    try {
      if (isSignup) {
        await signup({
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          password: formData.password,
        });

        // Signup creates the account. The customer must log in separately.
        setIsSignup(false);
        setShowPassword(false);
        setShowConfirmPassword(false);

        setFormData((previous) => ({
          ...previous,
          password: "",
          confirmPassword: "",
        }));

        setMessageType("success");
        setMessage(
          "Your account was created successfully! Please log in."
        );

        return;
      }

      await login({
        email: formData.email.trim(),
        password: formData.password,
      });

      navigate("/home", { replace: true });
    } catch (error) {
      setMessageType("error");
      setMessage(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  function switchMode(signupMode) {
    setIsSignup(signupMode);
    setMessage("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  }

  function handleGuestBrowse() {
    navigate("/home");
  }

  const isBusy = submitting || authLoading;

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link to="/home" className="auth-brand">
          <span className="auth-brand-icon">
            <Leaf size={25} />
          </span>
          <span>VegKart</span>
        </Link>

        <div className="auth-heading">
          <p className="auth-eyebrow">
            FRESH FROM OUR FARM TO YOUR HOME
          </p>

          <h1>
            {isSignup ? "Create your account" : "Welcome back"}
          </h1>

          <p>
            {isSignup
              ? "Join VegKart and make fresh shopping simple."
              : "Sign in to your account to continue."}
          </p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={!isSignup ? "active" : ""}
            onClick={() => switchMode(false)}
          >
            Login
          </button>

          <button
            type="button"
            className={isSignup ? "active" : ""}
            onClick={() => switchMode(true)}
          >
            Sign Up
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {isSignup && (
            <>
              <div className="auth-picture-upload">
                <label
                  htmlFor="profilePicture"
                  className="auth-picture-label"
                >
                  {profilePreview ? (
                    <img
                      src={profilePreview}
                      alt="Profile preview"
                    />
                  ) : (
                    <Camera size={25} />
                  )}
                </label>

                <div>
                  <label
                    htmlFor="profilePicture"
                    className="auth-picture-title"
                  >
                    Profile picture
                  </label>
                  <p>
                    Optional · Image files · Max 5 MB
                  </p>
                </div>

                <input
                  id="profilePicture"
                  name="profilePicture"
                  type="file"
                  accept="image/*"
                  onChange={handlePictureChange}
                />
              </div>

              <div className="auth-field-row">
                <div className="auth-field">
                  <label htmlFor="firstName">First name</label>
                  <div className="auth-input-wrap">
                    <UserRound size={18} />
                    <input
                      id="firstName"
                      name="firstName"
                      type="text"
                      placeholder="First name"
                      value={formData.firstName}
                      onChange={handleChange}
                      autoComplete="given-name"
                      required
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <label htmlFor="lastName">Last name</label>
                  <div className="auth-input-wrap">
                    <UserRound size={18} />
                    <input
                      id="lastName"
                      name="lastName"
                      type="text"
                      placeholder="Last name"
                      value={formData.lastName}
                      onChange={handleChange}
                      autoComplete="family-name"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="phone">Mobile number</label>
                <div className="auth-input-wrap">
                  <Phone size={18} />
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="10-digit mobile number"
                    value={formData.phone}
                    onChange={handleChange}
                    autoComplete="tel"
                    inputMode="numeric"
                    required
                  />
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="address">Delivery address</label>
                <div className="auth-input-wrap">
                  <MapPin size={18} />
                  <input
                    id="address"
                    name="address"
                    type="text"
                    placeholder="Enter your delivery address"
                    value={formData.address}
                    onChange={handleChange}
                    autoComplete="street-address"
                    required
                  />
                </div>
              </div>
            </>
          )}

          <div className="auth-field">
            <label htmlFor="email">Email address</label>
            <div className="auth-input-wrap">
              <Mail size={18} />
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>
            <div className="auth-input-wrap">
              <LockKeyhole size={18} />
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="At least 8 characters"
                value={formData.password}
                onChange={handleChange}
                autoComplete={
                  isSignup ? "new-password" : "current-password"
                }
                required
              />

              <button
                type="button"
                className="auth-password-toggle"
                onClick={() =>
                  setShowPassword((previous) => !previous)
                }
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          {isSignup && (
            <div className="auth-field">
              <label htmlFor="confirmPassword">
                Confirm password
              </label>
              <div className="auth-input-wrap">
                <LockKeyhole size={18} />
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() =>
                    setShowConfirmPassword((previous) => !previous)
                  }
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>
          )}

          {message && (
            <p
              className={`auth-message ${
                messageType === "error"
                  ? "auth-message-error"
                  : "auth-message-success"
              }`}
              role={messageType === "error" ? "alert" : "status"}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            className="button button-primary auth-submit"
            disabled={isBusy}
          >
            {isBusy
              ? "Please wait..."
              : isSignup
                ? "Create Account"
                : "Login"}

            {!isBusy && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="auth-divider">
          <span>OR</span>
        </div>

        <button
          type="button"
          className="auth-guest-button"
          onClick={handleGuestBrowse}
        >
          Skip for Now — Browse as Guest
        </button>

        <p className="auth-switch-text">
          {isSignup
            ? "Already have an account?"
            : "New to VegKart?"}{" "}
          <button
            type="button"
            onClick={() => switchMode(!isSignup)}
          >
            {isSignup ? "Login" : "Create an account"}
          </button>
        </p>

        <p className="auth-terms">
          By continuing, you agree to VegKart&apos;s terms and privacy
          policy.
        </p>
      </section>
    </main>
  );
}
