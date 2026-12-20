"""Generate only the hypothetical final invoice for the completed demo."""

import argparse
import json
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

ROOT = Path(__file__).resolve().parents[1]
ACCENT = colors.HexColor("#b43b16")
INK = colors.HexColor("#123637")
GRAY = colors.HexColor("#52635b")
PALE = colors.HexColor("#eeeee5")
BORDER = colors.HexColor("#dce8df")


def amount(kopecks):
    rubles, remainder = divmod(kopecks, 100)
    return f"{rubles:,}".replace(",", " ") + f",{remainder:02d}"


def build_invoice(request, invoice, lines, output):
    normal = ParagraphStyle("normal", fontName="Noto", fontSize=9, leading=13, textColor=INK)
    quiet = ParagraphStyle("quiet", parent=normal, textColor=GRAY)
    label = ParagraphStyle("label", parent=normal, fontName="NotoBold", textColor=ACCENT)
    title = ParagraphStyle("title", parent=normal, fontName="NotoBold", fontSize=24, leading=30)
    total_style = ParagraphStyle("total", parent=label, fontSize=12, leading=17)

    buyer = request["payer"]
    document = SimpleDocTemplate(
        str(output),
        pagesize=A4,
        title=f"Учебный счёт № {invoice['number']}",
        author="Створ · учебный прототип",
        leftMargin=43,
        rightMargin=43,
        topMargin=46,
        bottomMargin=46,
    )
    story = [
        Paragraph("СТВОР  /  УЧЕБНЫЙ ДОКУМЕНТ", label),
        Spacer(1, 10),
        Paragraph(f"Счёт № {invoice['number']}", title),
        Paragraph(f"Итоговый сценарий · Заявка № {request['number']}", quiet),
        Spacer(1, 19),
        Paragraph("Поставщик: ООО Учебный поставщик", normal),
        Paragraph(f"Покупатель: {escape(buyer['name'])}", normal),
        Paragraph(f"ИНН {buyer['inn']}  ·  КПП {buyer['kpp']}", quiet),
        Paragraph(escape(buyer["address"] + " · " + buyer["email"]), quiet),
        Spacer(1, 18),
    ]

    rows = [["№", "Товар поставщика", "Кол-во", "Цена, ₽", "Сумма, ₽"]]
    total = 0
    for line in lines:
        unit_price = line["unitPriceKopecks"]
        line_sum = line["quantity"] * unit_price
        total += line_sum
        rows.append([
            str(line["id"]),
            Paragraph(escape(line["supplierName"]), normal),
            f"{line['quantity']} {line['unit']}",
            amount(unit_price),
            amount(line_sum),
        ])

    table = Table(rows, colWidths=[26, 244, 69, 78, 92], repeatRows=1, hAlign="LEFT")
    table.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (-1, -1), "Noto"),
        ("FONTNAME", (0, 0), (-1, 0), "NotoBold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("TEXTCOLOR", (0, 0), (-1, -1), INK),
        ("TEXTCOLOR", (0, 0), (-1, 0), ACCENT),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("ALIGN", (3, 0), (-1, -1), "RIGHT"),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
        ("BACKGROUND", (0, 0), (-1, 0), PALE),
        ("LINEBELOW", (0, 0), (-1, -1), 0.4, BORDER),
    ]))
    story.extend([
        table,
        Spacer(1, 15),
        Paragraph(f"Итого за {len(lines)} позиций: {amount(total)} ₽", total_style),
        Spacer(1, 13),
        Paragraph("Учебный счёт. Оплата не требуется. Платёжные реквизиты отсутствуют.", quiet),
    ])
    document.build(story)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--font-dir", required=True, type=Path, help="directory with NotoSans-Regular.ttf and NotoSans-Bold.ttf")
    args = parser.parse_args()
    pdfmetrics.registerFont(TTFont("Noto", str(args.font_dir / "NotoSans-Regular.ttf")))
    pdfmetrics.registerFont(TTFont("NotoBold", str(args.font_dir / "NotoSans-Bold.ttf")))

    source = ROOT / "src/features/request"
    request = json.loads((source / "order.json").read_text(encoding="utf-8"))
    example = json.loads((source / "ready-example.json").read_text(encoding="utf-8"))
    invoice = example["invoice"]
    lines = [
        {**line, **example} if line["id"] == example["itemId"] else line
        for line in request["items"]
    ]
    output = ROOT / "public/materials" / invoice["filename"]
    build_invoice(request, invoice, lines, output)


if __name__ == "__main__":
    main()
