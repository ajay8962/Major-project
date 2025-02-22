'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export default function PaymentPage() {
  const [responseId, setResponseId] = useState('');
  const router = useRouter();
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
  const CHECKOUT_URL = process.env.NEXT_PUBLIC_CHECKOUT_URL || "https://checkout.razorpay.com/v1/checkout.js";

  const loadScript = async (src) => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = () => resolve(true);
      script.onerror = () => {
        console.error("Failed to load script:", src);
        resolve(false);
      };
      document.body.appendChild(script);
    });
  };

  const createRazorpayOrder = async (amount, bookingDetails) => {
    try {
      const { data } = await axios.post(`${API_BASE_URL}/api/orders`, {
        amount: amount * 100,
        currency: 'INR',
      });
      handleRazorpayScreen(data.amount, bookingDetails);
    } catch (error) {
      console.error('Error creating order:', error?.response?.data || error.message);
    }
  };

  const handleRazorpayScreen = async (amount, bookingDetails) => {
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
      handler: async function (response) {
        setResponseId(response.razorpay_payment_id);
        const orderId = response.razorpay_order_id || response.razorpay_payment_id;

        // Send complete booking details to database
        await axios.post(`${API_BASE_URL}/api/bookings`, {
          name: bookingDetails.name,
          email: bookingDetails.email,
          mobile: bookingDetails.mobile || "1234567890",
          timeSlot: bookingDetails.timeSlot || "10:00 AM - 11:00 AM",
          appointmentDate: bookingDetails.appointmentDate || new Date().toISOString().split("T")[0],
          orderId,
          amountPaid: amount / 100,
        });

        alert('Payment is successfully done.');
        router.push('/book-appointment/nearby-doctor/book-now/order-list?success=true');
      },
      prefill: {
        name: bookingDetails.name,
        email: bookingDetails.email,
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
      <button onClick={() => createRazorpayOrder(100, {
        name: "Ajay Dangi",
        email: "ajay@gmail.com",
        mobile: "9876543210",
        timeSlot: "10:00 AM - 11:00 AM",
        appointmentDate: "2025-02-16"
      })}
              className="bg-blue-500 text-white px-4 py-2 rounded">
      Pay ₹10
    </button>
    </div >
  );
}
