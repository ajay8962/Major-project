import React from "react";
import { MdAddLocationAlt } from "react-icons/md";
import { BiSolidMessageRoundedAdd } from "react-icons/bi";
import { MdOutlineAddShoppingCart } from "react-icons/md";
import { FaFileMedical } from "react-icons/fa";
import { GrTest } from "react-icons/gr";
import { MdArticle } from "react-icons/md";
import { IoBagAddSharp } from "react-icons/io5";
import { FaSearchPlus } from "react-icons/fa";
import { IoMdArrowDropdown } from "react-icons/io";

export default function HealthCard() {
  return (
    <div className="bg-blue-800 text-white flex flex-col items-center w-full">
      {/* Title Section */}
      <h1 className="text-2xl md:text-4xl font-bold mb-6 md:mb-8 mt-10 text-center px-4">
        Your home for health
      </h1>
      <h3 className="text-lg md:text-2xl font-bold mb-2 text-center">
        Find and Book
      </h3>

      {/* Search Section */}
      <div className="flex flex-col md:flex-row h-auto md:h-[50px] relative w-11/12 md:w-3/4 lg:w-1/2 mt-4 space-y-2 md:space-y-0">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-2 flex items-center pointer-events-none">
            <MdAddLocationAlt className="text-blue-800 text-xl mb-1" />
          </div>
          <input
            type="text"
            placeholder="Search location"
            className="w-full text-black pl-10 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-blue"
          />
        </div>
        <div className="relative flex-1 mt-2 md:mt-0 md:ml-2">
          <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
            <FaSearchPlus className="text-blue-800 text-xl mb-1" />
          </div>
          <input
            type="text"
            placeholder="Search doctors, clinics, hospitals, etc."
            className="w-full text-black pl-2 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-blue"
          />
        </div>
      </div>

      {/* Popular Searches */}
      <div className="mt-4 flex flex-wrap justify-center space-x-4 text-sm">
        <span className="text-gray-400">Popular searches:</span>
        <span className="text-gray-400 hover:cursor-pointer hover:text-white hover:underline">
          Dermatologist
        </span>
        <span className="text-gray-400 hover:cursor-pointer hover:text-white hover:underline">
          Pediatrician
        </span>
        <span className="text-gray-400 hover:cursor-pointer hover:text-white hover:underline">
          Gynecologist/Obstetrician
        </span>
        <span className="text-gray-400 flex hover:cursor-pointer hover:text-white hover:underline">
          Others
          <IoMdArrowDropdown className="ml-1 mt-[2px]" />
        </span>
      </div>

      {/* Features Section */}
      <div className="flex flex-wrap justify-center w-full mt-12 h-auto bg-blue-900 py-8 px-4">
        {[
          {
            icon: <BiSolidMessageRoundedAdd />,
            text: "Consult with a doctor",
          },
          {
            icon: <MdOutlineAddShoppingCart />,
            text: "Order Medicines",
          },
          {
            icon: <FaFileMedical />,
            text: "View medical records",
          },
          {
            icon: <GrTest />,
            text: "Book test",
          },
          {
            icon: <MdArticle />,
            text: "Read articles",
          },
          {
            icon: <IoBagAddSharp />,
            text: "For healthcare providers",
          },
        ].map((item, index) => (
          <div
            key={index}
            className="flex flex-col items-center w-1/2 md:w-1/4 lg:w-1/6 space-y-2 mb-4"
          >
            <span className="material-icons text-2xl">{item.icon}</span>
            <span className="text-sm text-center">{item.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
