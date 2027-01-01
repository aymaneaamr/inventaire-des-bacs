"use client";

import { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";

export default function AddBinForm() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState("");
  const [form, setForm] = useState({
    x: "",
    y: "",
    totalBins: "",
    arrondissement: "",
    remarque: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleGeolocate = () => {
    setGeoError("");
    if (!navigator.geolocation) {
      setGeoError("La géolocalisation n'est pas supportée par votre navigateur.");
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setForm((prev) => ({
          ...prev,
          x: latitude.toFixed(6),
          y: longitude.toFixed(6),
        }));
        setGeoLoading(false);
      },
      (err) => {
        setGeoLoading(false);
        if (err.code === 1) {
          setGeoError("Vous avez refusé l'accès à la localisation.");
        } else {
          setGeoError("Impossible d'obtenir la position. Vérifiez votre GPS.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(db, "bins"), {
        x: Number(form.x),
        y: Number(form.y),
        totalBins: Number(form.totalBins),
        arrondissement: form.arrondissement.trim(),
        remarque: form.remarque.trim(),
        createdAt: serverTimestamp(),
      });
      setForm({ x: "", y: "", totalBins: "", arrondissement: "", remarque: "" });
      setGeoError("");
      setOpen(false);
    } catch (err) {
      alert("Erreur : " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <button className="btn" onClick={() => setOpen(!open)}>
        {open ? "✖ Fermer" : "➕ Ajouter un bac"}
      </button>

      {open && (
        <form onSubmit={handleSubmit}>
          <div style={{ marginTop: 12 }}>
            <button
              type="button"
              className="btn"
              style={{ background: "#059669" }}
              onClick={handleGeolocate}
              disabled={geoLoading}
            >
              {geoLoading ? "📍 Localisation en cours..." : "📍 Utiliser ma position"}
            </button>
            {geoError && (
              <p style={{ color: "#dc2626", fontSize: 13, marginTop: 8 }}>
                {geoError}
              </p>
            )}
          </div>

          <div className="form-grid">
            <div>
              <label>Localisation X (Latitude)</label>
              <input
                name="x"
                type="number"
                step="any"
                value={form.x}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label>Localisation Y (Longitude)</label>
              <input
                name="y"
                type="number"
                step="any"
                value={form.y}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label>Nombre total de bacs</label>
              <input
                name="totalBins"
                type="number"
                min="1"
                value={form.totalBins}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label>Arrondissement</label>
              <input
                name="arrondissement"
                placeholder="Ex : Hay Hassani"
                value={form.arrondissement}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label>Remarque</label>
              <input
                name="remarque"
                placeholder="Ex : Bac endommagé"
                value={form.remarque}
                onChange={handleChange}
              />
            </div>
          </div>

          <div style={{ marginTop: 16 }}>
            <button className="btn" type="submit" disabled={loading}>
              {loading ? "Enregistrement..." : "Enregistrer"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
