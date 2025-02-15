'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export default function PaymentPage() {
  const [responseId, setResponseId] = useState('');
  const router = useRouter();
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';
  const CHECKOUT_URL = process.env.NEXT_PUBLIC_CHECKOUT_URL || '';

  const loadScript = (src) => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const createRazorpayOrder = async (amount) => {
    try {
      const { data } = await axios.post(`${API_BASE_URL}/api/orders`, {
        amount: amount * 10,
        currency: 'INR',
      });
      handleRazorpayScreen(data.amount);
    } catch (error) {
      console.error('Error creating order:', error);
    }
  };

  const handleRazorpayScreen = async (amount) => {
    const res = await loadScript(`${CHECKOUT_URL}`);

    if (!res) {
      alert('Failed to load Razorpay SDK');
      return;
    }

    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount,
      currency: 'INR',
      name: 'Medilink',
      description: 'Payment to Medilink',
      image: '#',
      handler: function (response) {
        setResponseId(response.razorpay_payment_id);
        alert('Booking is done.');
        router.push('/book-appointment?success=true');
      },
      prefill: {
        name: 'Medilink',
        email: 'ajaydangi233@gmail.com',
      },
      theme: {
        color: '#F4C430',
      },
    };

    const paymentObject = new window.Razorpay(options);
    paymentObject.open();
  };

  return (
    <div className="container mx-auto p-4">
      <button onClick={() => createRazorpayOrder(100)} className="bg-blue-500 text-white px-4 py-2 rounded">
        Pay ₹10
      </button>
    </div>
  );
}
