"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import Modal from "react-modal"; // Add this library
import PaymentButton from "@/components/PaymentButton"; 

const slotData = {
  "2025-02-15": 10, // Available
  "2025-02-16": 5,  // Few slots left
  "2025-02-17": 0,  // Waiting list
  "2025-02-18": 2,  // Few slots left
};

const doctorTimes = {
  "2025-02-15": ["10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM"],
  "2025-02-16": ["1:00 PM", "1:30 PM", "2:00 PM"],
  "2025-02-18": ["3:00 PM", "3:30 PM"],
};

// Set the app element to body
Modal.setAppElement("body");

export default function DoctorForm() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    age: "",
    address: "",
    symptoms: "",
    appointmentDate: new Date(),
    slotStatus: "",
    selectedTime: "",
  });
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [paymentModalIsOpen, setPaymentModalIsOpen] = useState(false);
  const [availableTimes, setAvailableTimes] = useState([]);
  const [tempSelectedTime, setTempSelectedTime] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "mobile" && (value.length > 10 || isNaN(value))) {
      return; // Validate mobile number to be numeric and of maximum 10 digits
    }

    if (name === "age" && (value < 0 || value > 120)) {
      return; // Validate age to be within a reasonable range
    }

    setFormData({ ...formData, [name]: value });
  };

  const handleDateChange = (date) => {
    const formattedDate = date.toISOString().split('T')[0];
    const slots = slotData[formattedDate] || 0;
    let statusText = "Waiting List";
    if (slots > 5) statusText = `Available (${slots} slots)`;
    else if (slots > 0) statusText = `Few slots left (${slots} slots)`;
    else statusText = "Not Available";

    setFormData({ ...formData, appointmentDate: date, slotStatus: statusText });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Appointment Details:", formData);
    setPaymentModalIsOpen(true); // Open payment modal
  };

  const handleSlotClick = () => {
    const formattedDate = formData.appointmentDate.toISOString().split('T')[0];
    const times = doctorTimes[formattedDate] || [];
    setAvailableTimes(times);
    setTempSelectedTime(formData.selectedTime); // Set initial temp time to current selected time
    setModalIsOpen(true);
  };

  const closeModal = () => {
    setModalIsOpen(false);
  };

  const closePaymentModal = () => {
    setPaymentModalIsOpen(false);
  };

  const confirmTimeSelection = () => {
    setFormData({ ...formData, selectedTime: tempSelectedTime });
    closeModal();
  };

  const getSlotStatus = (date) => {
    const formattedDate = date.toISOString().split('T')[0];
    const slots = slotData[formattedDate] || 0;
    if (slots > 5) return { color: "bg-green-500", text: `Available (${slots} slots)` };
    if (slots > 0) return { color: "bg-yellow-500", text: `Few slots left (${slots} slots)` };
    return { color: "bg-red-500", text: "Not Available" };
  };

  const handleTimeChange = (e) => {
    setTempSelectedTime(e.target.value);
  };

  const filterPassedDates = (date) => {
    const currentDate = new Date();
    return date >= currentDate;
  };

  return (
    <div className="p-6 max-w-md mx-auto bg-white shadow-md rounded-lg">
      <h2 className="text-xl font-semibold mb-4">Doctor Appointment Form</h2>
      <form onSubmit={handleSubmit} className="grid gap-4">
        <Input
          type="text"
          name="name"
          placeholder="Patient Name"
          value={formData.name}
          onChange={handleChange}
          required
        />
        <Input
          type="tel"
          name="mobile"
          placeholder="Mobile No."
          value={formData.mobile}
          onChange={handleChange}
          required
        />
        <Input
          type="number"
          name="age"
          placeholder="Age"
          value={formData.age}
          onChange={handleChange}
          required
        />
        <Input
          type="text"
          name="address"
          placeholder="Address"
          value={formData.address}
          onChange={handleChange}
          required
        />
        <textarea
          name="symptoms"
          placeholder="Symptoms"
          value={formData.symptoms}
          onChange={handleChange}
          className="border p-2 rounded-md w-full"
          required
        />
        <div>
          <label className="block text-gray-700">Select Appointment Date:</label>
          <DatePicker
            selected={formData.appointmentDate}
            onChange={handleDateChange}
            className="border p-2 rounded-md w-full cursor-pointer"
            dayClassName={(date) => getSlotStatus(date).color}
            showPopperArrow={false}
            isClearable
            filterDate={filterPassedDates} // Filter out dates before today
            required
          />
          <style jsx global>{`
            .react-datepicker__day--disabled {
              color: gray !important; // Make disabled dates gray
            }
          `}</style>
          <p
            className={`mt-2 p-2 text-white text-center rounded ${getSlotStatus(formData.appointmentDate).color} cursor-pointer`}
            onClick={handleSlotClick}
          >
            {formData.slotStatus}
          </p>
          <p className="mt-2 text-gray-700">Selected Time: {formData.selectedTime || "None"}</p>
        </div>
        <Button type="submit" className="w-full bg-blue-500 text-white py-2 rounded-md">Book Appointment</Button>
      </form>

      <Modal isOpen={modalIsOpen} onRequestClose={closeModal} className="modal">
        <div className="p-6 bg-white rounded shadow-md">
          <h2 className="text-xl font-semibold mb-4">Available Times</h2>
          <ul>
            {availableTimes.length > 0 ? (
              availableTimes.map((time, index) => (
                <li key={index} className="mb-2">
                  <label>
                    <input
                      type="radio"
                      name="selectedTime"
                      value={time}
                      checked={tempSelectedTime === time}
                      onChange={handleTimeChange}
                    /> {time}
                  </label>
                </li>
              ))
            ) : (
              <li>No available times for the selected date.</li>
            )}
          </ul>
          <Button onClick={confirmTimeSelection} className="mt-4 w-full bg-blue-500 text-white py-2 rounded-md">OK</Button>
          <Button onClick={closeModal} className="mt-4 w-full bg-gray-500 text-white py-2 rounded-md">Cancel</Button>
        </div>
      </Modal>

      <Modal isOpen={paymentModalIsOpen} onRequestClose={closePaymentModal} className="modal ">
        <div className="p-6 bg-white rounded shadow-md mt-24 w-full ">
          <p className="mb-4"><b> Note:</b> You pay 10 rupees for booking fees.</p>
          {/* 
           */}
           <PaymentButton />
          <Button onClick={closePaymentModal} className="mt-4 w-full bg-gray-500 text-white py-2 rounded-md">Cancel</Button>
        </div>
      </Modal>
    </div>
  );
}
