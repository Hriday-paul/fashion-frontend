import { ICourierServiceRates } from "@/types";

const PARCEL_SIZE = /[\s\-–(]*((?:extra[\s-]+)?(?:small|medium|large)\s+(?:parcel|letter|package))\s*\)?\s*$/i;
const SEPARATOR = /\s+[-–]\s+/;

// "Royal Mail - Domestic Tracked 48 with Signature (Medium Parcel)" =>
// { company: "Royal Mail", service: "Domestic Tracked 48 with Signature", parcel: "Medium Parcel" }
export const getCourierDetails = (courier: ICourierServiceRates["courier_service"]) => {
    const name = courier?.name?.trim() ?? "";
    const parcel = name.match(PARCEL_SIZE)?.[1] ?? "";
    let service = parcel ? name.replace(PARCEL_SIZE, "") : name;

    let company = courier?.umbrella_name?.trim() ?? "";
    if (!company && SEPARATOR.test(service)) company = service.split(SEPARATOR)[0];

    // the name usually starts with the company, which is already shown above it
    if (company && service.toLowerCase().startsWith(company.toLowerCase())) {
        service = service.slice(company.length).replace(/^[\s\-–]+/, "");
    }

    return company ? { company, service, parcel } : { company: service, service: "", parcel };
};
