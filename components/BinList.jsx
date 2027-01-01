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
import ExcelJS from "exceljs";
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

export default function BinList() {
  const [bins, setBins] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    x: "",
    y: "",
    totalBins: "",
    arrondissement: "",
    remarque: "",
    photo: "",
  });
  const [viewPhoto, setViewPhoto] = useState(null);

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
      photo: bin.photo || "",
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({
      x: "",
      y: "",
      totalBins: "",
      arrondissement: "",
      remarque: "",
      photo: "",
    });
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleEditPhoto = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const base64 = await compressImage(file);
      setEditForm((prev) => ({ ...prev, photo: base64 }));
    } catch {
      alert("Erreur lors du chargement de la photo.");
    }
  };

  const saveEdit = async (id) => {
    try {
      await updateDoc(doc(db, "bins", id), {
        x: Number(editForm.x),
        y: Number(editForm.y),
        totalBins: Number(editForm.totalBins),
        arrondissement: editForm.arrondissement.trim(),
        remarque: editForm.remarque.trim(),
        photo: editForm.photo || "",
      });
      cancelEdit();
    } catch (err) {
      alert("Erreur lors de la modification : " + err.message);
    }
  };

  const handleGeolocateEdit = () => {
    if (!navigator.geolocation) {
      alert("La géolocalisation n'est pas supportée.");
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

  // 📥 Export Excel esthétique avec images intégrées
  const handleExportExcel = async () => {
    if (bins.length === 0) {
      alert("Aucune donnée à exporter.");
      return;
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Inventaire bacs");

    worksheet.columns = [
      { header: "N°", key: "num", width: 6 },
      { header: "Localisation X", key: "x", width: 18 },
      { header: "Localisation Y", key: "y", width: 18 },
      { header: "Total bacs", key: "totalBins", width: 14 },
      { header: "Arrondissement", key: "arrondissement", width: 22 },
      { header: "Remarque", key: "remarque", width: 28 },
      { header: "Photo", key: "photo", width: 20 },
      { header: "Date d'ajout", key: "date", width: 24 },
    ];

    // 🎨 Style de l'en-tête (ligne 1)
    const headerRow = worksheet.getRow(1);
    headerRow.height = 28;
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 12 };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF2563EB" }, // Bleu
      };
      cell.alignment = { vertical: "middle", horizontal: "center" };
      cell.border = {
        top: { style: "thin", color: { argb: "FF1E40AF" } },
        bottom: { style: "thin", color: { argb: "FF1E40AF" } },
        left: { style: "thin", color: { argb: "FF1E40AF" } },
        right: { style: "thin", color: { argb: "FF1E40AF" } },
      };
    });

    // 📊 Lignes de données
    bins.forEach((b, index) => {
      const row = worksheet.addRow({
        num: index + 1,
        x: b.x,
        y: b.y,
        totalBins: b.totalBins,
        arrondissement: b.arrondissement,
        remarque: b.remarque || "",
        photo: "",
        date: b.createdAt?.toDate
          ? b.createdAt.toDate().toLocaleString("fr-FR")
          : "",
      });

      // Hauteur de ligne (plus haute pour les photos)
      row.height = b.photo ? 55 : 24;

      // 🎨 Style de chaque cellule de la ligne
      row.eachCell((cell, colNumber) => {
        // Bordures fines
        cell.border = {
          top: { style: "thin", color: { argb: "FFD1D5DB" } },
          bottom: { style: "thin", color: { argb: "FFD1D5DB" } },
          left: { style: "thin", color: { argb: "FFD1D5DB" } },
          right: { style: "thin", color: { argb: "FFD1D5DB" } },
        };

        // Couleur de fond alternée (zébré)
        if (index % 2 === 1) {
          cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFF9FAFB" },
          };
        }

        // Alignement : centré pour N°, X, Y, Total, Photo, Date
        if ([1, 2, 3, 4, 7, 8].includes(colNumber)) {
          cell.alignment = { vertical: "middle", horizontal: "center" };
        } else {
          cell.alignment = { vertical: "middle", horizontal: "left", wrapText: true };
        }

        // Police
        cell.font = { size: 11, color: { argb: "FF1F2937" } };
      });

      // 📸 Insérer l'image si présente
      if (b.photo && b.photo.startsWith("data:image")) {
        const base64Image = b.photo.split(",")[1];

        const imageId = workbook.addImage({
          base64: base64Image,
          extension: "jpeg",
        });

        worksheet.addImage(imageId, {
          tl: { col: 6.1, row: row.number - 1 + 0.1 }, // Centrée dans la cellule
          ext: { width: 70, height: 55 },
        });
      }
    });

    // Ajuster la largeur auto pour la colonne Remarque
    worksheet.getColumn(6).alignment = { wrapText: true };

    // Télécharger le fichier
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "inventaire_bacs.xlsx";
    a.click();
    URL.revokeObjectURL(url);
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
              <th>Photo</th>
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
                        style={{ width: 100 }}
                      />
                    </td>
                    <td>
                      <input
                        name="y"
                        type="number"
                        step="any"
                        value={editForm.y}
                        onChange={handleEditChange}
                        style={{ width: 100 }}
                      />
                    </td>
                    <td>
                      <input
                        name="totalBins"
                        type="number"
                        min="1"
                        value={editForm.totalBins}
                        onChange={handleEditChange}
                        style={{ width: 65 }}
                      />
                    </td>
                    <td>
                      <input
                        name="arrondissement"
                        value={editForm.arrondissement}
                        onChange={handleEditChange}
                        style={{ width: 120 }}
                      />
                    </td>
                    <td>
                      <input
                        name="remarque"
                        value={editForm.remarque}
                        onChange={handleEditChange}
                        style={{ width: 120 }}
                      />
                    </td>
                    <td>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handleEditPhoto}
                        style={{ width: 130 }}
                      />
                      {editForm.photo && (
                        <img
                          src={editForm.photo}
                          alt="aperçu"
                          style={{ maxHeight: 50, display: "block", marginTop: 4 }}
                        />
                      )}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button
                          className="btn"
                          style={{ padding: "6px 10px", fontSize: 13, background: "#059669" }}
                          onClick={() => saveEdit(b.id)}
                        >
                          💾 Enregistrer
                        </button>
                        <button
                          className="btn"
                          style={{ padding: "6px 10px", fontSize: 13, background: "#6b7280" }}
                          onClick={cancelEdit}
                        >
                          ✖ Annuler
                        </button>
                        <button
                          className="btn"
                          style={{ padding: "6px 10px", fontSize: 13, background: "#059669" }}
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
                      {b.photo ? (
                        <img
                          src={b.photo}
                          alt="Photo bac"
                          style={{ height: 45, borderRadius: 6, cursor: "pointer" }}
                          onClick={() => setViewPhoto(b.photo)}
                        />
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          className="btn"
                          style={{ padding: "6px 12px", fontSize: 13, background: "#2563eb" }}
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

      {viewPhoto && (
        <div
          onClick={() => setViewPhoto(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 999,
            cursor: "pointer",
          }}
        >
          <img
            src={viewPhoto}
            alt="Photo"
            style={{ maxWidth: "90%", maxHeight: "90%", borderRadius: 8 }}
          />
        </div>
      )}
    </div>
  );
}
