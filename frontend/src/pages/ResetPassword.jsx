
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "../styles/auth.css";
import { useConfirmPasswordReset } from "../hooks/authApi";

export default function ResetPassword() {

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Extract reset token from email URL
  const token = searchParams.get("token");

  const resetMutation = useConfirmPasswordReset();

  const [formData, setFormData] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");

  const loading = resetMutation.isPending;

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!token) {
      setError("Invalid or missing password reset link.");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.newPassword.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    resetMutation.mutate(
      {
        token: token,
        newPassword: formData.newPassword,
      },
      {
        onSuccess: () => {
          alert("Password reset successfully!");
          navigate("/login");
        },

        onError: (error) => {
          setError(
            error.response?.data?.message ||
            "Password reset failed. The link may have expired."
          );
        },
      }
    );
  };

  return (
    <div className="auth-container">

      <div className="auth-image-content">
        <h2 className="auth-image-title">
          Reset Your Password
        </h2>

        <p className="auth-image-subtitle">
          Create a new secure password for your MediCare account.
        </p>
      </div>

      <div className="auth-form-section">
        <div className="auth-form-wrapper">

          <h2 className="auth-form-title">
            Reset Password
          </h2>

          <p className="auth-form-subtitle">
            Enter your new password below.
          </p>

          <form onSubmit={handleSubmit} className="auth-form">

            <div className="form-group">
              <label className="form-label">
                New Password
              </label>

              <input
                type="password"
                name="newPassword"
                value={formData.newPassword}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Enter new password"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Confirm New Password
              </label>

              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Confirm new password"
                required
              />
            </div>

            {error && (
              <p className="auth-error">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="submit-button"
              disabled={loading || !token}
            >
              {loading ? "Resetting Password..." : "Reset Password"}
            </button>

          </form>

        </div>
      </div>

    </div>
  );
}
