"""Generate the final 10-item training invoice PDF for the completed demo scenario."""

import argparse
import json
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    HRFlowable,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

ROOT = Path(__file__).resolve().parents[1]
INK = colors.HexColor("#111111")
SECONDARY = colors.HexColor("#57534E")
MUTED = colors.HexColor("#78716C")
SURFACE = colors.HexColor("#F5F5F4")
BORDER = colors.HexColor("#E7E5E4")
RULE_STRONG = colors.HexColor("#111111")


def format_amount(kopecks: int) -> str:
    rubles, remainder = divmod(kopecks, 100)
    return f"{rubles:,}".replace(",", " ") + f",{remainder:02d}"


def draw_footer(canvas, doc):
    canvas.saveState()
    canvas.setFont("Noto", 8)
    canvas.setFillColor(MUTED)
    canvas.drawString(
        doc.leftMargin,
        28,
        "Учебный документ · Вымышленные реквизиты · Не для реальных платежей",
    )
    canvas.drawRightString(A4[0] - doc.rightMargin, 28, str(doc.page))
    canvas.restoreState()


def build_invoice(request: dict, invoice: dict, lines: list[dict], output: Path) -> None:
    normal = ParagraphStyle("normal", fontName="Noto", fontSize=9, leading=13, textColor=INK)
    secondary = ParagraphStyle("secondary", parent=normal, textColor=SECONDARY)
    muted = ParagraphStyle("muted", parent=normal, fontSize=8.5, leading=12, textColor=MUTED)
    kicker = ParagraphStyle(
        "kicker",
        parent=normal,
        fontName="NotoBold",
        fontSize=8,
        leading=11,
        textColor=MUTED,
    )
    title = ParagraphStyle("title", parent=normal, fontName="NotoBold", fontSize=20, leading=25)
    total_style = ParagraphStyle(
        "total",
        parent=normal,
        fontName="NotoBold",
        fontSize=12.5,
        leading=17,
        alignment=2,
        textColor=INK,
    )
    sku_style = ParagraphStyle("sku", parent=normal, fontSize=8, leading=11, textColor=MUTED)

    buyer = request["payer"]
    document = SimpleDocTemplate(
        str(output),
        pagesize=A4,
        title=f"Учебный счёт № {invoice['number']}",
        author="Кабинет покупателя · учебный прототип",
        leftMargin=42,
        rightMargin=42,
        topMargin=42,
        bottomMargin=50,
    )

    content_width = A4[0] - document.leftMargin - document.rightMargin

    story = [
        Paragraph("УЧЕБНЫЙ СЧЁТ", kicker),
        Spacer(1, 4),
        Paragraph(f"Счёт № {escape(invoice['number'])}", title),
        Spacer(1, 2),
        Paragraph(
            f"Заявка № {escape(request['number'])} · Итоговый по {len(lines)} позициям",
            secondary,
        ),
        Spacer(1, 14),
        HRFlowable(width="100%", thickness=0.75, color=BORDER, spaceBefore=0, spaceAfter=12),
    ]

    meta_rows = [
        [Paragraph("Поставщик", muted), Paragraph("ООО Учебный поставщик (вымышленная организация)", normal)],
        [Paragraph("Плательщик", muted), Paragraph(escape(buyer["name"]), normal)],
        [
            Paragraph("ИНН / КПП", muted),
            Paragraph(f"{escape(buyer['inn'])} / {escape(buyer['kpp'])}", normal),
        ],
        [
            Paragraph("Адрес и email", muted),
            Paragraph(f"{escape(buyer['address'])} · {escape(buyer['email'])}", secondary),
        ],
    ]
    meta_table = Table(meta_rows, colWidths=[86, content_width - 86], hAlign="LEFT")
    meta_table.setStyle(
        TableStyle(
            [
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                ("TOPPADDING", (0, 0), (-1, -1), 2.5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 2.5),
            ]
        )
    )
    story.extend([meta_table, Spacer(1, 16)])

    rows = [["№", "Товар поставщика", "Артикул", "Кол-во", "Цена, руб.", "Сумма, руб."]]
    total = 0
    for line in lines:
        unit_price = line["unitPriceKopecks"]
        line_sum = line["quantity"] * unit_price
        total += line_sum
        rows.append(
            [
                f"{line['id']:02d}",
                Paragraph(escape(line["supplierName"]), normal),
                Paragraph(escape(line.get("supplierSku") or "—"), sku_style),
                f"{line['quantity']} {line['unit']}",
                format_amount(unit_price),
                format_amount(line_sum),
            ]
        )

    col_widths = [24, content_width - 24 - 62 - 54 - 72 - 80, 62, 54, 72, 80]
    table = Table(rows, colWidths=col_widths, repeatRows=1, hAlign="LEFT")
    table.setStyle(
        TableStyle(
            [
                ("FONTNAME", (0, 0), (-1, -1), "Noto"),
                ("FONTNAME", (0, 0), (-1, 0), "NotoBold"),
                ("FONTSIZE", (0, 0), (-1, -1), 8.5),
                ("FONTSIZE", (0, 0), (-1, 0), 8),
                ("TEXTCOLOR", (0, 0), (-1, -1), INK),
                ("TEXTCOLOR", (0, 0), (-1, 0), SECONDARY),
                ("TEXTCOLOR", (0, 1), (0, -1), MUTED),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("ALIGN", (3, 0), (-1, -1), "RIGHT"),
                ("LEFTPADDING", (0, 0), (-1, -1), 5),
                ("RIGHTPADDING", (0, 0), (-1, -1), 5),
                ("LEFTPADDING", (0, 0), (0, -1), 0),
                ("RIGHTPADDING", (-1, 0), (-1, -1), 0),
                ("TOPPADDING", (0, 0), (-1, -1), 7),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
                ("BACKGROUND", (0, 0), (-1, 0), SURFACE),
                ("LINEABOVE", (0, 0), (-1, 0), 0.75, BORDER),
                ("LINEBELOW", (0, 0), (-1, 0), 0.75, BORDER),
                ("LINEBELOW", (0, 1), (-1, -1), 0.5, BORDER),
            ]
        )
    )

    story.extend(
        [
            table,
            Spacer(1, 14),
            HRFlowable(width="100%", thickness=0.8, color=RULE_STRONG, spaceBefore=0, spaceAfter=10),
            Paragraph(f"Итого к оплате: {format_amount(total)} руб.", total_style),
            Spacer(1, 8),
            Paragraph(
                "Учебная сумма по всем 10 позициям; отдельное начисление НДС не предусмотрено. "
                "Банковские реквизиты не указаны: счёт не предназначен для оплаты.",
                muted,
            ),
        ]
    )
    document.build(story, onFirstPage=draw_footer, onLaterPages=draw_footer)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--font-dir",
        required=True,
        type=Path,
        help="directory with NotoSans-Regular.ttf and NotoSans-Bold.ttf",
    )
    args = parser.parse_args()
    pdfmetrics.registerFont(TTFont("Noto", str(args.font_dir / "NotoSans-Regular.ttf")))
    pdfmetrics.registerFont(TTFont("NotoBold", str(args.font_dir / "NotoSans-Bold.ttf")))

    source = ROOT / "src/data"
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
