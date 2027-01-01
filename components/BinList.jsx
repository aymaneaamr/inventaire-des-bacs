"use client";

import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  deleteDoc,
  doc,
} from "firebase/firestore";
import * as XLSX from "xlsx";
import { db } from "../lib/firebase";

export default function BinList() {
  const [bins, setBins] = useState([]);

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

  // 📥 Exporter vers Excel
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
      "Date d'ajout": b.createdAt?.toDate
        ? b.createdAt.toDate().toLocaleString("fr-FR")
        : "",
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Inventaire bacs");

    // Ajuster la largeur des colonnes
    worksheet["!cols"] = [
      { wch: 6 },
      { wch: 22 },
      { wch: 22 },
      { wch: 20 },
      { wch: 20 },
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
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {bins.map((b) => (
              <tr key={b.id}>
                <td>{b.x}</td>
                <td>{b.y}</td>
                <td>{b.totalBins}</td>
                <td>{b.arrondissement}</td>
                <td>
                  <button
                    className="btn btn-danger"
                    onClick={() => handleDelete(b.id)}
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
