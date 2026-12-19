import { useEffect, useState, type FormEvent } from "react";
import { getSalesStock, saveSalesStock, type SalesStock, type SalesStockSettings } from "../services/salesStockApi";
import "../styles/SalesStockEditor.css";

const fields: { key: keyof SalesStock; label: string }[] = [
  { key: "doubleBurgers", label: "Hamburguesas dobles (todas las variedades)" },
  { key: "friesCommon", label: "Papas comunes individuales" },
  { key: "friesCheddar", label: "Papas cheddar y bacon individuales" },
  { key: "friesLuck", label: "Papas Luck individuales" },
];
const empty = { doubleBurgers: "", friesCommon: "", friesCheddar: "", friesLuck: "" };
export function SalesStockEditor() {
  const [values, setValues] = useState<Record<keyof SalesStock, string>>(empty);
  const [settings, setSettings] = useState<SalesStockSettings | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  function apply(data: SalesStockSettings | null) {
    setSettings(data);
    setValues(data ? {
      doubleBurgers: String(data.doubleBurgers), friesCommon: String(data.friesCommon),
      friesCheddar: String(data.friesCheddar), friesLuck: String(data.friesLuck),
    } : empty);
  }
  async function reload() {
    setBusy(true); setError(""); setMessage("");
    try { apply(await getSalesStock()); setLoaded(true); }
    catch (e) { setError(e instanceof Error ? e.message : "No se pudo cargar el cupo."); }
    finally { setBusy(false); }
  }
  useEffect(() => { void reload(); }, []);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !loaded || fields.some(({ key }) => values[key] === "" || !Number.isSafeInteger(Number(values[key])) || Number(values[key]) < 0)) return;
    setBusy(true); setError(""); setMessage("");
    try {
      const data = await saveSalesStock({
        doubleBurgers: Number(values.doubleBurgers), friesCommon: Number(values.friesCommon),
        friesCheddar: Number(values.friesCheddar), friesLuck: Number(values.friesLuck),
        revision: settings?.revision ?? null,
      });
      apply(data); setMessage("Cupos guardados. La disponibilidad se actualiza automáticamente.");
    } catch (e) { setError(e instanceof Error ? e.message : "No se pudo guardar el cupo."); }
    finally { setBusy(false); }
  }
  return <section className="sales-stock-editor" aria-labelledby="sales-stock-title">
    <h2 id="sales-stock-title">Cupos de venta</h2>
    <p>Las dobles se comparten entre variedades y combos. Las papas individuales se cuentan aparte de las incluidas.</p>
    <p>{settings ? "Control de cupos activo. Los pedidos reservan unidades al registrarse." : "El control de cupos se activa al guardar las cantidades."}</p>
    <form onSubmit={save}>
      <div className="sales-stock-editor__fields">{fields.map(({ key, label }) =>
        <label key={key}>{label}<input type="number" min="0" max="1000000" step="1" required
          value={values[key]} disabled={busy || !loaded}
          onChange={event => setValues(current => ({ ...current, [key]: event.target.value }))} /></label>
      )}</div>
      <div className="sales-stock-editor__actions">
        <button type="submit" disabled={busy || !loaded}>Guardar cupos</button>
        <button type="button" disabled={busy} onClick={() => void reload()}>Actualizar cantidades</button>
      </div>
    </form>
    {message && <p role="status">{message}</p>}
    {error && <p role="alert">{error}</p>}
  </section>;
}
