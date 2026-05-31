import tkinter as tk
from tkinter import filedialog, messagebox, ttk
from openpyxl import load_workbook
from openpyxl.worksheet.table import Table, TableStyleInfo, TableColumn
from copy import copy
import os, re

class RubricFiller(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("Fill Rubric ĐATN")
        self.geometry("750x620")
        self.configure(bg="#1e1e2e")
        self.resizable(True, True)
        self.template_path = None
        self._build_ui()

    def _build_ui(self):
        bg, fg, accent = "#1e1e2e", "#cdd6f4", "#89b4fa"
        entry_bg, border_c = "#313244", "#45475a"

        frm_top = tk.Frame(self, bg=bg)
        frm_top.pack(fill="x", padx=16, pady=(16, 8))
        tk.Label(frm_top, text="File template:", bg=bg, fg="#a6adc8", font=("Segoe UI", 10)).pack(side="left")
        self.lbl_file = tk.Label(frm_top, text="Chưa chọn", bg=bg, fg=accent, font=("Segoe UI", 10, "bold"))
        self.lbl_file.pack(side="left", padx=(8, 0))
        tk.Button(frm_top, text="Chọn file…", command=self._pick_file,
                  bg=accent, fg="#1e1e2e", font=("Segoe UI", 10, "bold"),
                  relief="flat", padx=12, pady=2, cursor="hand2").pack(side="right")

        tk.Label(self, text="Paste dữ liệu sinh viên (mỗi dòng 1 SV):", bg=bg, fg="#a6adc8",
                 font=("Segoe UI", 10), anchor="w").pack(fill="x", padx=16, pady=(8, 2))
        tk.Label(self, text="MSSV [tab] Họ tên [tab] Tên đề tài [tab] Hội đồng", bg=bg, fg="#585b70",
                 font=("Consolas", 9), anchor="w").pack(fill="x", padx=16, pady=(0, 4))

        frm_txt = tk.Frame(self, bg=border_c, bd=1, relief="solid")
        frm_txt.pack(fill="both", expand=True, padx=16, pady=(0, 8))
        self.txt = tk.Text(frm_txt, wrap="none", font=("Consolas", 11),
                           bg=entry_bg, fg=fg, insertbackground=fg,
                           relief="flat", padx=8, pady=8, undo=True)
        self.txt.pack(fill="both", expand=True)
        self.txt.bind("<KeyRelease>", lambda e: self._preview())

        tk.Label(self, text="Preview:", bg=bg, fg="#a6adc8", font=("Segoe UI", 10), anchor="w").pack(fill="x", padx=16)

        style = ttk.Style()
        style.theme_use("clam")
        style.configure("Dark.Treeview", background=entry_bg, foreground=fg, fieldbackground=entry_bg,
                         font=("Segoe UI", 10), rowheight=26)
        style.configure("Dark.Treeview.Heading", background="#45475a", foreground=fg,
                         font=("Segoe UI", 10, "bold"))
        style.map("Dark.Treeview", background=[("selected", "#585b70")])

        cols = ("stt", "mssv", "hoten", "detai", "hoidong")
        frm_tree = tk.Frame(self, bg=bg)
        frm_tree.pack(fill="both", expand=True, padx=16, pady=(2, 8))
        self.tree = ttk.Treeview(frm_tree, columns=cols, show="headings", style="Dark.Treeview", height=6)
        for cid, txt, w in [("stt","#",30),("mssv","MSSV",100),("hoten","Họ tên",160),("detai","Tên đề tài",280),("hoidong","HĐ",40)]:
            self.tree.heading(cid, text=txt)
            self.tree.column(cid, width=w, minwidth=w, anchor="center" if w < 80 else "w")
        sb = ttk.Scrollbar(frm_tree, orient="vertical", command=self.tree.yview)
        self.tree.configure(yscrollcommand=sb.set)
        self.tree.pack(side="left", fill="both", expand=True)
        sb.pack(side="right", fill="y")

        frm_bot = tk.Frame(self, bg=bg)
        frm_bot.pack(fill="x", padx=16, pady=(0, 16))
        self.lbl_status = tk.Label(frm_bot, text="", bg=bg, fg="#a6e3a1", font=("Segoe UI", 10))
        self.lbl_status.pack(side="left")
        tk.Button(frm_bot, text="Xuất Excel", command=self._export,
                  bg="#a6e3a1", fg="#1e1e2e", font=("Segoe UI", 12, "bold"),
                  relief="flat", padx=20, pady=6, cursor="hand2").pack(side="right")

    def _pick_file(self):
        path = filedialog.askopenfilename(filetypes=[("Excel", "*.xlsx *.xls")])
        if path:
            self.template_path = path
            self.lbl_file.config(text=os.path.basename(path))

    def _parse_lines(self):
        rows = []
        for line in self.txt.get("1.0", "end").strip().splitlines():
            line = line.strip()
            if not line:
                continue
            parts = line.split("\t")
            if len(parts) < 4:
                parts = re.split(r"\s{2,}", line)
            if len(parts) >= 4:
                rows.append({"mssv": parts[0].strip(), "hoTen": parts[1].strip(),
                             "deTai": parts[2].strip(), "hoiDong": parts[3].strip()})
        return rows

    def _preview(self):
        for item in self.tree.get_children():
            self.tree.delete(item)
        rows = self._parse_lines()
        for i, r in enumerate(rows, 1):
            self.tree.insert("", "end", values=(i, r["mssv"], r["hoTen"], r["deTai"], r["hoiDong"]))
        self.lbl_status.config(text=f"{len(rows)} sinh viên", fg="#a6adc8")

    def _copy_sheet_full(self, src, dst, table_index):
        """Copy cells, styles, merges, dimensions, and recreate table with formulas."""
        # Copy all cells with style
        for row in src.iter_rows():
            for cell in row:
                new_cell = dst.cell(row=cell.row, column=cell.column, value=cell.value)
                if cell.has_style:
                    new_cell.font = copy(cell.font)
                    new_cell.border = copy(cell.border)
                    new_cell.fill = copy(cell.fill)
                    new_cell.number_format = cell.number_format
                    new_cell.protection = copy(cell.protection)
                    new_cell.alignment = copy(cell.alignment)

        # Copy column widths and row heights
        for key, dim in src.column_dimensions.items():
            dst.column_dimensions[key] = copy(dim)
        for key, dim in src.row_dimensions.items():
            dst.row_dimensions[key] = copy(dim)

        # Copy merged cells
        for mg in src.merged_cells.ranges:
            dst.merge_cells(str(mg))

        # Copy print/page setup
        dst.sheet_format = copy(src.sheet_format)

        # Recreate Table with unique name and convert structured refs to simple refs
        tbl_name = f"Table{table_index}"
        for row_idx in range(14, 22):  # H14:H21
            dst.cell(row=row_idx, column=8).value = f"=F{row_idx}*G{row_idx}/100"
        dst["H22"] = "=SUM(H14:H21)"

        tbl = Table(displayName=tbl_name, ref="A13:H21")
        tbl.tableColumns = [
            TableColumn(id=1, name="Tiêu chí"),
            TableColumn(id=2, name="Không đạt (<5)"),
            TableColumn(id=3, name="Đạt (5–6)"),
            TableColumn(id=4, name="Khá (7–8)"),
            TableColumn(id=5, name="Tốt/Xuất sắc (9–10)"),
            TableColumn(id=6, name="Điểm"),
            TableColumn(id=7, name="Trọng số"),
            TableColumn(id=8, name="Điểm quy đổi"),
        ]
        style_info = TableStyleInfo(
            name="TableStyleMedium2", showFirstColumn=False,
            showLastColumn=False, showRowStripes=True, showColumnStripes=False)
        tbl.tableStyleInfo = style_info
        dst.add_table(tbl)

    def _export(self):
        if not self.template_path:
            messagebox.showwarning("Thiếu template", "Chọn file template trước!")
            return
        rows = self._parse_lines()
        if not rows:
            messagebox.showwarning("Không có dữ liệu", "Paste ít nhất 1 dòng dữ liệu sinh viên!")
            return

        out_path = filedialog.asksaveasfilename(
            defaultextension=".xlsx", filetypes=[("Excel", "*.xlsx")],
            initialfile=f"Rubric_DATN_HD{rows[0]['hoiDong']}_{len(rows)}SV.xlsx")
        if not out_path:
            return

        try:
            template_wb = load_workbook(self.template_path)
            template_ws = template_wb[template_wb.sheetnames[0]]

            wb = load_workbook(self.template_path)
            for name in wb.sheetnames:
                del wb[name]

            for i, r in enumerate(rows):
                sheet_name = f"{i+1}. {r['hoTen']}"[:31]
                ws = wb.create_sheet(title=sheet_name)
                self._copy_sheet_full(template_ws, ws, table_index=i + 1)
                ws["D6"] = r["hoiDong"]
                ws["B9"] = r["hoTen"]
                ws["E9"] = r["mssv"]
                ws["B10"] = r["deTai"]

            # Remove sheet Mapping_PI if copied
            for name in list(wb.sheetnames):
                if "Mapping" in name and name not in [f"{i+1}. {r['hoTen']}"[:31] for i, r in enumerate(rows)]:
                    del wb[name]

            wb.save(out_path)
            self.lbl_status.config(text=f"✅ Đã xuất {len(rows)} sheet → {os.path.basename(out_path)}", fg="#a6e3a1")
            messagebox.showinfo("Thành công", f"Đã xuất {len(rows)} sinh viên!\n{out_path}")
        except Exception as e:
            messagebox.showerror("Lỗi", str(e))

if __name__ == "__main__":
    app = RubricFiller()
    app.mainloop()
