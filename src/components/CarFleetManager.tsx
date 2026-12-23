"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { carTypes, fuelTypes } from "@/lib/car-validation";

interface FleetCar {
  id: number; make: string; model: string; year: number; type: string;
  transmission: string; fuel: string; seats: number; pricePerDay: string;
  imageUrl: string | null; images: string | null; description: string | null;
  features: string | null; location: string; available: boolean;
  color: string | null; mileage: number | null; licensePlate: string | null;
}
const emptyForm = () => ({
  make: "", model: "", year: String(new Date().getFullYear()), type: "sedan",
  transmission: "automatic", fuel: "gasoline", seats: "5", pricePerDay: "",
  imageUrl: "", images: "", description: "", features: "", location: "",
  available: true, color: "", mileage: "", licensePlate: "",
});
type CarForm = ReturnType<typeof emptyForm>;
const inputClass = "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-primary-500";
function stringArray(value: string | null): string[] {
  try { const parsed: unknown = JSON.parse(value || "[]"); return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : []; }
  catch { return []; }
}

export default function CarFleetManager({ onChanged }: { onChanged: () => void }) {
  const [cars, setCars] = useState<FleetCar[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<CarForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin/cars", { signal: controller.signal })
      .then(async res => { const data = await res.json(); if (!res.ok) throw new Error(data.error || "Unable to load fleet"); return data; })
      .then(data => setCars(data.cars))
      .catch(err => { if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Unable to load fleet"); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);
  useEffect(() => { if (editingId !== null) heading.current?.focus(); }, [editingId]);

  const editCar = (car?: FleetCar) => {
    setError(""); setSuccess("");
    setForm(car ? {
      make: car.make, model: car.model, year: String(car.year), type: car.type,
      transmission: car.transmission, fuel: car.fuel, seats: String(car.seats), pricePerDay: car.pricePerDay,
      imageUrl: car.imageUrl || "", images: stringArray(car.images).join("\n"), description: car.description || "",
      features: stringArray(car.features).join(", "), location: car.location, available: car.available,
      color: car.color || "", mileage: car.mileage === null ? "" : String(car.mileage), licensePlate: car.licensePlate || "",
    } : emptyForm());
    setEditingId(car?.id ?? 0);
  };
  const save = async (event: React.FormEvent) => {
    event.preventDefault(); setSaving(true); setError(""); setSuccess("");
    try {
      const res = await fetch(editingId ? `/api/cars/${editingId}` : "/api/cars", {
        method: editingId ? "PUT" : "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, year: Number(form.year), seats: Number(form.seats),
          mileage: form.mileage === "" ? null : Number(form.mileage),
          features: form.features.split(",").map(item => item.trim()).filter(Boolean),
          images: form.images.split("\n").map(item => item.trim()).filter(Boolean),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to save car");
      setCars(previous => editingId ? previous.map(car => car.id === editingId ? data.car : car) : [data.car, ...previous]);
      setSuccess(`${data.car.make} ${data.car.model} ${editingId ? "updated" : "added"} successfully.`);
      setEditingId(null); onChanged();
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to save car. Please retry."); }
    finally { setSaving(false); }
  };
  const textFields: Array<{ key: keyof Omit<CarForm, "available">; label: string; type?: string; required?: boolean; min?: number; max?: number; step?: string }> = [
    { key: "make", label: "Make", required: true }, { key: "model", label: "Model", required: true },
    { key: "year", label: "Year", type: "number", required: true, min: 1886, max: new Date().getFullYear() + 2 },
    { key: "seats", label: "Seats", type: "number", required: true, min: 1, max: 50 },
    { key: "pricePerDay", label: "Daily rate (USD)", type: "number", required: true, min: 0.01, max: 99999999.99, step: "0.01" },
    { key: "location", label: "Pickup location", required: true }, { key: "color", label: "Color" },
    { key: "mileage", label: "Mileage (miles)", type: "number", min: 0 }, { key: "licensePlate", label: "License plate" },
    { key: "imageUrl", label: "Main image URL", type: "url" }, { key: "features", label: "Features (comma separated)" },
  ];
  const matching = cars.filter(car => `${car.make} ${car.model} ${car.location} ${car.licensePlate || ""}`.toLowerCase().includes(search.toLowerCase()));

  return <section aria-label="Fleet management" className="space-y-6">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div><h2 className="text-xl font-bold text-gray-900">Vehicle fleet</h2><p className="mt-1 text-sm text-gray-600">Edit vehicle details, rates, and catalog visibility.</p></div>
      <button type="button" onClick={() => editCar()} disabled={saving} className="min-h-11 rounded-lg bg-primary-600 px-5 py-2.5 font-semibold text-white hover:bg-primary-700 disabled:opacity-50">Add car</button>
    </div>
    {error && <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">{error}</p>}
    {success && <p role="status" className="rounded-lg bg-green-50 p-4 text-green-800">{success}</p>}
    {editingId !== null && <form onSubmit={save} className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
      <h3 ref={heading} tabIndex={-1} className="mb-5 text-lg font-bold text-gray-900">{editingId ? `Edit ${form.make} ${form.model}` : "Add a car"}</h3>
      <fieldset disabled={saving} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 disabled:opacity-70">
        {textFields.map(field => <label key={field.key} className="space-y-1.5 text-sm font-medium text-gray-700">
          <span>{field.label}{field.required ? " *" : ""}</span>
          <input name={field.key} type={field.type || "text"} required={field.required} min={field.min} max={field.max} step={field.step} value={form[field.key]} onChange={e => setForm({ ...form, [field.key]: e.target.value })} className={inputClass} />
        </label>)}
        {([{ key: "type", label: "Vehicle type", options: carTypes }, { key: "transmission", label: "Transmission", options: ["automatic", "manual"] }, { key: "fuel", label: "Fuel", options: fuelTypes }] as const).map(field => <label key={field.key} className="space-y-1.5 text-sm font-medium text-gray-700">
          <span>{field.label}</span><select name={field.key} value={form[field.key]} onChange={e => setForm({ ...form, [field.key]: e.target.value })} className={inputClass}>{field.options.map(option => <option key={option} value={option}>{option === "suv" ? "SUV" : option.charAt(0).toUpperCase() + option.slice(1)}</option>)}</select>
        </label>)}
        <label className="space-y-1.5 text-sm font-medium text-gray-700 sm:col-span-2 lg:col-span-3"><span>Description</span><textarea name="description" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className={inputClass} /></label>
        <label className="space-y-1.5 text-sm font-medium text-gray-700 sm:col-span-2 lg:col-span-3"><span>Additional image URLs (one per line)</span><textarea name="images" rows={2} value={form.images} onChange={e => setForm({ ...form, images: e.target.value })} className={inputClass} /></label>
        <label className="flex min-h-11 items-center gap-3 text-sm font-medium text-gray-700 sm:col-span-2 lg:col-span-3"><input type="checkbox" name="available" checked={form.available} onChange={e => setForm({ ...form, available: e.target.checked })} className="h-5 w-5 accent-primary-600" />Visible and accepting bookings</label>
        <p className="text-sm text-gray-500 sm:col-span-2 lg:col-span-3">Hidden cars stay in your fleet and retain their booking history.</p>
      </fieldset>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button type="button" disabled={saving} onClick={() => { setEditingId(null); setError(""); }} className="min-h-11 rounded-lg border border-gray-300 px-5 py-2.5 font-medium hover:bg-gray-50">Cancel</button>
        <button type="submit" disabled={saving} className="min-h-11 rounded-lg bg-primary-600 px-5 py-2.5 font-semibold text-white hover:bg-primary-700 disabled:opacity-50">{saving ? "Saving…" : editingId ? "Save changes" : "Add car"}</button>
      </div>
    </form>}
    <label className="block max-w-md space-y-1.5 text-sm font-medium text-gray-700"><span>Search fleet</span><input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Make, model, location, or plate" className={inputClass} /></label>
    {loading ? <p role="status" className="py-8 text-gray-600">Loading fleet…</p> : <>
      <p className="text-sm text-gray-600">{matching.length} of {cars.length} vehicles · {cars.filter(car => !car.available).length} hidden</p>
      {!matching.length && <p className="rounded-xl border border-gray-200 bg-white p-8 text-center text-gray-600">{cars.length ? "No vehicles match your search." : error ? "The fleet could not be loaded. Refresh this page to retry." : "No cars in your fleet yet. Add your first vehicle above."}</p>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{matching.map(car => <article key={car.id} className="flex flex-col rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3"><h3 className="text-lg font-bold text-gray-900">{car.year} {car.make} {car.model}</h3><span className={`rounded-full px-3 py-1 text-xs font-semibold ${car.available ? "bg-green-50 text-green-800" : "bg-gray-100 text-gray-700"}`}>{car.available ? "Visible" : "Hidden"}</span></div>
        <p className="mt-2 text-sm text-gray-600">{car.location}</p><p className="mt-1 text-sm capitalize text-gray-600">{car.type === "suv" ? "SUV" : car.type} · {car.transmission} · {car.fuel} · {car.seats} seats</p>
        <p className="mt-3 font-semibold text-primary-700">${Number(car.pricePerDay).toFixed(2)} / day</p>
        {car.licensePlate && <p className="mt-1 text-sm text-gray-500">Plate: {car.licensePlate}</p>}
        <div className="mt-auto flex flex-wrap gap-3 pt-5"><button type="button" onClick={() => editCar(car)} disabled={saving} aria-label={`Edit ${car.make} ${car.model}`} className="min-h-11 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-50">Edit details</button><Link href={`/cars/${car.id}`} className="min-h-11 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">View details</Link></div>
      </article>)}</div>
    </>}
  </section>;
}
