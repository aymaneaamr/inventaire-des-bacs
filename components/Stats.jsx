"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../lib/firebase";

export default function Stats() {
  const [bins, setBins] = useState([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "bins"), (snapshot) => {
      setBins(snapshot.docs.map((d) => d.data()));
    });
    return () => unsub();
  }, []);

  const totalBins = bins.reduce((sum, b) => sum + (Number(b.totalBins) || 0), 0);
  const totalAjouts = bins
    .filter((b) => (b.type || "Ajout de bacs") === "Ajout de bacs")
    .reduce((sum, b) => sum + (Number(b.totalBins) || 0), 0);
  const totalPropositions = bins
    .filter((b) => b.type === "Proposition de bacs")
    .reduce((sum, b) => sum + (Number(b.totalBins) || 0), 0);

  return (
    <div className="card">
      <h2>Statistiques</h2>
      <div className="stat-grid">
        <div className="stat-box">
          <div className="num">{bins.length}</div>
          <div className="label">Points de regroupement</div>
        </div>
        <div className="stat-box">
          <div className="num">{totalBins}</div>
          <div className="label">Nombre total de bacs existants</div>
        </div>
        <div className="stat-box">
          <div className="num">{totalAjouts}</div>
          <div className="label">Ajouts de bacs</div>
        </div>
        <div className="stat-box">
          <div className="num">{totalPropositions}</div>
          <div className="label">Propositions de bacs</div>
        </div>
      </div>
    </div>
  );
}
