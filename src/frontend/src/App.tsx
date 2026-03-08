import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Toaster } from "@/components/ui/sonner";
import { FileDown, Loader2, Trash2, Trophy } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useGetRows, useResetRows, useSaveRows } from "./hooks/useQueries";

const MONTHS = [
  "APR-25",
  "MAY-25",
  "JUN-25",
  "JUL-25",
  "AUG-25",
  "SEP-25",
  "OCT-25",
  "NOV-25",
  "DEC-25",
  "JAN-26",
  "FEB-26",
  "MAR-26",
  "APR-26",
];

interface RowData {
  month: string;
  hapta: string;
  winner: string;
  lagdi: string;
}

const emptyRows = (): RowData[] =>
  MONTHS.map((m) => ({ month: m, hapta: "", winner: "", lagdi: "" }));

function calcTotals(rows: RowData[]) {
  let totalHapta = 0;
  let totalLagdi = 0;
  let lagdiCount = 0;

  for (const row of rows) {
    const h = Number(row.hapta) || 0;
    const l = Number(row.lagdi) || 0;
    totalHapta += h;
    if (l > 0) {
      totalLagdi += l;
      lagdiCount++;
    }
  }

  return {
    totalHapta: Math.round(totalHapta),
    avgLagdi: lagdiCount > 0 ? Math.round(totalLagdi / lagdiCount) : 0,
  };
}

