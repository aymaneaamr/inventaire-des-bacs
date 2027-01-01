import AddBinForm from "../components/AddBinForm";
import BinList from "../components/BinList";
import Stats from "../components/Stats";
import PwaRegister from "../components/PwaRegister";

export default function Home() {
  return (
    <main className="container">
      <PwaRegister />
      <h1>🗑️ Inventaire des bacs</h1>
      <p className="subtitle">
        Points de regroupement — localisation X / Y, nombre de bacs et arrondissement.
      </p>
      <Stats />
      <AddBinForm />
      <BinList />
    </main>
  );
}
