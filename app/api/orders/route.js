import { NextResponse } from "next/server";
import Razorpay from "razorpay";

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return new Response(null, { headers: corsHeaders });
}
// Initialize Razorpay instance with environment variables
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

export async function POST(req) {
  try {
    const body = await req.json();

    // Validate required fields
    if (!body.amount || !body.currency) {
      return NextResponse.json({ error: "Amount and currency are required" }, { status: 400 }, { headers: corsHeaders });
    }

    // Razorpay expects amount in paise (multiply by 100 if amount is in rupees)
    const options = {
      amount: body.amount, // Already multiplied by 100 in frontend
      currency: body.currency || "INR",
      receipt: `receipt_${Date.now()}`,
      payment_capture: 1,
    };

    // Create order with Razorpay
    const response = await razorpay.orders.create(options);

    // Respond with order details
    return NextResponse.json({
      success: true,
      order_id: response.id,
      amount: response.amount / 100, // Convert back to rupees for frontend display
      message: "Order created successfully!",
    });
  } catch (error) {
    console.error("Payment Error:", error);
    // Razorpay error details
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
