"use client";

import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import * as XLSX from "xlsx";
import { db } from "../lib/firebase";

export default function BinList() {
  const [bins, setBins] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    x: "",
    y: "",
    totalBins: "",
    arrondissement: "",
    remarque: "",
  });

  useEffect(() => {
    const q = query(collection(db, "bins"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snapshot) => {
      setBins(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  const handleDelete = async (id) => {
    if (confirm("Supprimer ce bac ?")) {
      await deleteDoc(doc(db, "bins", id));
    }
  };

  const startEdit = (bin) => {
    setEditingId(bin.id);
    setEditForm({
      x: bin.x,
      y: bin.y,
      totalBins: bin.totalBins,
      arrondissement: bin.arrondissement,
      remarque: bin.remarque || "",
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({ x: "", y: "", totalBins: "", arrondissement: "", remarque: "" });
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const saveEdit = async (id) => {
    try {
      await updateDoc(doc(db, "bins", id), {
        x: Number(editForm.x),
        y: Number(editForm.y),
        totalBins: Number(editForm.totalBins),
        arrondissement: editForm.arrondissement.trim(),
        remarque: editForm.remarque.trim(),
      });
      cancelEdit();
    } catch (err) {
      alert("Erreur lors de la modification : " + err.message);
    }
  };

  const handleGeolocateEdit = () => {
    if (!navigator.geolocation) {
      alert("La géolocalisation n'est pas supportée par votre navigateur.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setEditForm((prev) => ({
          ...prev,
          x: latitude.toFixed(6),
          y: longitude.toFixed(6),
        }));
      },
      () => alert("Impossible d'obtenir la position.")
    );
  };

  const handleExportExcel = () => {
    if (bins.length === 0) {
      alert("Aucune donnée à exporter.");
      return;
    }

    const rows = bins.map((b, index) => ({
      "N°": index + 1,
      "Localisation X (Latitude)": b.x,
      "Localisation Y (Longitude)": b.y,
      "Nombre total de bacs": b.totalBins,
      Arrondissement: b.arrondissement,
      Remarque: b.remarque || "",
      "Date d'ajout": b.createdAt?.toDate
        ? b.createdAt.toDate().toLocaleString("fr-FR")
        : "",
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Inventaire bacs");

    worksheet["!cols"] = [
      { wch: 6 },
      { wch: 22 },
      { wch: 22 },
      { wch: 20 },
      { wch: 20 },
      { wch: 25 },
      { wch: 22 },
    ];

    XLSX.writeFile(workbook, "inventaire_bacs.xlsx");
  };

  return (
    <div className="card">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <h2 style={{ margin: 0 }}>Liste des bacs ({bins.length})</h2>
        <button
          className="btn"
          style={{ background: "#059669" }}
          onClick={handleExportExcel}
          disabled={bins.length === 0}
        >
          📥 Exporter Excel
        </button>
      </div>

      {bins.length === 0 ? (
        <p style={{ color: "#6b7280", marginTop: 12 }}>
          Aucun bac enregistré.
        </p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>X (Lat)</th>
              <th>Y (Lng)</th>
              <th>Total bacs</th>
              <th>Arrondissement</th>
              <th>Remarque</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {bins.map((b) => (
              <tr key={b.id}>
                {editingId === b.id ? (
                  <>
                    <td>
                      <input
                        name="x"
                        type="number"
                        step="any"
                        value={editForm.x}
                        onChange={handleEditChange}
                        style={{ width: "110px" }}
                      />
                    </td>
                    <td>
                      <input
                        name="y"
                        type="number"
                        step="any"
                        value={editForm.y}
                        onChange={handleEditChange}
                        style={{ width: "110px" }}
                      />
                    </td>
                    <td>
                      <input
                        name="totalBins"
                        type="number"
                        min="1"
                        value={editForm.totalBins}
                        onChange={handleEditChange}
                        style={{ width: "70px" }}
                      />
                    </td>
                    <td>
                      <input
                        name="arrondissement"
                        value={editForm.arrondissement}
                        onChange={handleEditChange}
                        style={{ width: "130px" }}
                      />
                    </td>
                    <td>
                      <input
                        name="remarque"
                        value={editForm.remarque}
                        onChange={handleEditChange}
                        style={{ width: "140px" }}
                      />
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button
                          className="btn"
                          style={{ padding: "6px 10px", fontSize: "13px", background: "#059669" }}
                          onClick={() => saveEdit(b.id)}
                        >
                          💾 Enregistrer
                        </button>
                        <button
                          className="btn"
                          style={{ padding: "6px 10px", fontSize: "13px", background: "#6b7280" }}
                          onClick={cancelEdit}
                        >
                          ✖ Annuler
                        </button>
                        <button
                          className="btn"
                          style={{ padding: "6px 10px", fontSize: "13px", background: "#059669" }}
                          onClick={handleGeolocateEdit}
                        >
                          📍 GPS
                        </button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td>{b.x}</td>
                    <td>{b.y}</td>
                    <td>{b.totalBins}</td>
                    <td>{b.arrondissement}</td>
                    <td>{b.remarque || "—"}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          className="btn"
                          style={{ padding: "6px 12px", fontSize: "13px", background: "#2563eb" }}
                          onClick={() => startEdit(b)}
                        >
                          ✏️ Modifier
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => handleDelete(b.id)}
                        >
                          Supprimer
                        </button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
