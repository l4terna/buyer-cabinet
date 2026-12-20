"""Regenerate the two classroom invoices from the same data as the site."""

import argparse
import json
from datetime import date
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

ROOT = Path(__file__).resolve().parents[1]
GREEN = colors.HexColor("#086b52")
INK = colors.HexColor("#172620")
GRAY = colors.HexColor("#52635b")
PALE = colors.HexColor("#edf7f1")
BORDER = colors.HexColor("#dce8df")


def amount(kopecks):
    rubles, remainder = divmod(kopecks, 100)
    return f"{rubles:,}".replace(",", " ") + f",{remainder:02d}"


def build_invoice(request, invoice, lines, output):
    normal = ParagraphStyle("normal", fontName="Noto", fontSize=9, leading=13, textColor=INK)
    quiet = ParagraphStyle("quiet", parent=normal, textColor=GRAY)
    label = ParagraphStyle("label", parent=normal, fontName="NotoBold", textColor=GREEN)
    title = ParagraphStyle("title", parent=normal, fontName="NotoBold", fontSize=24, leading=30)
    total_style = ParagraphStyle("total", parent=label, fontSize=12, leading=17)

    buyer = request["buyer"]
    invoice_date = date.fromisoformat(invoice["date"]).strftime("%d.%m.%Y")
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
        Paragraph(f"От {invoice_date} · Заявка № {request['number']}", quiet),
        Spacer(1, 19),
        Paragraph(f"Поставщик: {escape(request['seller'])}", normal),
        Paragraph(f"Покупатель: {escape(buyer['name'])}", normal),
        Paragraph(f"ИНН {buyer['inn']}  ·  КПП {buyer['kpp']}", quiet),
        Paragraph(escape(buyer["address"]), quiet),
        Spacer(1, 18),
    ]

    rows = [["№", "Товар поставщика", "Кол-во", "Цена, ₽", "Сумма, ₽"]]
    total = 0
    for line in lines:
        offer = line["offer"]
        unit_price = offer["unitPriceKopecks"]
        line_sum = line["quantity"] * unit_price
        total += line_sum
        rows.append([
            str(line["id"]),
            Paragraph(escape(offer["name"]), normal),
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
        ("TEXTCOLOR", (0, 0), (-1, 0), GREEN),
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
    if len(lines) < len(request["lines"]):
        story.append(Paragraph("Сумма рассчитана по подобранным позициям и может измениться.", quiet))
    document.build(story)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--font-dir", required=True, type=Path, help="directory with NotoSans-Regular.ttf and NotoSans-Bold.ttf")
    args = parser.parse_args()
    pdfmetrics.registerFont(TTFont("Noto", str(args.font_dir / "NotoSans-Regular.ttf")))
    pdfmetrics.registerFont(TTFont("NotoBold", str(args.font_dir / "NotoSans-Bold.ttf")))

    request = json.loads((ROOT / "src/features/request/request.json").read_text(encoding="utf-8"))
    output = ROOT / "public/invoices"
    output.mkdir(parents=True, exist_ok=True)
    processing_stages = ("matching", "ready")
    for stage, invoice in request["invoices"].items():
        lines = [
            line for line in request["lines"]
            if processing_stages.index(line["offer"]["availableIn"]) <= processing_stages.index(stage)
        ]
        build_invoice(request, invoice, lines, output / invoice["file"])


if __name__ == "__main__":
    main()