export default function App() {
  const [rows, setRows] = useState<RowData[]>(emptyRows());
  const [initialized, setInitialized] = useState(false);

  const { data: savedRows, isLoading } = useGetRows();
  const saveRows = useSaveRows();
  const resetRows = useResetRows();

  const saveDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load data from backend on mount
  useEffect(() => {
    if (savedRows && !initialized) {
      if (savedRows.length === MONTHS.length) {
        setRows(
          savedRows.map((r, i) => ({
            month: r.month || MONTHS[i],
            hapta: r.hapta,
            winner: r.winner,
            lagdi: r.lagdi,
          })),
        );
      }
      setInitialized(true);
    } else if (savedRows && savedRows.length === 0 && !initialized) {
      setInitialized(true);
    }
  }, [savedRows, initialized]);

  const triggerSave = useCallback(
    (updatedRows: RowData[]) => {
      if (saveDebounceRef.current) clearTimeout(saveDebounceRef.current);
      saveDebounceRef.current = setTimeout(() => {
        saveRows.mutate(updatedRows);
      }, 600);
    },
    [saveRows],
  );

  const handleChange = (index: number, field: keyof RowData, value: string) => {
    setRows((prev) => {
      const updated = prev.map((r, i) =>
        i === index ? { ...r, [field]: value } : r,
      );
      triggerSave(updated);
      return updated;
    });
  };

  const handleClearAll = async () => {
    setRows(emptyRows());
    try {
      await resetRows.mutateAsync();
      toast.success("All data cleared successfully");
    } catch {
      toast.error("Failed to clear data");
    }
  };

  const handleExportPDF = async () => {
    try {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const { jsPDF } = await import("jspdf");
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const { default: autoTable } = await import("jspdf-autotable");

      const doc = new jsPDF();

      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text("HAPTA & LUCKY WINNER REPORT", 105, 15, { align: "center" });

      const tableData = rows.map((row, i) => [
        String(i + 1),
        row.month || MONTHS[i] || "",
        row.hapta || "",
        row.winner || "",
        row.lagdi || "",
      ]);

      const { totalHapta, avgLagdi } = calcTotals(rows);
      tableData.push([
        "",
        "TOTAL / AVG",
        String(totalHapta),
        "",
        String(avgLagdi),
      ]);

      autoTable(doc, {
        head: [
          ["SR NO", "MONTH", "HAPTA AMOUNT", "LUCKY WINNER", "LAGDI PRICE"],
        ],
        body: tableData,
        startY: 25,
        theme: "grid",
        headStyles: {
          fillColor: [180, 210, 235],
          textColor: [30, 50, 100],
          fontStyle: "bold",
          fontSize: 10,
          halign: "center",
        },
        bodyStyles: {
          fontSize: 9,
          halign: "center",
        },
        alternateRowStyles: {
          fillColor: [245, 248, 255],
        },
        didParseCell: (data) => {
          if (data.row.index === tableData.length - 1) {
            data.cell.styles.fillColor = [230, 235, 245];
            data.cell.styles.fontStyle = "bold";
          }
        },
        columnStyles: {
          0: { cellWidth: 15 },
          1: { cellWidth: 28 },
          2: { cellWidth: 40 },
          3: { cellWidth: 65 },
          4: { cellWidth: 40 },
        },
      });

      doc.save("hapta_report.pdf");
      toast.success("PDF exported successfully");
    } catch (err) {
      console.error(err);
      toast.error("Failed to export PDF");
    }
  };

  const { totalHapta, avgLagdi } = calcTotals(rows);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center py-8 px-4">
      <Toaster position="top-right" />

      <motion.div
        className="w-full max-w-[720px]"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        {/* Card */}
        <div
          className="bg-card rounded-lg border-2 border-border shadow-md overflow-hidden"
          style={{ borderColor: "oklch(0.76 0.06 240)" }}
        >
          {/* Header */}
          <div
            className="px-6 py-4 flex items-center justify-center gap-3 border-b"
            style={{
              background: "oklch(0.88 0.055 235)",
              borderColor: "oklch(0.76 0.06 240)",
            }}
          >
            <Trophy
              className="w-5 h-5"
              style={{ color: "oklch(0.42 0.12 248)" }}
            />
            <h1
              className="font-display font-bold text-lg tracking-wide uppercase"
              style={{ color: "oklch(0.22 0.055 248)" }}
            >
              HAPTA &amp; LUCKY WINNER TABLE
            </h1>
            <Trophy
              className="w-5 h-5"
              style={{ color: "oklch(0.42 0.12 248)" }}
            />
          </div>

          {/* Loading state */}
          {isLoading && !initialized && (
            <div
              className="flex items-center justify-center gap-3 py-12"
              data-ocid="hapta.loading_state"
            >
              <Loader2
                className="w-5 h-5 animate-spin"
                style={{ color: "oklch(0.42 0.12 248)" }}
              />
              <span
                className="text-sm font-medium"
                style={{ color: "oklch(0.5 0.015 240)" }}
              >
                Loading data...
              </span>
            </div>
          )}

          {/* Table */}
          {(!isLoading || initialized) && (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse" data-ocid="hapta.table">
                <thead>
                  <tr style={{ background: "oklch(0.88 0.055 235)" }}>
                    {[
                      "SR NO",
                      "MONTH",
                      "HAPTA AMOUNT",
                      "LUCKY WINNER",
                      "LAGDI PRICE",
                    ].map((h) => (
                      <th
                        key={h}
                        className="font-display text-xs font-bold uppercase tracking-wide py-2.5 px-2 text-center"
                        style={{
                          color: "oklch(0.22 0.055 248)",
                          border: "1px solid oklch(0.76 0.06 240)",
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => (
                    <motion.tr
                      // biome-ignore lint/suspicious/noArrayIndexKey: fixed-length array with stable positions
                      key={index}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.03, duration: 0.25 }}
                      style={{
                        background:
                          index % 2 === 0
                            ? "oklch(1 0 0)"
                            : "oklch(0.97 0.008 240)",
                      }}
                      className="group"
                    >
                      {/* SR NO */}
                      <td
                        className="text-center text-xs font-semibold py-0"
                        style={{
                          border: "1px solid oklch(0.88 0.02 240)",
                          color: "oklch(0.5 0.015 240)",
                          minWidth: "44px",
                        }}
                      >
                        {index + 1}
                      </td>

                      {/* MONTH - editable */}
                      <td
                        className="p-0"
                        style={{
                          border: "1px solid oklch(0.88 0.02 240)",
                          minWidth: "80px",
                        }}
                      >
                        <input
                          type="text"
                          className="hapta-cell-input font-display font-bold text-xs"
                          style={{ color: "oklch(0.3 0.04 248)" }}
                          placeholder="MONTH"
                          value={row.month || ""}
                          onChange={(e) =>
                            handleChange(index, "month", e.target.value)
                          }
                          data-ocid={`hapta.month.input.${index + 1}`}
                        />
                      </td>

                      {/* HAPTA AMOUNT */}
                      <td
                        className="p-0"
                        style={{
                          border: "1px solid oklch(0.88 0.02 240)",
                          minWidth: "120px",
                        }}
                      >
                        <input
                          type="number"
                          className="hapta-cell-input"
                          placeholder="—"
                          value={row.hapta || ""}
                          onChange={(e) =>
                            handleChange(index, "hapta", e.target.value)
                          }
                          data-ocid={`hapta.input.${index + 1}`}
                        />
                      </td>

                      {/* LUCKY WINNER */}
                      <td
                        className="p-0"
                        style={{
                          border: "1px solid oklch(0.88 0.02 240)",
                          minWidth: "150px",
                        }}
                      >
                        <input
                          type="text"
                          className="hapta-cell-input"
                          placeholder="—"
                          value={row.winner || ""}
                          onChange={(e) =>
                            handleChange(index, "winner", e.target.value)
                          }
                          data-ocid={`hapta.winner.input.${index + 1}`}
                        />
                      </td>

                      {/* LAGDI PRICE */}
                      <td
                        className="p-0"
                        style={{
                          border: "1px solid oklch(0.88 0.02 240)",
                          minWidth: "120px",
                        }}
                      >
                        <input
                          type="number"
                          className="hapta-cell-input"
                          placeholder="—"
                          value={row.lagdi || ""}
                          onChange={(e) =>
                            handleChange(index, "lagdi", e.target.value)
                          }
                          data-ocid={`hapta.lagdi.input.${index + 1}`}
                        />
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr style={{ background: "oklch(var(--table-total-bg))" }}>
                    <td
                      colSpan={2}
                      className="text-center font-display font-bold text-xs py-2 uppercase tracking-wide"
                      style={{
                        border: "1px solid oklch(0.76 0.06 240)",
                        color: "oklch(0.22 0.055 248)",
                      }}
                    >
                      TOTAL / AVG
                    </td>
                    {/* Total Hapta */}
                    <td
                      className="p-0"
                      style={{ border: "1px solid oklch(0.76 0.06 240)" }}
                    >
                      <input
                        type="text"
                        className="hapta-cell-input"
                        value={totalHapta > 0 ? String(totalHapta) : ""}
                        readOnly
                        placeholder="0"
                        data-ocid="hapta.total.input"
                      />
                    </td>
                    {/* AVG label */}
                    <td
                      className="text-center font-display font-bold text-xs py-2 uppercase tracking-wide"
                      style={{
                        border: "1px solid oklch(0.76 0.06 240)",
                        color: "oklch(0.22 0.055 248)",
                      }}
                    >
                      AVG LAGDI
                    </td>
                    {/* Avg Lagdi */}
                    <td
                      className="p-0"
                      style={{ border: "1px solid oklch(0.76 0.06 240)" }}
                    >
                      <input
                        type="text"
                        className="hapta-cell-input"
                        value={avgLagdi > 0 ? String(avgLagdi) : ""}
                        readOnly
                        placeholder="0"
                        data-ocid="hapta.avg.input"
                      />
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}

          {/* Action Buttons */}
          <div
            className="flex items-center justify-center gap-4 px-6 py-4 border-t"
            style={{ borderColor: "oklch(0.88 0.02 240)" }}
          >
            {/* Clear All — with confirm dialog */}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 px-5 py-2.5 rounded font-display font-bold text-sm uppercase tracking-wide border transition-colors duration-150"
                  style={{
                    background: "oklch(var(--btn-clear-bg))",
                    borderColor: "oklch(0.7 0.12 25)",
                    color: "oklch(0.3 0.12 25)",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.background =
                      "oklch(var(--btn-clear-hover))";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.background =
                      "oklch(var(--btn-clear-bg))";
                  }}
                  data-ocid="hapta.clear_button"
                >
                  <Trash2 className="w-4 h-4" />
                  CLEAR ALL
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent data-ocid="hapta.dialog">
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-display">
                    Confirm Clear
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-base">
                    શું તમે બધો ડેટા ભૂંસી નાખવા માંગો છો?
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel data-ocid="hapta.dialog.cancel_button">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleClearAll}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    data-ocid="hapta.dialog.confirm_button"
                  >
                    Yes, Clear All
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            {/* Save PDF */}
            <button
              type="button"
              onClick={handleExportPDF}
              className="flex items-center gap-2 px-5 py-2.5 rounded font-display font-bold text-sm uppercase tracking-wide border transition-colors duration-150"
              style={{
                background: "oklch(var(--btn-save-bg))",
                borderColor: "oklch(0.6 0.12 145)",
                color: "oklch(0.25 0.1 145)",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background =
                  "oklch(var(--btn-save-hover))";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background =
                  "oklch(var(--btn-save-bg))";
              }}
              data-ocid="hapta.save_button"
            >
              <FileDown className="w-4 h-4" />
              SAVE PDF
            </button>
          </div>
        </div>

        {/* Auto-save indicator */}
        {saveRows.isPending && (
          <div
            className="flex items-center justify-center gap-2 mt-3 text-xs"
            style={{ color: "oklch(0.5 0.015 240)" }}
          >
            <Loader2 className="w-3 h-3 animate-spin" />
            Saving...
          </div>
        )}

        {/* Created By */}
        <div
          className="text-center mt-4 text-xs font-semibold uppercase tracking-wide"
          style={{ color: "oklch(0.3 0.055 248)" }}
        >
          CREATED BY: S.R.PATEL (SHETH C.M.HIGH SCHOOL, SECTOR-23, GANDHINAGAR)
        </div>

        {/* Footer */}
        <footer
          className="text-center mt-2 text-xs"
          style={{ color: "oklch(0.6 0.015 240)" }}
        >
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:opacity-80"
          >
            caffeine.ai
          </a>
        </footer>
      </motion.div>
    </div>
  );
}
