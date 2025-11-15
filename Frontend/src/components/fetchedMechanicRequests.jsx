import { useState, useEffect } from "react";
import axios from "axios";

export default function Fetched_mechanics({ req }) {
  const [services, setServices] = useState([]);

  const fetchMechanicRequests = async () => {
    try {
      const response = await axios.post(
        "http://localhost:8000/api/mechanic/requests",
        { mechanic_mobile: req.mechanic_mobile }
      );

      if (response.data.requested_service) {
        const updated = response.data.requested_service.map(s => ({
          ...s,
          isFading: false,  // fade animation flag
        }));
        setServices(updated);
      } else {
        setServices([]);
      }
    } catch (error) {
      console.error("Error fetching mechanic services:", error);
    }
  };

  useEffect(() => {
    fetchMechanicRequests();
  }, [req.mobile]);

  // ======================================================
  //      ACCEPT HANDLER with fade-out and remove
  // ======================================================
  const handleAccept = (notification_id) => {
    // Start fade-out
    setServices(prev =>
      prev.map(s =>
        s.notification_id === notification_id
          ? { ...s, isFading: true, action_status: "accepted" }
          : s
      )
    );

    // Remove card after fade animation
    setTimeout(() => {
      setServices(prev =>
        prev.filter(s => s.notification_id !== notification_id)
      );
    }, 400); // fade duration

    // API call
    axios.post("http://localhost:8000/api/mechanic/request/accept", { notification_id })
      .then(res => console.log("Service accepted:", res.data))
      .catch(err => console.error("Error accepting service:", err));
  };

  // ======================================================
  //      REJECT HANDLER with fade-out and remove
  // ======================================================
  const handleReject = (notification_id) => {
    setServices(prev =>
      prev.map(s =>
        s.notification_id === notification_id
          ? { ...s, isFading: true, action_status: "" }
          : s
      )
    );

    setTimeout(() => {
      setServices(prev =>
        prev.filter(s => s.notification_id !== notification_id)
      );
    }, 400);

    axios.post("http://localhost:8000/api/mechanic/request/reject", { notification_id })
      .then(res => console.log("Service rejected:", res.data))
      .catch(err => console.error("Error rejecting service:", err));
  };

  return (
    <div className="mt-4">
      <h2 className="text-xl font-semibold mb-4">Requested Services</h2>

      {services.length === 0 ? (
        <p className="text-gray-500">No service requests</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map((service, idx) => (
            <div
              key={idx}
              className={`bg-white shadow-md rounded-lg p-4 border transition-all duration-500 
                ${service.isFading ? "opacity-0 scale-95" : "opacity-100 scale-100"}
              `}
            >
              <h3 className="text-lg font-semibold text-blue-600">
                {service.issue_description}
              </h3>

              <p className="mt-1">
                <strong>Customer Mobile:</strong> {service.customer_mobile}
              </p>

              {service.latitude && service.longitude && (
                <p className="text-sm text-gray-700">
                  <strong>Location:</strong> {service.latitude}, {service.longitude}
                </p>
              )}

              {/* Status Text */}
              {service.action_status !== "pending" && (
                <p
                  className={`mt-2 font-semibold ${
                    service.action_status === "accepted" ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {service.action_status === "accepted" ? "Accepted" : "Rejected"}
                </p>
              )}

              {/* Buttons */}
              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => handleAccept(service.notification_id)}
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                  Accept
                </button>

                <button
                  onClick={() => handleReject(service.notification_id)}
                  className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
