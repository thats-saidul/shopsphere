import { useState } from "react";
import { Link } from "react-router-dom";
import { ClipboardList, Truck } from "lucide-react";
import { useOrders } from "../context/OrdersContext";
import TrackOrderModal from "../components/TrackOrderModal";
import useNow from "../hooks/useNow";
import { getStatusStyle, getTracking } from "../utils/tracking";

const paymentLabels = {
  cod: "Cash on Delivery",
  online: "Online payment (demo)",
};

const formatDate = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

function Orders() {
  const { orders, cancelOrder } = useOrders();
  const now = useNow(10000); // statuses move forward on their own (every 10 sec)
  const [trackingId, setTrackingId] = useState(null); // order open in the tracker

  // Read the order from the list every time, so a cancel shows up right away
  const trackingOrder = orders.find((o) => o.id === trackingId) ?? null;

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Orders</h1>
        <p className="text-muted text-sm">{orders.length} orders</p>
      </div>

      {/* Empty */}
      {orders.length === 0 && (
        <div className="bg-white rounded-xl border border-line p-10 text-center">
          <ClipboardList size={40} className="mx-auto text-muted" />
          <h2 className="mt-3 text-lg font-semibold">No orders yet</h2>
          <p className="mt-1 text-sm text-muted">
            Your orders will show up here after checkout.
          </p>
          <Link
            to="/products"
            className="inline-block mt-4 bg-primary hover:bg-primary-dark text-dark font-semibold px-5 py-2.5 rounded-lg transition"
          >
            Start shopping
          </Link>
        </div>
      )}

      {/* Order list */}
      <div className="space-y-6">
        {orders.map((order) => {
          const tracking = getTracking(order, now);

          return (
            <div
              key={order.id}
              className="bg-white rounded-xl border border-line overflow-hidden"
            >
              {/* Order header */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-page border-b border-line">
                <div>
                  <p className="font-semibold">Order #{order.id}</p>
                  <p className="text-sm text-muted">{formatDate(order.date)}</p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-full ${getStatusStyle(tracking.statusKey)}`}
                  >
                    {tracking.statusLabel}
                  </span>
                  <button
                    onClick={() => setTrackingId(order.id)}
                    className="flex items-center gap-1.5 bg-primary hover:bg-primary-dark text-dark text-sm font-semibold px-3 py-1.5 rounded-lg transition"
                  >
                    <Truck size={16} />
                    Track order
                  </button>
                </div>
              </div>

              {/* Thin progress bar under the header */}
              {!tracking.isCancelled && (
                <div className="h-1 bg-line">
                  <div
                    className={`h-full transition-all duration-700 ${
                      tracking.isDelivered ? "bg-success" : "bg-primary"
                    }`}
                    style={{ width: `${tracking.progress}%` }}
                  />
                </div>
              )}

              {/* Items */}
              <div className="divide-y divide-line">
                {order.items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center gap-4 px-5 py-4"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-16 h-16 object-contain bg-photo rounded-lg p-1"
                    />
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/products/${item.productId}`}
                        className="font-medium line-clamp-2 hover:text-primary-dark"
                      >
                        {item.title}
                      </Link>
                      <p className="text-sm text-muted">
                        {item.quantity} × ${item.price.toFixed(2)}
                      </p>
                    </div>
                    <p className="font-semibold">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Shipping + payment + total */}
              <div className="grid sm:grid-cols-2 gap-4 px-5 py-4 border-t border-line text-sm">
                <div>
                  <p className="text-muted">Ship to</p>
                  <p className="font-medium">{order.shipping.fullName}</p>
                  <p>
                    {order.shipping.address}, {order.shipping.city}
                  </p>
                  <p>{order.shipping.phone}</p>
                </div>

                <div className="sm:text-right">
                  <p className="text-muted">Payment</p>
                  <p className="font-medium">
                    {paymentLabels[order.payment] ?? order.payment}
                  </p>
                  {order.coupon && (
                    <p className="mt-2 text-success">
                      Coupon {order.coupon.code}: -$
                      {order.coupon.discount.toFixed(2)}
                    </p>
                  )}
                  <p className="mt-2 text-lg font-bold">
                    Total: ${order.total.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Order tracking modal */}
      <TrackOrderModal
        order={trackingOrder}
        onClose={() => setTrackingId(null)}
        onCancelOrder={cancelOrder}
      />
    </div>
  );
}

export default Orders;