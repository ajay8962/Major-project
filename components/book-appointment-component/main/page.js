import React from "react";
import ConsultationCard from "@/components/book-appointment-component/consultation-card/page";
import Footer from "../footer/page";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  generateAESKey,
  exportAESKeyRaw,
  importPublicKeyFromPem,
  encryptWithAESGCM,
  stringToArrayBuffer,
  encryptAESKeyWithRSA,
} from "@/lib/crypto";

const services = [
	{
		title: "Find Doctors Near You",
		description: "Confirmed appointments",
		imageSrc: "../doctor.webp",
		link: "/book-appointment/nearby-doctor",
	},
];

const MedicalServices = () => {
	const router = useRouter();

	const handleServiceClick = async (service) => {
		try {
			// 1) fetch server public key PEM
			const res = await fetch("/api/keys/public");
			if (!res.ok) {
				console.error("No server public key");
				router.push(service.link);
				return;
			}
			const { publicKeyPem } = await res.json();

			// 2) import server public key
			const serverPub = await importPublicKeyFromPem(publicKeyPem);

			// 3) generate ephemeral AES key and export raw
			const aesKey = await generateAESKey();
			const aesRawBase64 = await exportAESKeyRaw(aesKey);

			// 4) encrypt a small payload (service title) with AES-GCM
			const plainAb = stringToArrayBuffer(
				JSON.stringify({ title: service.title, ts: Date.now() })
			);
			const { cipherBase64, ivBase64 } = await encryptWithAESGCM(
				aesKey,
				plainAb
			);

			// 5) encrypt AES key with server RSA public key
			const encryptedAesKey = await encryptAESKeyWithRSA(serverPub, aesRawBase64);

			// 6) store encrypted payload in sessionStorage (server can retrieve/verify after navigation)
			sessionStorage.setItem(
				"encBooking",
				JSON.stringify({
					cipher: cipherBase64,
					iv: ivBase64,
					encryptedKey: encryptedAesKey,
					serviceLink: service.link,
				})
			);

			// navigate to the booking page
			router.push(service.link);
		} catch (err) {
			console.error("Encryption error", err);
			router.push(service.link);
		}
	};

	return (
		<>
			<div className="container flex justify-center mx-auto px-4 py-8">
				<div className="justify-center grid grid-cols-1 w-[900px] sm:grid-cols-2 lg:grid-cols-3 gap-6 px-10">
					{services.map((service, index) => (
						<div
							key={index}
							onClick={() => handleServiceClick(service)}
							className="rounded-2xl overflow-hidden shadow-lg bg-white m-4 hover:cursor-pointer"
						>
							<img
								className="w-full h-48 object-cover"
								src={service.imageSrc}
								alt={service.title}
							/>
							<div className="px-6 py-4">
								<div className="font-bold text-xl mb-2">{service.title}</div>
								<p className="text-gray-700 text-base">
									{service.description}
								</p>
							</div>
						</div>
					))}
				</div>
			</div>
			<ConsultationCard />
			<Footer />
		</>
	);
};

export default MedicalServices;
