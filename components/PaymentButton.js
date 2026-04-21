'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export default function PaymentButton() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // You can add more fields as needed
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
  const RAZORPAY_KEY_ID = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

  // Helper to load Razorpay script
  const loadScript = (src) =>
    new Promise((resolve) => {
      if (document.querySelector(`script[src="${src}"]`)) return resolve(true);
      const script = document.createElement('script');
      script.src = src;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handlePayment = async () => {
    if (!name || !email) {
      alert('Please fill all fields.');
      return;
    }
    setLoading(true);

    // 1. Create order on backend
    let order;
    try {
      const { data } = await axios.post(`${API_BASE_URL}/api/orders`, {
        amount: 1000, // Amount in paise (₹10)
        currency: 'INR',
      });
      order = data;
    } catch (err) {
      setLoading(false);
      alert('Error creating order. Please try again.');
      return;
    }

    // 2. Load Razorpay script
    const res = await loadScript('https://checkout.razorpay.com/v1/checkout.js');
    if (!res) {
      setLoading(false);
      alert('Failed to load Razorpay SDK');
      return;
    }

    // 3. Open Razorpay checkout
    const options = {
      key: RAZORPAY_KEY_ID,
      amount: order.amount * 100, // Razorpay expects paise
      currency: 'INR',
      name: 'Medilink',
      description: 'Payment to Medilink',
      order_id: order.order_id,
      handler: async function (response) {
        setLoading(false);
        alert('Payment successful! Payment ID: ' + response.razorpay_payment_id);
        router.push('/book-appointment/nearby-doctor/book-now/order-list?success=true');
      },
      prefill: {
        name,
        email,
      },
      theme: { color: '#F4C430' },
      modal: {
        ondismiss: function () {
          setLoading(false);
          alert('Payment cancelled.');
        }
      }
    };

    const paymentObject = new window.Razorpay(options);
    paymentObject.open();
  };

  return (
    <div className="container mx-auto p-4 max-w-md">
      <h2 className="text-xl font-semibold mb-4">Enter Booking Details</h2>
      <input type="text" placeholder="Name" value={name} onChange={e => setName(e.target.value)}
        className="w-full mb-3 px-4 py-2 border rounded" />
      <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)}
        className="w-full mb-3 px-4 py-2 border rounded" />
      <button onClick={handlePayment}
        className="bg-blue-500 text-white px-4 py-2 rounded w-full" disabled={loading}>
        {loading ? 'Processing...' : 'Pay ₹10'}
      </button>
    </div>
  );
}