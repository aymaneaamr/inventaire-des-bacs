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
import { db } from "../lib/firebase";

export default function BinList() {
  const [bins, setBins] = useState([]);

  useEffect(() => {
    const q = query(collection(db, "bins"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snapshot) => {
      setBins(
        snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }))
      );
    });
    return () => unsub();
  }, []);

  const handleDelete = async (id) => {
    if (confirm("Supprimer ce bac ?")) {
      await deleteDoc(doc(db, "bins", id));
    }
  };

  return (
    <div className="card">
      <h2>Liste des bacs ({bins.length})</h2>
      {bins.length === 0 ? (
        <p style={{ color: "#6b7280" }}>Aucun bac enregistré.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>X</th>
              <th>Y</th>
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
