"use client";

import { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";

function compressImage(file, maxWidth = 600) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const scale = Math.min(maxWidth / img.width, 1);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.7));
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });
}

export default function AddBinForm() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState("");
  const [photoPreview, setPhotoPreview] = useState("");
  const [form, setForm] = useState({
    x: "",
    y: "",
    totalBins: "",
    arrondissement: "",
    remarque: "",
    photo: "",
    type: "Ajout de bacs",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handlePhoto = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const base64 = await compressImage(file);
      setForm((prev) => ({ ...prev, photo: base64 }));
      setPhotoPreview(base64);
    } catch {
      alert("Erreur lors du chargement de la photo.");
    }
  };

  const handleGeolocate = () => {
    setGeoError("");
    if (!navigator.geolocation) {
      setGeoError("La géolocalisation n'est pas supportée.");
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
      () => {
        setGeoLoading(false);
        setGeoError("Impossible d'obtenir la position.");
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
        photo: form.photo || "",
        type: form.type,
        createdAt: serverTimestamp(),
      });
      setForm({
        x: "",
        y: "",
        totalBins: "",
        arrondissement: "",
        remarque: "",
        photo: "",
        type: "Ajout de bacs",
      });
      setPhotoPreview("");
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
        {open ? "✖ Fermer" : "➕ Ajouter un bac / une proposition"}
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
              {geoLoading ? "📍 Localisation..." : "📍 Utiliser ma position"}
            </button>
            {geoError && (
              <p style={{ color: "#dc2626", fontSize: 13, marginTop: 8 }}>
                {geoError}
              </p>
            )}
          </div>

          <div className="form-grid">
            <div>
              <label>Type</label>
              <select name="type" value={form.type} onChange={handleChange}>
                <option value="Ajout de bacs">Ajout de bacs</option>
                <option value="Proposition de bacs">Proposition de bacs</option>
              </select>
            </div>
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
              <label>Nombre de bacs existants</label>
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
                placeholder="Ex : Bacs endommagés ou bien nb de bacs au total"
                value={form.remarque}
                onChange={handleChange}
              />
            </div>
            <div>
              <label>Photo</label>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhoto}
              />
            </div>
          </div>

          {photoPreview && (
            <div style={{ marginTop: 12 }}>
              <img
                src={photoPreview}
                alt="Aperçu"
                style={{ maxHeight: 120, borderRadius: 8 }}
              />
            </div>
          )}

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
