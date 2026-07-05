import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import ApiService from "../../services/ApiService";
import { useMessage } from "../common/MessageDisplay";

const ProfilePage = () => {
  const { ErrorDisplay, showError } = useMessage();

  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState("profile");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserProfile();
    fetchUserBookings();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const response = await ApiService.getAccountDetails();
      setUser(response.data);
    } catch (error) {
      showError(error.response?.data?.message || "Failed to fetch profile");
    } finally {
      setLoading(false);
    }
  };

  const fetchUserBookings = async () => {
    try {
      const response = await ApiService.getCurrentUserBookings();
      // Ensure each booking has a passengers array
      const bookingsWithPassengers = (response.data || []).map((booking) => ({
        ...booking,
        passengers: booking.passengers || [],
        flight: {
          ...booking.flight,
          basePrice: booking.flight?.basePrice || 0,
          departureAirport: booking.flight?.departureAirport || {
            iataCode: "N/A",
          },
          arrivalAirport: booking.flight?.arrivalAirport || { iataCode: "N/A" },
        },
      }));
      setBookings(bookingsWithPassengers);
    } catch (error) {
      showError(error.response?.data?.message || "Failed to fetch bookings");
    }
  };

  const formatDate = (dateTime) => {
    if (!dateTime) return "N/A";
    try {
      return new Date(dateTime).toLocaleDateString([], {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "Invalid Date";
    }
  };

  if (loading) return <div className="loading">Loading Profile...</div>;
  if (!user) return <div className="error">User Not Found</div>;

  return (
    <div className="profile-page">
      <div className="profile-container">
        <ErrorDisplay />

        <div className="profile-header">
          <h2>My Account</h2>
          <div className="welcome-message">
            Welcome back, <strong>{user.name || "User"}</strong>
          </div>
        </div>

        <div className="profile-tabs">
          <button
            className={activeTab === "profile" ? "active" : ""}
            onClick={() => setActiveTab("profile")}
          >
            Profile
          </button>

          <button
            className={activeTab === "bookings" ? "active" : ""}
            onClick={() => setActiveTab("bookings")}
          >
            My Bookings
          </button>
        </div>

        <div className="profile-content">
          {activeTab === "profile" ? (
            <div className="profile-info">
              <div className="info-card">
                <h3>Personal Information</h3>
                <div className="info-row">
                  <span className="label">Name:</span>
                  <span className="value">{user.name || "N/A"}</span>
                </div>
                <div className="info-row">
                  <span className="label">Email:</span>
                  <span className="value">{user.email || "N/A"}</span>
                </div>
                <div className="info-row">
                  <span className="label">Phone:</span>
                  <span className="value">{user.phoneNumber || "N/A"}</span>
                </div>
                <div className="info-row">
                  <span className="label">Account Status:</span>
                  <span className="value">
                    {user.active ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>

              <div className="info-card">
                <h3>Account Security</h3>
                <div className="info-row">
                  <span className="label">Email Verified:</span>
                  <span className="value">
                    {user.emailVerified ? "Yes" : "No"}
                  </span>
                </div>
                <div className="info-row">
                  <span className="label">Login Method:</span>
                  <span className="value">
                    {user.provider === "LOCAL"
                      ? "Email/Password"
                      : user.provider || "N/A"}
                  </span>
                </div>
                <Link to="/update-profile" className="update-profile">
                  Update Profile
                </Link>
              </div>
            </div>
          ) : (
            <div className="bookings-list">
              {bookings.length > 0 ? (
                bookings.map((booking) => (
                  <div
                    key={booking.id || booking.bookingReference}
                    className="booking-card"
                  >
                    <div className="booking-header">
                      <div className="booking-ref">
                        Booking #: {booking.bookingReference || "N/A"}
                      </div>
                      <div
                        className={`booking-status ${booking.status?.toLowerCase() || "unknown"}`}
                      >
                        {booking.status || "Unknown"}
                      </div>
                    </div>

                    <div className="booking-details">
                      <div className="flight-info">
                        <div className="flight-number">
                          {booking.flight?.flightNumber ||
                            "Flight details not available"}
                        </div>
                        <div className="route">
                          {booking.flight?.departureAirport?.iataCode || "N/A"}{" "}
                          → {booking.flight?.arrivalAirport?.iataCode || "N/A"}
                        </div>
                        <div className="date">
                          {booking.flight?.departureTime
                            ? formatDate(booking.flight.departureTime)
                            : "N/A"}
                        </div>
                      </div>

                      <div className="passengers-info">
                        {/* FIX: Added optional chaining and fallback */}
                        <div className="passengers-count">
                          {booking.passengers?.length || 0} Passenger
                          {booking.passengers?.length !== 1 ? "s" : ""}
                        </div>
                        <div className="passengers-list">
                          {booking.passengers &&
                          booking.passengers.length > 0 ? (
                            booking.passengers.map((p, i) => (
                              <span key={i}>
                                {p.firstName || ""} {p.lastName || ""}
                                {i < booking.passengers.length - 1 ? ", " : ""}
                              </span>
                            ))
                          ) : (
                            <span>No passengers listed</span>
                          )}
                        </div>
                      </div>

                      <div className="booking-actions">
                        <Link
                          to={`/booking/${booking.id}`}
                          className="view-details"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-bookings">
                  <p>You don't have any bookings yet</p>
                  <Link to="/flights" className="book-flight">
                    Book a Flight
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

//Working
export default ProfilePage;
