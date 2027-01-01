"use client";

import { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";

export default function AddBinForm() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    x: "",
    y: "",
    totalBins: "",
    arrondissement: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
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
        createdAt: serverTimestamp(),
      });
      setForm({ x: "", y: "", totalBins: "", arrondissement: "" });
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
          <div className="form-grid">
            <div>
              <label>Localisation X</label>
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
              <label>Localisation Y</label>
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
